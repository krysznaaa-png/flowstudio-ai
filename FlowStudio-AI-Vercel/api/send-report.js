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

async function buildPdf(report, logic, example, requestTime, compact = false) {
  const size = compact ? { base:8.1,answers:7.8 } : { base:8.5,answers:8.2 };
  const { hoursText, moneyText, reportSummary, answerRows, noTimeEstimate, annualCostLabel,
    isLowTimeCost, lowTimeCostNote, calculationExplanation, rateAssumption, cappedTimeNote, implausibleTimeNote, buildOnHistoryNote } = logic;
  const { ownerDependence } = await import('../lib/report-presentation.mjs');
  const fonts = fontBundle.pdfMake?.vfs || fontBundle;
  const regular = Buffer.from(fonts['Roboto-Regular.ttf'],'base64');
  const bold = Buffer.from(fonts['Roboto-Medium.ttf'],'base64');
  const printer = new PdfPrinter({ Roboto:{ normal:regular,bold,italics:regular,bolditalics:bold } });
  const metric = moneyText(report.totalHours,report.rate);
  const dependence = ownerDependence(report.answers.absence,report.answers.team);
  const conditions = [...new Set(report.top.flatMap(item => item.conditions))];
  const content = [
    { text:'FlowStudio AI',style:'brand' },
    { text:'Diagnoza Twojej firmy',style:'title' },
    ...(example ? [{text:'Przykład fikcyjny',bold:true}] : []),
    report.totalHours===null
      ? { text:noTimeEstimate,fontSize:15,margin:[0,1,0,2] }
      : { text:['Czas zajmowany przez zgłoszone problemy w roku: ',hoursText(report.totalHours),'\n',annualCostLabel+': ',metric],style:'lead' },
    ...(metric ? [{text:rateAssumption,style:'muted'}] : []),
    ...(report.implausible ? [{text:implausibleTimeNote,style:'muted'}] : []),
    ...(isLowTimeCost(report) ? [{text:lowTimeCostNote,style:'muted'}] : []),
    ...(report.capped ? [{text:cappedTimeNote,style:'muted'}] : []),
    { text:reportSummary(report),style:'lead' },
    { text:'To szacunek na podstawie Twoich odpowiedzi, nie pomiar.',style:'muted' },
    { text:'Zależność firmy od właściciela: '+dependence.label,bold:true },
    { text:dependence.context ? dependence.text+' '+dependence.context : dependence.text,style:'muted' }
  ];
  report.top.forEach((item,index) => {
    const value = moneyText(item.hours,report.rate);
    content.push({ text:(index+1)+'. '+item.title,style:'heading' },
      { text:hoursText(item.hours)+(value?' · '+value:''),style:'muted' },
      { text:'Pierwszy krok',bold:true,margin:[0,3,0,1] },
      { text:item.first },
      ...(item.tip ? [{ text:'Wskazówka: '+item.tip }] : []),
      { text:'Ile to zajmie? '+item.time },
      { text:'Jak sprawdzić efekt: '+item.measure },
      { text:'Uzasadnienie: '+item.reason },
      { text:'Dziś: '+item.today.join(' › ') },
      { text:'Po zmianie: '+item.after.join(' › ') });
  });
  for (const condition of conditions) content.push({ text:condition,style:'muted' });
  if (report.answers.history === 'works') content.push({ text:buildOnHistoryNote,style:'muted' });
  content.push({ text:'Twoje odpowiedzi',style:'heading' });
  const responses = answerRows(report.answers).map(([question,value]) => ({ text:[{ text:question+' ',bold:true },value],margin:[0,0,0,1] }));
  const half = Math.ceil(responses.length/2);
  content.push({ columns:[{ stack:responses.slice(0,half) },{ stack:responses.slice(half) }],columnGap:16,fontSize:size.answers });
  if (report.answers.note) content.push({ text:'Uwagi: '+report.answers.note,margin:[0,4,0,0] });
  content.push({ text:[{text:'Jak liczymy? ',bold:true},calculationExplanation],style:'muted',fontSize:8,margin:[0,4,0,0] });
  const pdf = printer.createPdfKitDocument({
    content, info:{ title:'FlowStudio AI – diagnoza firmy',creationDate:new Date(requestTime) }, pageSize:'A4', pageMargins:[22,20,22,20], defaultStyle:{ font:'Roboto',fontSize:size.base,lineHeight:1,color:'#263b31' },
    styles:{
      brand:{ fontSize:14,bold:true,color:'#245b46' },title:{ fontSize:18,bold:true,margin:[0,2,0,4] },
      lead:{ fontSize:10,bold:true,margin:[0,2,0,2] },muted:{ color:'#53655c',margin:[0,1,0,2] },
      heading:{ fontSize:11,bold:true,margin:[0,3,0,1],color:'#214e3f' }
    }
  });
  return new Promise((resolve,reject) => {
    const chunks = [];
    pdf.on('data',chunk => chunks.push(chunk)); pdf.on('error',reject); pdf.on('end',() => resolve(Buffer.concat(chunks))); pdf.end();
  });
}

function pageCount(pdf) {
  return (pdf.toString('latin1').match(/\/Type \/Page\b/g) || []).length;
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
    'Firma: '+(contact.company||'Nie podano'), 'Branża: '+industry, 'Wielkość: '+team,
    'Czas na administrację: '+answerLabel('adminHours',a.adminHours),
    ...(hasEstimate ? [
      'Nakład: ~'+pointHoursText(report.totalHours)+' godz./rok ('+hoursText(report.totalHours)+')',
      'Koszt rocznie: '+moneyText(report.totalHours,report.rate), rateAssumption,
    ] : [noTimeEstimate]),
    '', 'Zacznij od tego:',
    ...report.top.map((item,i) => (i+1)+'. '+item.title+' — '+hoursText(item.hours)),
    'Wybrany punkt do rozmowy: '+(selectedIndex+1)+'. '+report.top[selectedIndex].title,
    '', 'Dwa tygodnie nieobecności: '+answerLabel('absence',a.absence,a.team),
    ...(a.absence==='unknown'?[unknownAbsenceNote]:[]),
    'Dotychczasowe próby: '+answerLabel('history',a.history), 'Przeszkoda: '+answerLabel('barrier',a.barrier),
    'Oczekiwania: '+answerLabel('expectations',preference.expectations), 'Termin: '+answerLabel('timing',preference.timing),
    '', 'Jak liczymy? '+calculationExplanation,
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
    let pdf = await buildPdf(report,logic,example,input.requestTime);
    if (pageCount(pdf) > 1) pdf = await buildPdf(report,logic,example,input.requestTime,true);
    const { BOOKING_URL } = await import('../lib/report-presentation.mjs');
    const message = action === 'advisor' ? leadMessage(report,contact,preference,example,logic,input.priority) : {
      subject:'Twój raport FlowStudio AI',text:[
        'Dzień dobry,', '',
        'w załączniku jest Twój raport z diagnozy FlowStudio AI.', '',
        'Jeśli chcesz omówić wyniki i ustalić, od czego zacząć w Twojej firmie, umów 30-minutową rozmowę o optymalizacji:',
        BOOKING_URL, '',
        'To szacunek na podstawie Twoich odpowiedzi, nie pomiar.'+(report.totalHours === null ? '' : ' '+logic.rateAssumption),
        'Jak liczymy? '+logic.calculationExplanation,
        '', 'Krystyna Kułakowska', appLink,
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
