import { answerLabel, hoursText, moneyText, pointHoursText, noTimeEstimate, annualCostLabel, lowTimeCostNote,
  adminTimeSummary, cappedTimeNote, implausibleTimeNote, buildOnHistoryNote,
  calculationExplanation, rateAssumption, isLowTimeCost, unknownAbsenceNote } from './diagnosis.mjs';

/*
Lucide icon license
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2023 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2025.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The MIT License (MIT) (for portions derived from Feather)

Copyright (c) 2013-2023 Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const iconPaths = {
  'workflow': '<rect width="8" height="8" x="3" y="3" rx="2" /> <path d="M7 11v4a2 2 0 0 0 2 2h4" /> <rect width="8" height="8" x="13" y="13" rx="2" />',
  'arrow-left': '<path d="m12 19-7-7 7-7" /> <path d="M19 12H5" />',
  'move-right': '<path d="M18 8L22 12L18 16" /> <path d="M2 12H22" />',
  'download': '<path d="M12 15V3" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <path d="m7 10 5 5 5-5" />',
  'loader-circle': '<path d="M21 12a9 9 0 1 1-6.219-8.56" />',
  'circle-alert': '<circle cx="12" cy="12" r="10" /> <line x1="12" x2="12" y1="8" y2="12" /> <line x1="12" x2="12.01" y1="16" y2="16" />',
  'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /> <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />',
};

export function icon(name, color = 'currentColor') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
}

const dependence = {
  works: { level: 'low', label: 'Niska', marker: 100 / 6, text: 'Według Twojej odpowiedzi firma poradziłaby sobie bez Ciebie przez dwa tygodnie.' },
  issues: { level: 'medium', label: 'Średnia', marker: 50, text: 'Bez Ciebie firma działałaby dalej, ale część spraw by się opóźniła.' },
  stops: { level: 'high', label: 'Wysoka', marker: 500 / 6, text: 'Bez Ciebie przez dwa tygodnie większość pracy by stanęła.' },
  unknown: { level: 'unknown', label: 'Do sprawdzenia', marker: null, text: unknownAbsenceNote },
};

export function ownerDependence(answer, team) {
  const result = dependence[answer] ?? dependence.unknown;
  if (result.level === 'unknown' || result.level === 'low') return { ...result, context: '' };
  const soloIntroduction = result.level === 'high'
    ? 'To częste przy jednoosobowej działalności.'
    : 'Przy jednoosobowej działalności to naturalne.';
  const context = team === 'solo'
    ? soloIntroduction + ' Warto zapisać kilka najważniejszych spraw, aby ktoś mógł je przejąć.'
    : 'To typowe w małych firmach.';
  return { ...result, context };
}

export const contactPromise = 'Odezwę się zwykle w ciągu 2–3 dni roboczych, bez zobowiązań.';
export function contactLabel(index) {
  return 'Poproś o rozmowę o punkcie ' + (index + 1);
}
export const publicAdvisorContact = {
  email: 'krysznaaa@gmail.com',
  linkedIn: 'https://www.linkedin.com/in/krystyna-ku%C5%82akowska?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
};
export const BOOKING_URL = 'https://cal.com/krystyna-kulakowska/30min';

export function advisorBookingUrl(index, title, example = false, contact = null) {
  const address = BOOKING_URL.trim();
  if (!/^https:\/\/[^/\\]/i.test(address)) return '';
  let url;
  try { url = new URL(address); }
  catch { return ''; }
  if (index !== undefined) url.searchParams.set('notes', `Diagnoza FlowStudio – priorytet: ${title}${example ? ' (przykład)' : ''}`);
  if (contact?.name) url.searchParams.set('name', contact.name);
  if (contact?.email) url.searchParams.set('email', contact.email);
  return url.href;
}

export function advisorMailto(subject) {
  return 'mailto:' + publicAdvisorContact.email + '?subject=' + encodeURIComponent(subject);
}

const wholeNumberFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 });
const industryNames = {
  services: 'Firma usługowa',
  trade: 'Firma handlowa',
  production: 'Firma produkcyjna',
  ecommerce: 'Sklep internetowy',
  other: 'Twoja firma',
};

const shortLabels = {
  inquiries: 'zapytania od klientów', copying: 'przepisywanie danych', roles: 'podział obowiązków',
  invoices: 'faktury i rozliczenia', schedule: 'grafik i terminy', visibility: 'brak aktualnych liczb',
  status: 'pytania o status', owner: 'wiedza w jednej głowie'
};

// Jedno krótkie zdanie: dlaczego ten priorytet jest na liście.
export function priorityWhy(item, answers) {
  if (item.hours !== null) return '';
  if (item.id === 'independence') {
    if (answers.absence === 'stops') return 'Bez Ciebie większość pracy by stanęła.';
    if (answers.absence === 'unknown') return 'Nie wiadomo, czy firma poradzi sobie bez Ciebie.';
    return 'Ważne informacje zostają tylko w pamięci.';
  }
  if (item.id === 'source-order') return 'Te same informacje trafiają w kilka miejsc naraz.';
  return item.label.replace(/\.$/, '') + '.';
}

const lowerFirst = text => text.charAt(0).toLowerCase() + text.slice(1);

// Wniosek na górę raportu i PDF.
export function reportInsightText(report) {
  const top = report.top[0];
  if (!top) return '';
  const biggest = report.items.filter(item => item.hours !== null).sort((a, b) => b.hours - a.hours)[0];
  if (!biggest) return 'Zacznij od tego: ' + lowerFirst(top.title) + '.';
  const lead = 'Najwięcej czasu poświęcasz na ' + (shortLabels[biggest.id] ?? lowerFirst(biggest.label)) + ' (' + hoursText(biggest.hours) + ' rocznie).';
  if (biggest.id === top.id) return lead + ' Od tego zacznij: ' + lowerFirst(top.title) + '.';
  return lead + ' Zacznij jednak od tego: ' + lowerFirst(top.title) + '.';
}

export function reportContext(answers) {
  const industry = industryNames[answers.industry];
  const team = answers.team === 'solo' ? 'jednoosobowa działalność' : lowerFirst(answerLabel('team', answers.team)) + ' osób';
  return industry + ', ' + team;
}

export function annualHeadline(report, amountSpace = ' ') {
  if (report.totalHours === null) return noTimeEstimate;
  if (report.rate === null) return 'Brak oszacowania kosztu';
  return moneyText(report.totalHours, report.rate).replace(/ zł$/, amountSpace + 'zł') + ' rocznie';
}

export function isNeutralAnnualCost(report) {
  const { totalHours, rate } = report;
  return isLowTimeCost(report) || (totalHours !== null && rate !== null && totalHours * rate < 2000);
}

export function annualHoursHeadline(hours) {
  return pointHoursText(hours) + ' godz. rocznie';
}

export function timedItems(report) {
  return report.items.filter(item => Number.isFinite(item.hours));
}

export function recoveryHalfHoursText(report) {
  if (report.totalHours === null) return '';
  const hours = timedItems(report).reduce((sum, item) => sum + item.hours, 0);
  return annualHoursHeadline(hours / 2);
}

export function recoveryHeadline(report) {
  const hours = recoveryHalfHoursText(report);
  return hours ? 'Jeśli skrócisz tę pracę o połowę, odzyskasz ok. ' + hoursText(report.totalHours / 2) + ' rocznie.' : '';
}

export function recoveryHeadlineFor(report, share) {
  if (share === 0.5) return recoveryHeadline(report);
  if (report.totalHours === null) return '';
  const reduction = { 0.25: 'o jedną czwartą', 0.75: 'o trzy czwarte' }[share];
  if (!reduction) throw new RangeError('Nieznany wariant odzysku godzin.');
  const hours = report.totalHours * share;
  const [low, high] = [hours * .75, hours * 1.25].map(value => wholeNumberFormat.format(value));
  const range = low === high ? low : low + '–' + high;
  return 'Szacunkowo, jeśli skrócisz tę pracę ' + reduction + ', odzyskasz ok. ' +
    pointHoursText(hours) + ' godz. rocznie (przedział: ' + range + ' godz.).';
}

// Each after-step points to the today-step it replaces. Unpaired steps
// have been removed or added. The step texts still come from the report.
const counterparts = {
  inquiries: [0, 2],
  copying: [0, 1, null],
  roles: [0, 1, 2],
  invoices: [1, 2],
  schedule: [0, 2],
  visibility: [null, 2],
  status: [0, 2],
  owner: [0, null, 2],
  independence: [0, 1, 2],
  'source-order': [0, 1],
};

export function describeSteps(item) {
  const replacements = new Map();
  const after = item.after.map((text, index) => {
    const before = (item.pairs ?? counterparts[item.id])?.[index] ?? item.today.indexOf(text);
    if (before === -1) return { text, kind: 'new' };
    const kind = item.today[before] === text ? 'same' : 'changed';
    replacements.set(before, kind);
    return { text, kind };
  });
  const today = item.today.map((text, index) => ({ text, kind: replacements.get(index) ?? 'removed' }));
  return { today, after };
}

const pdfPalette = {
  green: '#2E5B45', dark: '#15302A', muted: '#55695F', loss: '#15302A',
  lossBg: '#FFF5BF', light: '#FFF5BF', line: '#D3DDD7',
  low: '#DCE9E1', medium: '#B7D1C1', high: '#EDB7AB',
};

function pdfBox(stack, fillColor, padding) {
  return {
    table: { widths: ['*'], body: [[{ stack, fillColor }]] },
    layout: {
      hLineWidth: () => 0, vLineWidth: () => 0,
      paddingLeft: () => padding, paddingRight: () => padding,
      paddingTop: () => padding, paddingBottom: () => padding,
    },
  };
}

function pdfDependence(answer, team) {
  const { green, muted, low, medium, high } = pdfPalette;
  const { level, label, marker, text, context } = ownerDependence(answer, team);
  const markerColor = level === 'high' ? '#BF3F2B' : green;
  return {
    columns: [
      { width: '*', stack: [
        { text: [{ text: 'Zależność firmy od właściciela  ', bold: true }, { text: label, color: level === 'unknown' ? muted : markerColor, bold: true }], fontSize: 13 },
        { text: context ? text + ' ' + context : text, fontSize: 10, color: muted, margin: [0, 3, 0, 0] },
      ] },
      { width: 144, stack: [
        { canvas: [
          ...[low, medium, high].map((color, i) => ({ type: 'rect', x: i * 49, y: 1, w: 46, h: 8, r: 2, color })),
          ...(marker === null ? [] : [{ type: 'ellipse', x: 144 * marker / 100, y: 5, r1: 5, r2: 5, color: markerColor, lineColor: '#ffffff', lineWidth: 1 }]),
        ] },
        { columns: ['Niska', 'Średnia', 'Wysoka'].map(text => ({ width: '*', text, alignment: 'center', color: muted, fontSize: 8 })), margin: [0, 3, 0, 0] },
      ], margin: [0, 2, 0, 0] },
    ],
    columnGap: 10,
    margin: [0, 6, 0, 6],
  };
}

function pdfDiagram(item, priorityIndex) {
  const { green, muted, light } = pdfPalette;
  const { today, after } = describeSteps(item);
  function column(heading, steps) {
    return { width: '*', stack: [
      { text: heading, bold: true, fontSize: 11, margin: [0, 0, 0, 2] },
      ...steps.map(({ text, kind }, index) => {
        const label = { text: (index + 1) + '. ' + text, decoration: kind === 'removed' ? 'lineThrough' : undefined,
          color: kind === 'removed' ? muted : kind === 'changed' ? green : undefined, bold: kind === 'changed' };
        const row = { text: kind === 'new' ? [label, { text: '  [nowy]', color: green, bold: true, fontSize: 9 }] : [label],
          fontSize: 10, margin: [0, 0, 0, 1] };
        return kind === 'changed' ? { ...pdfBox([row], light, 2), margin: [0, 0, 0, 2] } : row;
      }),
    ] };
  }
  return {
    stack: [
      { text: `Priorytet ${priorityIndex + 1} · Dziś i po zmianie`, fontSize: 14, bold: true, margin: [0, 0, 0, 4] },
      { columns: [column('Dziś', today), { svg: icon('move-right', green), width: 15, height: 15 }, column('Po zmianie', after)], columnGap: 10 },
      { text: 'Przekreślone: znika.   Żółte tło: zmienia się.   [nowy]: dodany krok.', color: muted, fontSize: 9, margin: [0, 4, 0, 0] },
    ],
    unbreakable: true,
    margin: [0, 6, 0, 0],
  };
}

export function reportPdf(report, example, now = new Date(), priorityIndex = 0) {
  const { green, dark, muted, loss, lossBg, line } = pdfPalette;
  const mailto = advisorMailto('Diagnoza FlowStudio');
  const booking = advisorBookingUrl();
  const lowCost = isLowTimeCost(report);
  const conditions = [...new Set(report.top.flatMap(item => item.conditions))];
  const date = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  return {
    pageSize: 'A4',
    pageMargins: [28, 24, 28, 55],
    defaultStyle: { fontSize: 11, color: dark, lineHeight: 1 },
    info: { title: 'Diagnoza firmy | FlowStudio AI' },
    footer: {
      margin: [28, 0, 28, 0],
      stack: [
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 539, y2: 0, lineWidth: 1, lineColor: line }], margin: [0, 0, 0, 10] },
        { columns: [
          { width: '*', stack: [
            { text: 'Krystyna Kułakowska', color: green, bold: true, fontSize: 13 },
            { text: 'Certyfikowana analityczka biznesowa', color: muted, fontSize: 10, margin: [0, 3, 0, 0] },
          ] },
          { width: 'auto', alignment: 'right', stack: [
            { text: 'Umów 30\u00a0minut rozmowy', link: booking || mailto, decoration: 'underline', color: green, bold: true, fontSize: 11 },
            { text: publicAdvisorContact.email, link: mailto, color: muted, fontSize: 8, margin: [0, 3, 0, 0] },
          ], margin: [0, 2, 0, 0] },
        ], columnGap: 10 },
      ],
    },
    content: [
      {
        columns: [
          { svg: icon('workflow', green), width: 23, height: 23 },
          { text: 'FlowStudio AI', color: green, fontSize: 15, bold: true, margin: [7, 2, 0, 0] },
          { text: date, alignment: 'right', color: muted, fontSize: 11, margin: [0, 4, 0, 0] },
        ],
        margin: [0, 0, 0, 6],
      },
      ...(example ? [{ text: 'Przykład fikcyjny', color: green, bold: true, margin: [0, 0, 0, 3] }] : []),
      { text: 'Diagnoza Twojej firmy', fontSize: 24, bold: true, margin: [0, 0, 0, 5] },
      ...(reportInsightText(report) ? [{ text: reportInsightText(report), fontSize: 12, bold: true, margin: [0, 0, 0, 8] }] : []),
      report.totalHours === null ? { text: noTimeEstimate, color: dark, fontSize: 15 } : pdfBox([
        { text: annualCostLabel, color: muted, fontSize: 10 },
        { text: annualHeadline(report), color: loss, fontSize: 30, bold: true, margin: [0, 0, 0, 4] },
        { text: recoveryHeadline(report), color: green, fontSize: 12, bold: true },
        { text: hoursText(report.totalHours) + ' rocznie\n' + rateAssumption, fontSize: 10, color: muted, margin: [0, 5, 0, 0] },
        ...(report.implausible ? [{ text: implausibleTimeNote, fontSize: 9, color: muted, margin: [0, 3, 0, 0] }] : []),
        { text: 'To przybliżenie na podstawie Twoich odpowiedzi, nie pomiar.', fontSize: 9, color: muted, margin: [0, 3, 0, 0] },
        ...(lowCost ? [{ text: lowTimeCostNote, color: dark, fontSize: 9, margin: [0, 3, 0, 0] }] : []),
      ], isNeutralAnnualCost(report) ? undefined : lossBg, 7),
      { text: adminTimeSummary(report), fontSize: 9, color: muted, margin: [0, 3, 0, 0] },
      ...(report.capped ? [{ text: cappedTimeNote, fontSize: 9, color: muted }] : []),
      pdfDependence(report.answers.absence, report.answers.team),
      { text: 'Zacznij od tego', fontSize: 17, bold: true, margin: [0, 0, 0, 6] },
      ...(report.answers.history === 'works' ? [{ text: buildOnHistoryNote, fontSize: 9, color: muted }] : []),
      ...report.top.map((item, index) => ({
        unbreakable: true,
        margin: [0, 0, 0, 4],
        stack: [
          { text: (index + 1) + '. ' + item.title, bold: true, fontSize: 12 },
          { text: [{ text: 'Pierwszy krok: ', bold: true }, item.first], fontSize: 10.5, margin: [0, 2, 0, 0] },
          ...(item.tip ? [{ text: [{ text: 'Wskazówka: ', bold: true }, item.tip], fontSize: 9.5, color: muted, margin: [0, 2, 0, 0] }] : []),
          { text: [{ text: 'Ile to zajmie? ' + item.time, color: muted },
            ...(item.hours === null ? [] : [{ text: '   ·   ' + hoursText(item.hours) + ' rocznie', color: loss }])],
          fontSize: 9, margin: [0, 2, 0, 0] },
          ...(index === 0 || report.top.length < 3 ? [{ text: [{ text: 'Jak sprawdzić efekt: ', bold: true }, item.measure], fontSize: 10, color: muted, margin: [0, 3, 0, 0] }] : []),
          ...(report.top.length === 1 ? [{ text: item.reason, fontSize: 10, color: muted, margin: [0, 3, 0, 0] }] : []),
        ],
      })),
      ...(conditions.length ? [{ text: conditions.join(' '), fontSize: 9, color: muted, margin: [0, 1, 0, 0] }] : []),
      pdfDiagram(report.top[priorityIndex], priorityIndex),
      { text: [{ text: 'Jak liczymy? ', bold: true }, calculationExplanation], fontSize: 8.5, color: muted, margin: [0, 6, 0, 0] },
    ],
  };
}

function loadScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL(path, import.meta.url).href;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error('Nie udało się wczytać narzędzia do zapisu PDF.'));
    };
    document.head.append(script);
  });
}

let pdfReady;
export async function downloadReport(report, example, priorityIndex = 0) {
  pdfReady ??= (async () => {
    if (!window.pdfMake) await loadScript('../assets/pdfmake.min.js');
    await loadScript('../assets/vfs_fonts.js');
  })().catch(error => {
    pdfReady = null;
    throw error;
  });
  await pdfReady;

  const regular = 'Roboto-Regular.ttf';
  const medium = 'Roboto-Medium.ttf';
  const fonts = { Roboto: { normal: regular, bold: medium, italics: regular, bolditalics: medium } };
  const doc = window.pdfMake.createPdf(reportPdf(report, example, undefined, priorityIndex), null, fonts);
  const stream = doc.getStream();
  const blob = await new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', chunk => chunks.push(chunk));
    stream.on('end', () => resolve(new Blob(chunks, { type: 'application/pdf' })));
    stream.on('error', reject);
    stream.end();
  });
  downloadBlob(blob, 'FlowStudio-raport.pdf');
}

// Niektóre przeglądarki zamieniają nazwę z literami spoza ASCII na „download”.
export function asciiFilename(filename) {
  const ascii = String(filename).replace(/ł/g, 'l').replace(/Ł/g, 'L')
    .normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\x20-\x7e]+/g, '-').replace(/-{2,}/g, '-');
  return ascii.replace(/^-+/, '') || 'FlowStudio';
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = asciiFilename(filename);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function localCalendarDate(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(value => String(value).padStart(2, '0')).join('');
}

function calendarText(value) {
  return value.replace(/[\\;,\r\n]/g, character => ({
    '\\': '\\\\', ';': '\\;', ',': '\\,', '\r': '', '\n': '\\n',
  })[character]);
}

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let bytes = 0;
  let folded = '';
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      folded += '\r\n ';
      bytes = 1;
    }
    folded += character;
    bytes += size;
  }
  return folded;
}

function allDayEntry(day, title, description, now, uid) {
  const start = localCalendarDate(day);
  const followingDay = new Date(day);
  followingDay.setDate(followingDay.getDate() + 1);
  const timestamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  return ['BEGIN:VEVENT', 'UID:' + uid + '@flowstudio.krystynakulakowska.pl', 'DTSTAMP:' + timestamp,
    'DTSTART;VALUE=DATE:' + start, 'DTEND;VALUE=DATE:' + localCalendarDate(followingDay),
    'SUMMARY:' + calendarText(title), 'DESCRIPTION:' + calendarText(description), 'END:VEVENT'];
}

function calendarFile(label, entries) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FlowStudio AI//' + label + '//PL',
    'CALSCALE:GREGORIAN', ...entries, 'END:VCALENDAR'].map(foldCalendarLine).join('\r\n') + '\r\n';
}

export function calendarEvent(item, now = new Date(), uid = crypto.randomUUID()) {
  const day = new Date(now);
  day.setDate(day.getDate() + 3);
  return calendarFile('Pierwszy krok', allDayEntry(day, item.title, item.first, now, uid));
}

export function downloadCalendarEvent(item) {
  const file = new Blob([calendarEvent(item)], { type: 'text/calendar;charset=utf-8' });
  downloadBlob(file, 'FlowStudio-pierwszy-krok.ics');
}

export function downloadStarterCalendar(weekPlan, priorityTitle, now = new Date()) {
  const date = new Date(now);
  const entries = weekPlan.flatMap(({ day, task }) => {
    do { date.setDate(date.getDate() + 1); } while (date.getDay() === 0 || date.getDay() === 6);
    return allDayEntry(date, 'Dzień ' + day + ' – ' + priorityTitle, task, now, crypto.randomUUID());
  });
  const file = new Blob([calendarFile('Pakiet startowy', entries)], { type: 'text/calendar;charset=utf-8' });
  downloadBlob(file, 'FlowStudio-plan-na-5-dni.ics');
}
