import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  buildReport,
  hoursText,
  leadRating,
  makeExample,
  moneyText,
  normalizeAnswers,
  normalizeRate,
} from '../FlowStudio-AI-Vercel/lib/diagnosis.mjs';

import { asciiFilename, recoveryHeadline, recoveryHeadlineFor } from '../FlowStudio-AI-Vercel/lib/report-presentation.mjs';

const goldenDirectory = new URL('./golden/', import.meta.url);
const fixtures = readdirSync(goldenDirectory)
  .filter(name => name.endsWith('.json'))
  .sort()
  .map(name => ({ name, ...JSON.parse(readFileSync(new URL(name, goldenDirectory), 'utf8')) }));

const qualitativeIds = new Set(['roles', 'visibility', 'owner']);

function readRange(text, suffix) {
  assert.ok(text.endsWith(suffix), `Oczekiwano jednostki ${suffix}: ${text}`);
  const bounds = text.slice(0, -suffix.length).split('–')
    .map(value => Number(value.replace(/\s/gu, '').replace(',', '.')));
  assert.ok(bounds.every(Number.isFinite), `Nieprawidłowy przedział: ${text}`);
  return [bounds[0], bounds.at(-1)];
}

function costRange(hours, rate) {
  const amount = moneyText(hours, rate);
  return amount === null ? null : readRange(amount, ' zł');
}

test('zbiór golden zawiera 12 przypadków', () => {
  assert.equal(fixtures.length, 12);
});

for (const { name, answers, rate, expected } of fixtures) {
  test(`golden: ${name}`, () => {
    const report = buildReport(answers, rate);
    assert.deepEqual({
      totalHours: report.totalHours,
      rate: report.rate,
      top: report.top.map(item => item.id),
      costRangePLN: costRange(report.totalHours, report.rate),
      items: report.items.map(item => ({
        id: item.id,
        hours: item.hours,
        score: item.score ?? null,
        costRangePLN: costRange(item.hours, report.rate),
      })),
    }, expected);
  });
}

test('fikcyjny przykład z aplikacji odpowiada zapisanemu wejściu', () => {
  const example = fixtures.find(fixture => fixture.name === '01-przyklad-fikcyjny.json');
  assert.deepEqual(makeExample(), example.answers);
});

test('suma godzin uwzględnia wszystkie mierzalne pozycje, również poza top', () => {
  for (const { name, answers, rate } of fixtures) {
    const report = buildReport(answers, rate);
    const measured = report.items.filter(item => item.hours !== null);
    const sum = measured.length ? measured.reduce((total, item) => total + item.hours, 0) : null;
    assert.equal(report.totalHours, sum, name);
  }
});

test('przedział godzin wynosi ±25% po zaokrągleniu do 0,1 godz.', () => {
  for (const { name, answers, rate } of fixtures) {
    const { totalHours } = buildReport(answers, rate);
    if (totalHours === null) continue;
    const expected = [0.75, 1.25].map(multiplier => Math.round(totalHours * multiplier * 10) / 10);
    assert.deepEqual(readRange(hoursText(totalHours), ' godz.'), expected, name);
  }
});

test('scenariusze odzysku godzin korzystają z pełnej sumy i zachowują dotychczasowe 50%', () => {
  const cases = [...fixtures, { name: 'przykład na ekranie', answers: makeExample(), rate: 100 }];
  const format = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 });
  for (const { name, answers, rate } of cases) {
    const report = buildReport(answers, rate);
    assert.equal(recoveryHeadlineFor(report, 0.5), recoveryHeadline(report), name);
    for (const [share, phrase] of [[0.25, 'o jedną czwartą'], [0.75, 'o trzy czwarte']]) {
      const headline = recoveryHeadlineFor(report, share);
      if (report.totalHours === null) {
        assert.equal(headline, '', name);
        continue;
      }
      const half = report.totalHours / 2;
      const expected = half * (share === 0.25 ? 0.5 : 1.5);
      assert.ok(headline.includes(phrase), name);
      assert.ok(headline.includes('ok. ' + format.format(expected) + ' godz. rocznie'), name);
      const range = headline.match(/\(przedział: (.+ godz\.)\)\.$/);
      assert.ok(range, name);
      assert.deepEqual(readRange(range[1], ' godz.'), [Math.round(expected * .75), Math.round(expected * 1.25)], name);
    }
  }
});

test('normalizeRate odrzuca błędne stawki i akceptuje wartości od 1 do 10000', () => {
  for (const input of ['0', '0,5', 'abc', '10001']) assert.equal(normalizeRate(input), null, input);
  for (const [input, expected] of [['1', 1], ['80', 80], ['150,50', 150.5], ['10000', 10000]]) {
    assert.equal(normalizeRate(input), expected, input);
  }
});

test('ranking jest deterministyczny dla tego samego wejścia', () => {
  for (const { name, answers, rate } of fixtures) {
    const before = buildReport(answers, rate);
    const after = buildReport(structuredClone(answers), rate);
    assert.deepEqual(after.top.map(item => item.id), before.top.map(item => item.id), name);
  }
});

test('problemy jakościowe mają godziny null i nie zwiększają sumy', () => {
  let comparedMixedReport = false;
  for (const { name, answers, rate } of fixtures) {
    const report = buildReport(answers, rate);
    const qualitative = report.items.filter(item => qualitativeIds.has(item.id));
    if (qualitative.length === 0) continue;
    for (const item of qualitative) assert.equal(item.hours, null, `${name}: ${item.id}`);

    const measuredProblems = report.answers.problems.filter(id => !qualitativeIds.has(id));
    if (measuredProblems.length === 0) {
      assert.equal(report.totalHours, null, name);
      continue;
    }
    const measuredOnly = buildReport({ ...report.answers, problems: measuredProblems }, rate);
    assert.equal(report.totalHours, measuredOnly.totalHours, name);
    comparedMixedReport = true;
  }
  assert.ok(comparedMixedReport);
});

test('raport solo pomija problem „Nie wiem, kto za co odpowiada”', () => {
  const solo = fixtures.find(fixture => fixture.answers.team === 'solo' && fixture.answers.problems.includes('roles'));
  assert.ok(solo, 'Zestaw solo powinien zawierać roles w surowych odpowiedziach');
  const report = buildReport(solo.answers, solo.rate);
  assert.ok(report.items.length > 0);
  assert.ok(!report.answers.problems.includes('roles'));
  assert.ok(report.items.every(item => item.id !== 'roles'));
});

test('top zawiera najwyżej jedną pozycję z reguły dodatkowej', () => {
  for (const { name, answers, rate } of fixtures) {
    const report = buildReport(answers, rate);
    const additional = report.top.filter(item => !report.answers.problems.includes(item.id));
    assert.ok(additional.length <= 1, name);
  }
});

test('surowe i znormalizowane odpowiedzi dają identyczny raport', () => {
  for (const { name, answers, rate } of fixtures) {
    assert.deepEqual(buildReport(answers, rate), buildReport(normalizeAnswers(answers), rate), name);
  }
});

const quickHelp = { expectations: 'help', timing: 'month' };
for (const [description, preference, totalHours, expected] of [
  ['pomoc w miesiąc, 10 godz.', quickHelp, 10, 'Ciepły'],
  ['pomoc w miesiąc, 20 godz.', quickHelp, 20, 'Gorący'],
  ['pomoc w miesiąc, tylko problemy jakościowe', quickHelp, null, 'Gorący'],
  ['bez deklaracji, 151 godz.', {}, 151, 'Gorący'],
  ['porada, 5 godz.', { expectations: 'advice' }, 5, 'Ciepły'],
  ['bez deklaracji, 50 godz.', {}, 50, 'Zimny'],
]) {
  test(`etykieta leadu · ${description} → ${expected}`, () => {
    assert.equal(leadRating(preference, totalHours), expected);
  });
}

test('konfiguracja Vercel przekierowuje starą domenę i zachowuje nagłówki oraz limity funkcji', () => {
  const config = JSON.parse(readFileSync(new URL('../FlowStudio-AI-Vercel/vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.version, 2);
  assert.deepEqual(config.redirects, [{
    source: '/api/:path(.*)',
    has: [{ type: 'host', value: 'flowstudio-ai-navy\\.vercel\\.app' }],
    destination: 'https://flowstudio.krystynakulakowska.pl/api/:path*',
    statusCode: 308,
  }, {
    source: '/:path(.*)',
    has: [{ type: 'host', value: 'flowstudio-ai-navy\\.vercel\\.app' }],
    destination: 'https://flowstudio.krystynakulakowska.pl/:path*',
    statusCode: 301,
  }]);
  assert.deepEqual(config.functions, {
    'api/analyze.js': { maxDuration: 60 },
    'api/starter-kit.js': { maxDuration: 60 },
  });
  assert.deepEqual(config.headers, [{
    source: '/(.*)',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      {
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
          "font-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
        ].join('; '),
      },
    ],
  }]);
});

test.todo('effort dzieli wszystkie wyniki przez tę samą wartość, więc kolejność się nie zmienia. Przykład: 12-mieszane-effort, tools=nobody i barrier=knowledge.');
test.todo('Reguła nieobecności może wyprzeć wybrany problem z top. Przykład: 05-niezaleznosc-dwie-reguly, absence=stops i trzy zgłoszone problemy.');
test.todo('Ranking dodaje punkty skutku do godzin. Przykład: 03-zespol-trzy-mierzalne, status ma 2,4 godz. i 40 punktów za utratę klienta.');

test('grafik dla firmy jednoosobowej uwzględnia potwierdzenie terminu klientowi', () => {
  const input = {...makeExample(), team:'solo', problems:['schedule'], scales:{schedule:{frequency:'daily', duration:'5', error:'none'}}};
  const item = buildReport(input,100).items.find(row=>row.id==='schedule');
  assert.doesNotMatch(JSON.stringify(item),/zespół|wykonawc|każdej osoby/iu);
  assert.equal(item.after[1],'Potwierdzasz zmianę terminu klientowi');
});

test('grafik solo nie używa języka zespołu, także po nieudanej wcześniejszej próbie', () => {
  for (const history of ['no','returned']) {
    const input = {...makeExample(), team:'solo', history, problems:['schedule'], scales:{schedule:{frequency:'daily', duration:'5', error:'none'}}};
    const item = buildReport(input,100).items.find(row=>row.id==='schedule');
    assert.doesNotMatch(JSON.stringify(item),/zespół|wykonawc|każdej osoby|dla wszystkich|kto jedzie|przekazujesz|osoby odpowiedzialnej|używacie/iu, history);
    if (history === 'returned') assert.match(item.first,/których już używasz/);
  }
});

test('nazwy pobieranych plików nie mają polskich liter ani innych znaków spoza ASCII', () => {
  assert.equal(asciiFilename('FlowStudio-Rejestr-zgłoszeń.csv'), 'FlowStudio-Rejestr-zgloszen.csv');
  assert.equal(asciiFilename('FlowStudio-ŁÓDŹ-ąćęńóśźż.csv'), 'FlowStudio-LODZ-acenoszz.csv');
  assert.equal(asciiFilename('FlowStudio-raport.pdf'), 'FlowStudio-raport.pdf');
  assert.equal(asciiFilename('FlowStudio-Plan→Zespół.csv'), 'FlowStudio-Plan-Zespol.csv');
});
