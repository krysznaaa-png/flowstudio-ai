const crypto = require('node:crypto');
const PdfPrinter = require('pdfmake');
const fontBundle = require('pdfmake/build/vfs_fonts');

const emailPattern = /^[^\s@<>(),;:]+@[^\s@<>(),;:]+\.[^\s@<>(),;:]+$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const appLink = 'Otwórz FlowStudio AI: https://flowstudio.krystynakulakowska.pl/';
const attempts = new Map();
const windowMs = 15 * 60 * 1000;

function field(value, max) {
  return typeof value === 'string' ? value.trim().replace(/[\x00-\x1f\x7f]/g,' ').slice(0,max) : '';
}

function email(value) {
  const clean = field(value,254);
  return emailPattern.test(clean) ? clean : '';
}

function config() {
  const key = process.env.RESEND_API_KEY || '';
  const from = field(process.env.FLOWSTUDIO_MAIL_FROM,254);
  const to = email(process.env.FLOWSTUDIO_ADVISOR_EMAIL);
  const available = Boolean(key && from);
  return { key, from, to, self:available, advisor:available && Boolean(to) };
}

function allowedOrigin(req) {
  try {
    const origin = new URL(req.headers.origin);
    return origin.host === req.headers.host && ['https:','http:'].includes(origin.protocol) &&
      req.headers['sec-fetch-site'] !== 'cross-site';
  } catch {
    return false;
  }
}

function reserveAttempts(keys, now) {
  if (attempts.size > 2000) {
    for (const [key, entry] of attempts) {
      if (entry.until <= now) attempts.delete(key);
    }
    if (attempts.size > 2500) return { retryAt: now + windowMs };
  }
  let retryAt = 0;
  for (const key of keys) {
    const entry = attempts.get(key);
    if (entry?.until > now && entry.count >= 5) retryAt = Math.max(retryAt, entry.until);
  }
  if (retryAt) return { retryAt };
  const reservations = keys.map(key => {
    let entry = attempts.get(key);
    if (!entry || entry.until <= now) {
      entry = { count:0, until:now+windowMs };
      attempts.set(key, entry);
    }
    entry.count++;
    return [key, entry];
  });
  return { reservations };
}

function releaseAttempts(reservations) {
  for (const [key, entry] of reservations) {
    // Po wygaśnięciu okna pod tym samym kluczem może być już nowy licznik.
    if (attempts.get(key) !== entry) continue;
    entry.count--;
    if (entry.count === 0) attempts.delete(key);
  }
}

function readContact(input) {
  const company = field(input?.company,120);
  const contact = {
    name:field(input?.name,90), email:email(input?.email),
    company:company==='Nie podano'?'':company, phone:field(input?.phone,30)
  };
  return contact.name && contact.email && (!contact.phone || /^[+0-9 ()-]{6,30}$/.test(contact.phone)) ? contact : null;
}

// The attachment is the same PDF the person downloads from the report page.
// The advisor copy adds the survey answers on a second page.
async function buildPdf(report, logic, example, requestTime, withAnswers = false) {
  const { reportPdf } = await import('../lib/report-presentation.mjs');
  const fonts = fontBundle.pdfMake?.vfs || fontBundle;
  const regular = Buffer.from(fonts['Roboto-Regular.ttf'],'base64');
  const bold = Buffer.from(fonts['Roboto-Medium.ttf'],'base64');
  const printer = new PdfPrinter({ Roboto:{ normal:regular,bold,italics:regular,bolditalics:bold } });
  const doc = reportPdf(report, example, new Date(requestTime));
  doc.defaultStyle = { font:'Roboto', ...doc.defaultStyle };
  doc.info = { ...doc.info, creationDate:new Date(requestTime) };
  if (withAnswers) {
    const { shortLabels } = await import('../lib/report-presentation.mjs');
    const labels = { team:'Wielkość firmy', industry:'Branża', adminHours:'Administracja w tygodniu', tools:'Komputery i programy',
      problems:'Wybrane problemy', channels:'Gdzie trafiają informacje', absence:'Dwa tygodnie bez Ciebie',
      history:'Wcześniejsze próby zmian', barrier:'Największa przeszkoda', frequency:'jak często', duration:'ile trwa jeden raz', error:'skutek błędu' };
    const groups = [['Firma',['team','industry','adminHours','tools']],['Problemy',['problems','channels']],['Zmiany i ryzyko',['absence','history','barrier']]];
    const steps = logic.questionSequence(report.answers);
    const rows = logic.answerRows(report.answers).map(([,value],i) => ({ step:steps[i], value:steps[i].key === 'team' && report.answers.team !== 'solo' ? value+' osób' : value }));
    const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
    const label = step => step.problem ? capital(shortLabels[step.problem] || step.problem)+': '+labels[step.key] : labels[step.key] || step.key;
    const table = items => ({ table:{ widths:[170,'*'], body:items.map(({ step,value }) => [
        { text:label(step),color:'#5b6b62',fontSize:9.5 }, { text:value,bold:true,fontSize:10 }]) },
      layout:{ hLineWidth:(i,node) => i === 0 || i === node.table.body.length ? 0 : 0.5, vLineWidth:() => 0,
        hLineColor:() => '#dfe6e1', paddingLeft:() => 0, paddingRight:() => 8, paddingTop:() => 4, paddingBottom:() => 4 } });
    const sections = groups.flatMap(([title,keys]) => {
      const items = rows.filter(row => keys.includes(row.step.key) && !row.step.problem);
      if (title === 'Problemy') items.push(...rows.filter(row => row.step.problem));
      return items.length ? [{ text:title,fontSize:12,bold:true,color:'#24533f',margin:[0,10,0,2] }, table(items)] : [];
    });
    doc.content.push(
      { text:'Odpowiedzi z ankiety',fontSize:17,bold:true,pageBreak:'before',margin:[0,0,0,2] },
      ...sections,
      ...(report.answers.note ? [{ text:'Uwagi',fontSize:12,bold:true,color:'#24533f',margin:[0,10,0,2] },{ text:report.answers.note,fontSize:10 }] : []));
  }
  const pdf = printer.createPdfKitDocument(doc);
  return new Promise((resolve,reject) => {
    const chunks = [];
    pdf.on('data',chunk => chunks.push(chunk)); pdf.on('error',reject); pdf.on('end',() => resolve(Buffer.concat(chunks))); pdf.end();
  });
}

function leadMessage(report, contact, preference, example, logic, priority) {
  const { answerLabel, hoursText, leadRating, pointHoursText, moneyText, noTimeEstimate, unknownAbsenceNote,
    rateAssumption, calculationExplanation } = logic;
  const selectedIndex = Math.max(0,report.top.findIndex(item => item.id === priority));
  const a = report.answers;
  const industry = answerLabel('industry',a.industry);
  const team = answerLabel('team',a.team);
  const hasEstimate = report.totalHours !== null;
  const workload = hasEstimate?'~'+Math.round(report.totalHours)+' godz./rok':'Brak oszacowania czasu';
  const subjectDetails = [contact.company?'Firma '+contact.company:'',industry,a.team==='solo'?'jednoosobowa':team+' osób',workload].filter(Boolean).join(', ');
  const subject = (example?'[PRZYKŁAD] ':'')+'['+leadRating(preference,report.totalHours)+'] '+subjectDetails+' · pkt '+(selectedIndex+1);
  const lines = [
    ...(example?['Przykład fikcyjny.','']:[]),
    'Firma: '+(contact.company||'Nie podano'), 'Branża: '+industry, 'Wielkość: '+(a.team==='solo'?team:team+' osób'),
    'Czas na administrację: '+answerLabel('adminHours',a.adminHours),
    ...(hasEstimate ? [
      'Nakład: ~'+pointHoursText(report.totalHours)+' godz./rok ('+hoursText(report.totalHours)+')',
      'Koszt rocznie: '+moneyText(report.totalHours,report.rate), rateAssumption,
    ] : [noTimeEstimate]),
    '', 'Zacznij od tego:',
    ...report.top.map((item,i) => (i+1)+'. '+item.title+' — '+(item.hours===null?'bez wyliczenia godzin':hoursText(item.hours))),
    'Wybrany punkt do rozmowy: '+(selectedIndex+1)+'. '+report.top[selectedIndex].title,
    '', 'Dwa tygodnie nieobecności: '+answerLabel('absence',a.absence,a.team),
    ...(a.absence==='unknown'?[unknownAbsenceNote]:[]),
    'Dotychczasowe próby: '+answerLabel('history',a.history), 'Przeszkoda: '+answerLabel('barrier',a.barrier),
    'Oczekiwania: '+answerLabel('expectations',preference.expectations), 'Termin: '+answerLabel('timing',preference.timing),
    '', 'Kontakt: '+contact.name+' · '+contact.email+(contact.phone?' · '+contact.phone:''), 'Pełny raport jest w załączniku.', '', appLink
  ];
  return { subject,text:lines.join('\n'),reply_to:contact.email };
}

module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const settings = config();
  if (req.method === 'GET') return res.status(200).json({ advisor:settings.advisor,self:settings.self });
  if (req.method !== 'POST') {
    res.setHeader('Allow','GET, POST');
    return res.status(405).json({ error:'Ta metoda jest niedostępna.' });
  }
  if (!allowedOrigin(req) || req.headers['x-flowstudio-request'] !== '1' || !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')) {
    return res.status(403).json({ error:'Otwórz formularz bezpośrednio w aplikacji.' });
  }
  if (Number(req.headers['content-length']||0) > 16000) return res.status(413).json({ error:'Formularz jest za długi.' });
  let input;
  try {
    input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!input || Array.isArray(input) || Buffer.byteLength(JSON.stringify(input)) > 16000) throw new Error();
  } catch {
    return res.status(400).json({ error:'Sprawdź dane w formularzu.' });
  }
  const action = input.action;
  if (!['advisor','self'].includes(action) || input.consent !== true || !uuidPattern.test(input.requestId||'') ||
      !Number.isInteger(input.requestTime) || Math.abs(Date.now()-input.requestTime)>24*60*60*1000) {
    return res.status(400).json({ error:'Potwierdź zgodę na tę konkretną wysyłkę.' });
  }
  if (!settings[action]) return res.status(503).json({ error:'Wysyłka e-mail jest chwilowo niedostępna. Możesz wydrukować raport lub zapisać go jako PDF.' });
  const logic = await import('../lib/diagnosis.mjs');
  const answers = logic.normalizeAnswers(input.answers);
  if (!logic.answeredAll(answers)) return res.status(422).json({ error:'Dokończ ankietę przed wysyłką.' });
  const preference = logic.normalizePreference(input.preference);
  const contact = action === 'advisor' ? readContact(input.contact) : null;
  const recipient = action === 'advisor' ? settings.to : email(input.email);
  if (!recipient || (action === 'advisor' && (!contact || !preference.expectations || !preference.timing))) {
    return res.status(422).json({ error:'Sprawdź dane kontaktowe i wymagane odpowiedzi.' });
  }
  const ip = field(String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown'),100);
  const destination = contact?.email || recipient;
  const now = Date.now();
  const { retryAt, reservations } = reserveAttempts(['ip:'+ip,'email:'+destination.toLowerCase()],now);
  if (retryAt) {
    const retryAfter = Math.ceil((retryAt-now)/1000);
    res.setHeader('Retry-After',String(retryAfter));
    return res.status(429).json({ error:'Za dużo prób wysyłki.', retryAfter });
  }
  try {
    const report = logic.buildReport(answers,logic.assumedHourlyRate);
    const example = input.example === true;
    const pdf = await buildPdf(report,logic,example,input.requestTime,action === 'advisor');
    const { BOOKING_URL } = await import('../lib/report-presentation.mjs');
    const message = action === 'advisor' ? leadMessage(report,contact,preference,example,logic,input.priority) : {
      subject:'Twój raport FlowStudio AI',text:[
        'Dzień dobry,', '',
        'w załączniku jest Twój raport z diagnozy FlowStudio AI.', '',
        'Jeśli chcesz omówić wyniki i ustalić, od czego zacząć w Twojej firmie, umów 30 minut rozmowy:',
        BOOKING_URL, '',
        report.totalHours === null ? 'Szczegóły są w raporcie.' : 'Kwoty to przybliżenie przy stawce '+report.rate+' zł za godzinę. Szczegóły są w raporcie.',
        '', '--', 'Krystyna Kułakowska', 'Analityczka biznesowa', 'https://flowstudio.krystynakulakowska.pl/',
      ].join('\n')
    };
    const idempotency = 'flowstudio/'+crypto.createHash('sha256').update(action+'|'+recipient+'|'+input.requestId).digest('hex');
    const timeout = AbortSignal.timeout(12000);
    let sent;
    try {
      sent = await fetch('https://api.resend.com/emails',{
        method:'POST', signal:timeout,
        headers:{ Authorization:'Bearer '+settings.key,'Content-Type':'application/json','Idempotency-Key':idempotency },
        body:JSON.stringify({ ...message,from:settings.from,to:[recipient],attachments:[{ filename:'FlowStudio-raport.pdf',content:pdf.toString('base64') }] })
      });
    } catch (error) {
      if (timeout.aborted || error.name === 'TimeoutError') releaseAttempts(reservations);
      throw error;
    }
    if (sent.status >= 500) releaseAttempts(reservations);
    if (!sent.ok) throw new Error('mail provider failure');
    return res.status(200).json({ sent:true });
  } catch {
    return res.status(502).json({ error:'Nie udało się potwierdzić wysyłki. Spróbuj ponownie za chwilę.' });
  }
};
