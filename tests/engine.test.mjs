import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  QUESTIONS, PROBLEMS, adminTimeSummary, answerRows, migrateSurveyAnswers, questionLabel, questionSequence, surveyQuestion,
  buildReport,
  hoursPhrase,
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

test('przedział godzin wynosi ±25%: całe godziny od 10 w górę, 0,1 godz. poniżej', () => {
  for (const { name, answers, rate } of fixtures) {
    const { totalHours } = buildReport(answers, rate);
    if (totalHours === null) continue;
    const round = value => value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
    const expected = [0.75, 1.25].map(multiplier => round(totalHours * multiplier));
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

test('raport solo pomija problemy ról i wiedzy jednej osoby', () => {
  const solo = fixtures.find(fixture => fixture.answers.team === 'solo' && fixture.answers.problems.includes('roles'));
  assert.ok(solo, 'Zestaw solo powinien zawierać roles w surowych odpowiedziach');
  const report = buildReport(solo.answers, solo.rate);
  assert.ok(report.items.length > 0);
  assert.ok(!report.answers.problems.includes('roles'));
  assert.ok(!report.answers.problems.includes('owner'));
  assert.ok(report.items.every(item => !['roles','owner'].includes(item.id)));
});

test('nowe skale zachowują 48 tygodni i maksymalnie 18 pytań', () => {
  const report = buildReport({...makeExample(),scales:{
    inquiries:{frequency:'several-daily',duration:'15',error:'none'},
    copying:{frequency:'less-weekly',duration:'150',error:'none'},
    status:{frequency:'weekly',duration:'5',error:'none'}
  }},100);
  assert.equal(report.items.find(item=>item.id==='inquiries').hours,120);
  assert.equal(report.items.find(item=>item.id==='copying').hours,60);
  assert.equal(questionSequence(report.answers).length,18);
  assert.equal(report.totalHours,182.4);
});

test('limit godzin w wariancie solo skaluje wyniki przed rankingiem', () => {
  const answers = {...makeExample(),adminHours:'5',problems:['inquiries','schedule'],channels:['calendar'],scales:{
    inquiries:{frequency:'daily',duration:'150',error:'none'},
    schedule:{frequency:'several-daily',duration:'45',error:'lost'}
  }};
  const team = buildReport(answers,100);
  const solo = buildReport({...answers,team:'solo'},100);
  assert.equal(team.totalHours,1140);
  assert.equal(team.capped,false);
  assert.deepEqual(team.top.map(item=>item.id),['inquiries','schedule']);
  assert.equal(solo.totalHours,240);
  assert.equal(solo.capped,true);
  assert.deepEqual(solo.top.map(item=>item.id),['schedule','inquiries']);
  assert.equal(solo.items.find(item=>item.id==='inquiries').hours,600*(240/1140));
  assert.equal(solo.items.find(item=>item.id==='schedule').hours,540*(240/1140));
  assert.equal(adminTimeSummary(solo),'Sprawy administracyjne zajmują Ci do 5 godzin tygodniowo. Wskazane problemy to szacunkowo 5 godzin tygodniowo.');
  assert.equal(buildReport({...answers,team:'solo',adminHours:'more'},100).capped,false);
  const atRoundedLimit = buildReport({...answers,team:'solo',scales:{
    inquiries:{frequency:'daily',duration:'45',error:'none'},
    schedule:{frequency:'weekly',duration:'90',error:'none'}
  }},100);
  assert.equal(atRoundedLimit.totalHours,252);
  assert.equal(atRoundedLimit.capped,false);
  assert.match(adminTimeSummary(atRoundedLimit),/szacunkowo 5 godzin tygodniowo/);
});

test('raport zachowuje przedziały z ankiety i poprawnie odmienia godziny', () => {
  for (const [hours,phrase] of [[0.4,'mniej niż godzinę'],[1,'1 godzina'],[4,'4 godziny'],
    [5,'5 godzin'],[12,'12 godzin'],[22,'22 godziny']]) {
    assert.equal(hoursPhrase(hours),phrase);
  }
  for (const [adminHours,phrase] of [['5','do 5 godzin'],['10','6–10 godzin'],['20','11–20 godzin'],['more','ponad 20 godzin']]) {
    const answers = {...makeExample(),adminHours};
    assert.equal(adminTimeSummary({answers,totalHours:192}),
      'Sprawy administracyjne zajmują Ci '+phrase+' tygodniowo. Wskazane problemy to szacunkowo 4 godziny tygodniowo w całej firmie.');
  }
  const answers = {...makeExample(),team:'solo'};
  assert.equal(adminTimeSummary({answers,totalHours:19.2}),
    'Sprawy administracyjne zajmują Ci 6–10 godzin tygodniowo. Wskazane problemy to szacunkowo mniej niż godzinę tygodniowo.');
  assert.equal(adminTimeSummary({answers,totalHours:null}),
    'Sprawy administracyjne zajmują Ci 6–10 godzin tygodniowo.');
});

test('ostrzeżenie dotyczy tylko zespołu 2–5 z szacunkiem większym niż 40 godzin tygodniowo', () => {
  const example = makeExample();
  const answers = {...example,scales:Object.fromEntries(example.problems.map(id=>[
    id,{frequency:'several-daily',duration:'150',error:'none'}
  ]))};
  const small = buildReport({...answers,team:'2-5'},100);
  const larger = buildReport({...answers,team:'6-15'},100);
  assert.equal(small.totalHours,5400);
  assert.equal(small.implausible,true);
  assert.equal(larger.totalHours,small.totalHours);
  assert.equal(larger.implausible,false);

  const scales = {...answers.scales,copying:{frequency:'several-daily',duration:'15',error:'none'},
    status:{frequency:'less-weekly',duration:'5',error:'none'}};
  const atThreshold = buildReport({...answers,problems:['inquiries','copying'],scales});
  assert.equal(atThreshold.totalHours,40*48);
  assert.equal(atThreshold.implausible,false);
  assert.equal(buildReport({...answers,scales}).implausible,true);
});

test('trzeci kanał porządkuje rejestr, a pamięć łączy się z regułą nieobecności tylko raz', () => {
  const baseline = {...makeExample(),problems:['inquiries']};
  const report = channels => buildReport({...baseline,channels});
  assert.equal(report(['calendar','tasks']).top[0].id,'inquiries');
  assert.equal(report(['calendar','tasks','system']).top[0].id,'source-order');
  assert.equal(report(['memory']).top[0].id,'independence');
  const both = buildReport({...baseline,channels:['memory','tasks','notebook'],absence:'stops'});
  assert.deepEqual(both.items.map(item=>item.id),['independence','inquiries','source-order']);
});

test('teksty pytań są konkretne i wariant solo filtruje niepasujące odpowiedzi', () => {
  const words = /\{bolączka\}|ogarnia|lądują|rozjeżdżają|wróciliśmy|\bsam\b/iu;
  for (const [key,question] of Object.entries(QUESTIONS)) {
    for (const variant of [question,surveyQuestion(key,'solo')]) {
      for (const label of [variant.label,variant.hint,...variant.options.map(option=>option.label)]) {
        assert.doesNotMatch(label??'',words,key);
      }
    }
  }
  for (const [problem,data] of Object.entries(PROBLEMS)) {
    for (const key of ['frequency','duration','error']) {
      if (key !== 'frequency'&&qualitativeIds.has(problem)) assert.equal(data[key+'Text'],undefined);
      else {
        assert.ok(questionLabel({key,problem}));
        assert.doesNotMatch(questionLabel({key,problem}),words);
      }
    }
  }
  for (const [key,hidden] of Object.entries({ problems:['roles','owner'], tools:['employee'], barrier:['resistance'] })) {
    assert.ok(surveyQuestion(key,'solo').options.every(option=>!hidden.includes(option.id)),key);
  }
  assert.match(surveyQuestion('absence','solo').options[0].label,/Klienci i sprawy/);
  assert.equal(questionLabel({key:'tools'},'solo'),'Kto pomaga Ci w sprawach komputerów i programów?');
  const solo = normalizeAnswers({...makeExample(),team:'solo'});
  assert.deepEqual(answerRows(solo).find(([question])=>question===surveyQuestion('tools','solo').label),
    ['Kto pomaga Ci w sprawach komputerów i programów?','Radzę sobie samodzielnie']);
});

test('migracja starszych odpowiedzi rozróżnia wycofane opcje i nieznane wartości', () => {
  const warnings = [];
  const frequencies = ['daily','weekly-several','weekly'];
  const durations = ['60','more','5','15'];
  for (const [index,duration] of durations.entries()) {
    const frequency = frequencies[index % frequencies.length];
    const migrated = migrateSurveyAnswers({
      ...makeExample(),workload:'75',team:'solo',channels:['email','phone','nieznany'],
      problems:['roles','owner','inquiries'],tools:'employee',barrier:'resistance',
      scales:{inquiries:{frequency,duration,error:'nieznany'}},
    },key=>warnings.push(key));
    assert.equal(migrated.adminHours,'');
    assert.equal('workload' in migrated,false);
    assert.deepEqual(migrated.problems,['inquiries']);
    assert.deepEqual(migrated.channels,['email']);
    assert.equal(migrated.tools,'');
    assert.equal(migrated.barrier,'');
    assert.deepEqual(migrated.scales.inquiries,{frequency,duration:index<2?'':duration,error:''});
  }
  assert.deepEqual(warnings,durations.flatMap(()=>['channels','error']));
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

const fixture = name => structuredClone(fixtures.find(item => item.name === name + '.json'));

test('effort dzieli wszystkie wyniki przez tę samą wartość, więc kolejność się nie zmienia', () => {
  const { answers, rate } = fixture('12-mieszane-effort');
  assert.equal(answers.tools, 'nobody');
  assert.equal(answers.barrier, 'knowledge');
  const halved = buildReport(answers, rate);
  const full = buildReport({ ...answers, tools: 'me' }, rate);
  assert.equal(halved.effort, 2);
  assert.equal(full.effort, 1);
  assert.deepEqual(halved.items.map(item => item.id), full.items.map(item => item.id));
  for (const [index, item] of halved.items.entries()) {
    assert.ok(Math.abs(item.score * 2 - full.items[index].score) < 1e-9, item.id);
  }
  assert.equal(halved.totalHours, full.totalHours);
});

test('reguła nieobecności może wyprzeć wybrany problem z top', () => {
  const { answers, rate } = fixture('05-niezaleznosc-dwie-reguly');
  assert.equal(answers.absence, 'stops');
  assert.equal(answers.problems.length, 3);
  const report = buildReport(answers, rate);
  assert.deepEqual(report.top.map(item => item.id), ['independence', 'invoices', 'inquiries']);
  assert.ok(report.rest.some(item => item.id === 'schedule'));
  assert.equal(report.totalHours, 88, 'wyparty problem nadal liczy się do sumy godzin');

  const withoutRules = buildReport({ ...answers, absence: 'works', channels: ['calendar'] }, rate);
  assert.deepEqual(withoutRules.top.map(item => item.id).sort(), [...answers.problems].sort());
});

test('ranking dodaje punkty skutku do godzin', () => {
  const { answers, rate } = fixture('03-zespol-trzy-mierzalne');
  const report = buildReport(answers, rate);
  const status = report.items.find(item => item.id === 'status');
  assert.ok(Math.abs(status.hours - 2.4) < 1e-9);
  assert.ok(Math.abs(status.score - 42.4) < 1e-9, '2,4 godz. + 40 punktów za utratę klienta');
  for (const item of report.items) {
    const weight = { lost: 40, complaint: 25, payment: 15, none: 0 }[answers.scales[item.id].error];
    assert.ok(Math.abs(item.score - (item.hours + weight)) < 1e-9, item.id);
  }

  const noPenalty = buildReport({ ...answers, scales: { ...answers.scales,
    invoices: { ...answers.scales.invoices, error: 'none' } } }, rate);
  const order = noPenalty.items.map(item => item.id);
  assert.ok(order.indexOf('status') < order.indexOf('invoices'),
    'status z 2,4 godz. i utratą klienta wyprzedza faktury z 36 godz. bez skutku');
});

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
