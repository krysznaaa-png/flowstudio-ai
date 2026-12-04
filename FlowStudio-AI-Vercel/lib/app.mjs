import { QUESTIONS, answerLabel, normalizeAnswers, questionSequence, migrateSurveyStep, questionLabel, surveyLength, surveySection, unspecifiedPreference, questionValue, hasAnswer, answeredAll, normalizePreference, pointHoursText, hoursText, moneyText, noTimeEstimate, buildReport, answerRows, makeExample, aiInput } from './diagnosis.mjs';
import { annualCostLabel, lowTimeCostNote, calculationExplanation, assumedHourlyRate, rateAssumption, isLowTimeCost } from './diagnosis.mjs';
import { SURVEY_SECTIONS, surveyQuestion, costSectionHint, teamFrequencyHint,
  migrateSurveyAnswers, adminTimeSummary, cappedTimeNote, implausibleTimeNote, buildOnHistoryNote } from './diagnosis.mjs';
import { icon, ownerDependence, reportContext, recoveryHalfHoursText, isNeutralAnnualCost, timedItems, describeSteps, contactLabel, contactPromise, publicAdvisorContact, advisorBookingUrl, advisorMailto, downloadReport, downloadCalendarEvent, downloadBlob, downloadStarterCalendar } from './report-presentation.mjs';
import { practiceProfile, BASED_ON_LABELS, LEGAL_NOTE } from './ai-practices.mjs';

document.querySelector('.brand-icon').innerHTML = icon('workflow');
const root = document.querySelector('#app');
const dialog = document.querySelector('#ai-dialog');
const starterDialog = document.querySelector('#starter-dialog');
const storageKey = 'flowstudio-company-diagnosis-v1';
const surveyRevision = 3;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const nb = value => String(value ?? '').replace(/(^|[\s(„])([aiouwzAIOUWZ])\s+/g,'$1$2\u00a0');
const esc = value => String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const localNote = 'Odpowiedzi są zapisane tylko w tej przeglądarce na tym urządzeniu.';
const noAiSuggestions = 'AI nie znalazło nic ponad raport.';
const fresh = () => ({ answers:normalizeAnswers(), preference:normalizePreference(), priority:'', step:0, surveyRevision, stage:'start', example:false });
let state = fresh();
let saved = null;
let migratedSurvey = false;
let storageAvailable = true;
let mailStatus = null;
let mailStatusRequest = null;
let emailRequest = { advisor:null,self:null };
let sent = { advisorPoints:new Set(),self:false };
let aiEnabled = false;
let ai = { busy:false, suggestions:[], error:'' };
let starter = null;
let showSelf = false;
let pdfDownload = null;
let surveyAdvanceTimer;
let confirmation = null;
let deletionNotice = '';
let mailChecking = false;
let mailChecked = false;
let contactDraft = {};
let restoringHistory = false;
let historyStack = [];
let historyGeneration = history.state?.generation ?? 0;
let renderedStage = '';
let advisorTrigger = -1;
let cleanupLanding;

try {
  const item = JSON.parse(localStorage.getItem(storageKey)||'null');
  if (item?.answers && !item.example) {
    migratedSurvey=item.surveyRevision!==surveyRevision;
    const answers=migratedSurvey?migrateSurveyAnswers(item.answers,key=>{
      console.warn('FlowStudio AI: pominięto nieznaną odpowiedź podczas migracji ankiety.',key);
    }):normalizeAnswers(item.answers);
    const oldStep=Number.isInteger(item.step)?Math.max(0,item.step):0;
    const migrated=migratedSurvey?migrateSurveyStep(answers,oldStep,{
      previous:normalizeAnswers({...item.answers,team:''}),legacy:item.surveyRevision!==2
    }):oldStep;
    const firstUnanswered=questionSequence(answers).findIndex(step=>!hasAnswer(answers,step));
    const step=migratedSurvey&&firstUnanswered!==-1?firstUnanswered:
      Math.max(0,firstUnanswered===-1?migrated:Math.min(migrated,firstUnanswered));
    saved = {
      ...fresh(), answers,
      preference:normalizePreference(item.preference), priority:typeof item.priority==='string'?item.priority:'', step,
      stage:item.stage==='report'&&(!migratedSurvey||firstUnanswered===-1)?'report':'survey'
    };
    if(migratedSurvey)localStorage.setItem(storageKey,JSON.stringify(saved));
  }
} catch { storageAvailable = false; }

function hasStoredDiagnosis() {
  try { return localStorage.getItem(storageKey)!==null; }
  catch { return false; }
}
function save() {
  if (state.example || state.stage === 'start') return;
  const {answers,preference,priority,step,stage}=state;
  saved={...fresh(),answers,preference,priority,step,stage:stage==='survey'?'survey':'report'};
  try { localStorage.setItem(storageKey,JSON.stringify(saved)); storageAvailable=true; }
  catch { storageAvailable=false; }
}
const localHint = () => storageAvailable ? localNote : 'Ta przeglądarka nie pozwala zapisać odpowiedzi. Pozostaną dostępne do zamknięcia karty.';
const button = (label, action, primary=false, extra='') => '<button class="btn'+(primary?' primary':'')+'" type="button" data-action="'+action+'" '+extra+'>'+label+'</button>';
const chosen = (step,value) => Array.isArray(value)?value.includes(step):value===step;
const currentReport = () => buildReport(state.answers,assumedHourlyRate);
const errorLine = id => '<div class="status" id="'+id+'" role="status" aria-live="polite"></div>';
const readValue = (form,name) => String(form.elements.namedItem(name)?.value??'').trim();
function field(id,label,type='text',extra='') {
  const value=contactDraft[id]?' value="'+esc(contactDraft[id])+'"':'';
  return '<div class="field"><label for="'+id+'">'+label+'</label><input id="'+id+'" name="'+id+'" type="'+type+'"'+value+' '+extra+'></div>';
}
function surveyProgressState(path) {
  const completed=Math.min(state.step,path.length-1);
  const total=surveyLength(state.answers);
  return {value:0.1+0.9*(completed/total),remaining:total-completed};
}
function surveyProgress(path) {
  const {value,remaining}=surveyProgressState(path);
  const {number,name}=surveySection(path[state.step]);
  const parts=SURVEY_SECTIONS.map((label,i)=>{
    const fill=Math.min(1,Math.max(0,value*4-i));
    return '<li class="'+(i===number-1?'current':'')+'"><span class="bar"><i style="--fill:'+fill.toFixed(3)+'"></i></span><span class="name">'+label+'</span></li>';
  }).join('');
  return '<div class="progress"><p id="step-progress" class="progress-label">Część '+number+' z 4: '+name+'</p>'+
    '<ol class="progress-parts" aria-hidden="true">'+parts+'</ol>'+
    '<progress class="sr-only" value="'+value+'" max="1" aria-labelledby="step-progress"></progress>'+
    '<p class="progress-estimate">Zostało ok. '+Math.max(1,Math.ceil(remaining/4))+'&nbsp;min</p></div>';
}
function choices(step,value) {
  const q = surveyQuestion(step.key,state.answers.team);
  const limit = q.max && value?.length >= q.max;
  return '<fieldset class="choices"><legend class="sr-only">'+esc(questionLabel(step,state.answers.team))+'</legend>'+q.options.map(option => {
    const checked=chosen(option.id,value);
    return '<label><input type="'+(q.multiple?'checkbox':'radio')+'" name="answer" value="'+esc(option.id)+'" '+(checked?'checked':'')+' '+(limit&&!checked?'disabled':'')+'><span>'+esc(nb(option.label))+'</span></label>';
  }).join('')+'</fieldset>';
}
function confirmationPanel(type,message,label) {
  const id='confirm-'+type;
  return '<div class="confirm-restart" role="group" aria-labelledby="'+id+'-text"><p id="'+id+'-text" tabindex="-1">'+message+'</p>'+
    '<p class="small quiet">Tego nie da się cofnąć.</p><div class="actions">'+
    button(label,id,true)+button('Anuluj','cancel-'+type)+'</div></div>';
}
const landingStartButton = () => `<button type="button" class="btn p" data-action="start">Rozpocznij diagnozę${icon('move-right')}</button>`;

const wholeHours = new Intl.NumberFormat('pl-PL', {maximumFractionDigits:0});
const fractionalHours = new Intl.NumberFormat('pl-PL', {minimumFractionDigits:1,maximumFractionDigits:1});
const screenHourRange = {format: hours => (hours>=10?wholeHours:fractionalHours).format(hours)};

const landingIndustry = {
  services: 'firma usługowa',
  trade: 'firma handlowa',
  ecommerce: 'sklep internetowy',
  production: 'firma produkcyjna',
  other: 'firma'
};

const landingPriorityLabels = {
  inquiries: 'Zapytania od klientów',
  copying: 'Przepisywanie danych',
  roles: 'Podział obowiązków',
  invoices: 'Faktury i rozliczenia',
  schedule: 'Grafik i terminy',
  visibility: 'Wyniki firmy',
  status: 'Pytania o status',
  owner: 'Wiedza w jednej głowie',
  independence: 'Zależność od właściciela',
  'source-order': 'Jedno miejsce na dane'
};

function landingExampleChart(report, hours) {
  const {team, industry} = report.answers;
  const size = team === 'solo' ? '1 osoba' : answerLabel('team',team).toLowerCase() + ' osób';
  const company = landingIndustry[industry] + ', ' + size;
  const maxHours = Math.max(0,...report.top.map(item=>item.hours ?? 0));
  const rows = report.top.map(item=>({
    id: item.id,
    label: landingPriorityLabels[item.id] ?? item.title,
    hours: hoursText(item.hours),
    width: maxHours ? Math.max(8,100 * (item.hours ?? 0) / maxHours) : 8
  }));
  const chartLabel = ['Przykład: '+hours+' rocznie',company,...rows.map(row=>row.label+': '+row.hours)].join('; ');

  return `<div class="hero-example-chart" role="img" aria-label="${esc(chartLabel)}">
    <div aria-hidden="true">
      <div class="hero-example-summary">
        <p class="hero-example-label">Przykład · ${esc(company)}</p>
        <p class="hero-example-hours"><strong>${esc(hours)}</strong> <span>rocznie</span></p>
      </div>
      <ul class="hero-example-rows">
        ${rows.map(row=>`<li data-priority-id="${esc(row.id)}">
          <div class="hero-example-row"><span>${esc(nb(row.label))}</span><span class="hero-example-row-hours">${esc(row.hours)}</span></div>
          <div class="hero-example-track"><div class="hero-example-bar" style="--bar-width:${row.width}%"></div></div>
        </li>`).join('')}
      </ul>
    </div>
  </div>`;
}

function landingReportPreview(report, hourRange) {
  const hours = esc(hourRange).replace(/ (godz\.)$/, ' <small>$1</small>');

  return `<section class="preview-frame" id="raport" aria-labelledby="h-raport">
    <div class="preview-card">
      <header class="preview-header"><h2 id="h-raport"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 3.5h7L18 8v12.5H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M13.5 3.5V8H18M8.5 12h6m-6 4h6"/></svg>Przykładowy raport</h2><span>Dane fikcyjne</span></header>
      <dl class="preview-metrics">
        <div><dt>Czas na zgłoszone problemy</dt><dd class="preview-hours">${hours}</dd><dd class="preview-period">w skali roku</dd></div>
        <div><dt>Szacowany koszt</dt><dd class="preview-cost">${esc(moneyText(report.totalHours,report.rate))}</dd><dd class="preview-period">rocznie przy ${esc(report.rate)} zł/godz.</dd></div>
      </dl>
      ${landingExampleChart(report,hourRange)}
    </div>
  </section>`;
}

function start() {
  const example = buildReport(normalizeAnswers(makeExample()), assumedHourlyRate);
  const exampleHours = hoursText(example.totalHours,screenHourRange);
  let primary=landingStartButton();
  if (confirmation==='restart'&&saved) {
    const message=saved.stage==='report'?'Nowa diagnoza zastąpi zapisaną w tej przeglądarce.':'Nowa diagnoza usunie Twoje dotychczasowe odpowiedzi.';
    primary=confirmationPanel('restart',message,'Tak, zacznij od nowa');
  } else if (saved) {
    const label=saved.stage==='report'?'Wróć do raportu':'Dokończ diagnozę';
    primary='<div class="landing-resume"><button class="btn p" type="button" data-action="resume">'+label+'</button>'+
      '<button class="text-link" type="button" data-action="restart">Zacznij od nowa</button></div>';
  }

  let deletion='';
  if (hasStoredDiagnosis()) {
    deletion=confirmation==='delete'
      ? confirmationPanel('delete','Usunąć zapisane odpowiedzi i raport z tej przeglądarki?','Tak, usuń')
      : '<button type="button" class="text-link delete-diagnosis" data-action="delete-diagnosis">Usuń zapisaną diagnozę z tej przeglądarki</button>';
  }
  const privacyOpen=confirmation==='delete'||root.querySelector('#local-data-faq')?.open;
  const bookingUrl=advisorBookingUrl();
  const booking=bookingUrl
    ? '<p class="landing-booking">'+bookingLink(bookingUrl,'albo od razu umów termin w kalendarzu','booking-link')+'</p>'
    : '';
  const contactHint=location.hash==='#kontakt'
    ? '<p class="landing-contact-hint">Po przeczytaniu raportu możesz poprosić o rozmowę o wybranym punkcie.</p>'
    : '';

  return `
  <section id="start" aria-labelledby="h-start">
    <div class="wrap hero-layout">
      <div class="hero-text" id="kontakt">
        <p class="eyebrow">Diagnoza procesów dla małych firm</p>
        <h1 id="h-start" tabindex="-1">Sprawdź, co zabiera czas <span>w&nbsp;Twojej firmie</span></h1>
        <p class="intro intro-desktop">Zobacz, ile czasu pochłaniają powtarzalne problemy i&nbsp;co warto usprawnić jako pierwsze.</p>
        <p class="intro intro-mobile">Dostaniesz szacunek godzin i&nbsp;kosztu oraz 3&nbsp;priorytety na start.</p>
        ${deletionNotice?'<p class="status deletion-notice" id="deletion-notice" role="status" tabindex="-1">'+esc(deletionNotice)+'</p>':''}
        <div class="cta">${primary}<button type="button" class="btn example-button" data-action="example">Zobacz przykładowy raport${icon('move-right')}</button></div>
        <ul class="facts"><li><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="M10 6v4l2.8 1.8"/></svg>Ok. 5 minut</li><li><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m10 3 6 2.4V10c0 3-2.6 5.2-6 7-3.4-1.8-6-4-6-7V5.4L10 3Z"/><path d="m7.4 9.9 1.8 1.8 3.5-3.7"/></svg>Bez logowania</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 3.5h7L18 8v12.5H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M13.5 3.5V8H18M8.5 12h6m-6 4h6"/></svg><span><span>Raport</span> PDF</span></li></ul>
        <p class="privacy">Odpowiedzi zostają w&nbsp;tej przeglądarce, dopóki nie zdecydujesz się ich wysłać.</p>
        <p class="author"><img src="assets/krystyna.jpg" width="44" height="44" alt=""><span>Reguły diagnozy przygotowała <strong>Krystyna Kułakowska</strong>, Senior System Analyst</span></p>
        ${contactHint}
      </div>
      ${landingReportPreview(example,exampleHours)}
    </div>
  </section>

  <section id="wynik" class="landing-result" aria-labelledby="h-wynik">
    <div class="wrap">
      <h2 id="h-wynik">Tak wygląda wynik</h2>
      <div class="hero-example"></div>
    </div>
  </section>

  <section id="jak" aria-labelledby="h-jak">
    <div class="wrap">
      <h2 id="h-jak">Jak to działa</h2>
      <p class="intro">Liczby i&nbsp;kolejność priorytetów wyznaczają stałe reguły. AI dodaje wskazówki tylko wtedy, gdy o&nbsp;nie poprosisz.</p>
      <ol class="landing-steps">
        <li><span aria-hidden="true">1</span><div><h3>Opowiedz o&nbsp;firmie</h3><p>Wskaż, co się powtarza i&nbsp;ile czasu zajmuje.</p></div></li>
        <li><span aria-hidden="true">2</span><div><h3>Sprawdź wynik</h3><p>Zobacz szacunek godzin i&nbsp;kolejność zmian.</p></div></li>
        <li><span aria-hidden="true">3</span><div><h3>Zrób pierwszy krok</h3><p>Wybierz usprawnienie na ten tydzień.</p></div></li>
      </ol>
    </div>
  </section>

  <section id="autorka" aria-labelledby="h-autorka">
    <div class="wrap grid">
      <div class="who"><div class="frame"><img src="assets/krystyna.jpg" width="400" height="400" alt="Krystyna Kułakowska" loading="lazy"></div></div>
      <div class="bio">
        <div class="bio-heading">
          <h2 id="h-autorka">Autorka diagnozy i&nbsp;rozmowa o&nbsp;raporcie</h2>
          <p class="role">Krystyna Kułakowska, Senior System Analyst</p>
        </div>
        <p class="intro">Od 4 lat łączę analizę biznesową i&nbsp;systemową: modeluję procesy, zbieram wymagania i&nbsp;projektuję integracje. Reguły tej diagnozy opierają się na tej pracy.</p>
        <ul class="certs" aria-label="Certyfikaty"><li>AgileBA</li><li>IQBBA</li><li>ECBA</li></ul>
        <p class="talk">Po przeczytaniu raportu możesz poprosić o&nbsp;<b>rozmowę o&nbsp;wybranym punkcie</b>. Wysyłasz wybrany punkt, swoje odpowiedzi z&nbsp;ankiety i&nbsp;dane kontaktowe – po zgodzie i&nbsp;z&nbsp;podglądem tego, co do mnie trafi.</p>
        ${landingStartButton()}
        ${booking}
      </div>
    </div>
  </section>

  <section id="pytania" aria-labelledby="h-pytania">
    <div class="wrap grid">
      <div class="faq-h"><h2 id="h-pytania">Pytania o&nbsp;diagnozę</h2></div>
      <div class="faq">
        <details open><summary>Dla kogo jest diagnoza?</summary><p>Dla właścicieli firm usługowych, handlowych, produkcyjnych i&nbsp;sklepów internetowych – od jednoosobowej działalności do zespołu ponad 50 osób.</p></details>
        <details><summary>Czy muszę zakładać konto?</summary><p>Nie. Raport widzisz od razu po ostatnim pytaniu i&nbsp;możesz go pobrać jako PDF.</p></details>
        <details id="local-data-faq"${privacyOpen?' open':''}><summary>Gdzie trafiają moje odpowiedzi?</summary><p>Zostają w&nbsp;tej przeglądarce. Wysyłasz je tylko wtedy, gdy poprosisz o&nbsp;wskazówki AI, raport na e-mail albo rozmowę.</p>${deletion}</details>
        <details><summary>Skąd biorą się liczby w&nbsp;raporcie?</summary><p>Częstotliwość × czas jednego przypadku × 48 tygodni w&nbsp;roku. Nie wliczamy utraconych klientów ani opóźnionych płatności, więc to raczej dolna granica.</p></details>
        <details><summary>Co dzieje się po raporcie?</summary><p>Wdrażasz pierwszy krok samodzielnie albo prosisz o&nbsp;rozmowę o&nbsp;wybranym priorytecie.</p></details>
      </div>
    </div>
  </section>

  <section id="koniec" aria-labelledby="h-koniec">
    <div class="wrap">
      <h2 class="close" id="h-koniec">Plan na pierwszy tydzień w&nbsp;5&nbsp;minut</h2>
      <div class="close-row">
        <p>Bez logowania. Na końcu dostajesz 3 priorytety i&nbsp;raport PDF do pobrania.</p>
        ${landingStartButton()}
      </div>
    </div>
  </section>`;
}

function mountLanding() {
  document.body.classList.add('landing');
  const controller = new AbortController();
  const { signal } = controller;
  const navigation = document.createElement('nav');
  navigation.className = 'landing-nav';
  navigation.setAttribute('aria-label','Sekcje strony');
  navigation.innerHTML = '<a href="#jak">Jak to działa</a><a href="#autorka">Autorka</a>';
  document.querySelector('.header-inner').append(navigation);
  navigation.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.getElementById(link.hash.slice(1)).scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});
  }, {signal});

  const compact = matchMedia('(max-width: 860px)');
  const example = root.querySelector('[data-action="example"]');
  const heroActions = root.querySelector('.cta');
  const mobileExample = root.querySelector('.hero-example');
  const previewCard = root.querySelector('.preview-card');
  const chart = previewCard.querySelector('.hero-example-chart');
  // Gdy zmiana szerokości ukrywa sekcję z przyciskiem, przeglądarka zdejmuje z niego fokus,
  // zanim przeniesiemy go w nowe miejsce – zapamiętujemy to, żeby fokus wrócił.
  let restoreExampleFocus = false;
  example.addEventListener('focusout', event => {
    restoreExampleFocus = !event.relatedTarget && example.offsetParent === null;
  }, {signal});
  example.addEventListener('focusin', () => { restoreExampleFocus = false; }, {signal});
  function positionExample() {
    const chartPlacement = compact.matches ? mobileExample : previewCard;
    if (chart.parentElement !== chartPlacement) chartPlacement.append(chart);
    const placement = compact.matches ? mobileExample : heroActions;
    if (example.parentElement === placement) return;
    const focused = document.activeElement === example || restoreExampleFocus;
    placement.append(example);
    restoreExampleFocus = false;
    if (focused) example.focus({preventScroll:true});
  }
  positionExample();
  compact.addEventListener('change',positionExample,{signal});

  let chartObserver;
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    mobileExample.classList.add('await-visible');
    chartObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      mobileExample.classList.add('is-visible');
      chartObserver.disconnect();
    }, {threshold:.35});
    chartObserver.observe(mobileExample);
  }

  const footer = document.querySelector('body > footer');
  const previousFooter = footer.innerHTML;
  footer.innerHTML = '<div class="wrap foot"><span><span translate="no">FlowStudio AI</span> · Krystyna Kułakowska, Senior System Analyst</span><a href="./prywatnosc.html">Prywatność</a></div>';

  return () => {
    controller.abort();
    chartObserver?.disconnect();
    navigation.remove();
    footer.innerHTML = previousFooter;
    document.body.classList.remove('landing');
  };
}

function survey() {
  const path=questionSequence(state.answers);
  state.step=Math.min(state.step,path.length-1);
  const step=path[state.step], {team}=state.answers, q=surveyQuestion(step.key,team), value=questionValue(state.answers,step);
  const note=step.key==='barrier' ? '<div class="field"><label for="note">Czy coś jeszcze przeszkadza, a nie było tego na liście? (opcjonalnie)</label><textarea id="note" rows="2" maxlength="350" aria-describedby="note-hint">'+esc(state.answers.note)+'</textarea><p id="note-hint" class="hint">Bez nazwisk i danych osobowych.</p></div>' : '';
  return '<div class="narrow">'+surveyProgress(path)+'<section class="question"><h1 tabindex="-1">'+esc(nb(questionLabel(step,team)))+'</h1>'+
    (step.problem?'<p class="hint">'+esc(costSectionHint)+'</p>':'')+
    (step.key==='frequency'&&team!=='solo'?'<p class="hint">'+esc(teamFrequencyHint)+'</p>':'')+
    (q.hint?'<p class="hint">'+esc(q.hint)+'</p>':'')+
    choices(step,value)+note+'<div class="actions question-buttons">'+
    button(state.step===path.length-1?'Pokaż raport':'Dalej','next',true,hasAnswer(state.answers,step)?'':q.multiple?'disabled':'disabled hidden')+button(icon('arrow-left')+'Wstecz','back')+'</div></section><p class="small local-note">'+esc(localHint())+'</p></div>';
}
function processList(list) {
  return '<ol>'+list.map(({text,kind})=>'<li class="step-'+kind+'">'+
    (kind==='removed'?'<del>'+esc(text)+'</del><span class="sr-only"> (usunięty krok)</span>':esc(text))+
    (kind==='new'?'<span class="new-step">nowy</span>':kind==='changed'?'<span class="sr-only"> (zmieniony krok)</span>':'')+'</li>').join('')+'</ol>';
}
function recommendation(item,index,sharedConditions,rate) {
  const steps=describeSteps(item);
  const cost=moneyText(item.hours,rate);
  const condition=item.conditions.filter(text=>!sharedConditions.includes(text)).join(' ');
  const details='<p><strong>Zgłoszony problem:</strong> '+esc(nb(item.label))+'</p>'+
    (cost?'<p><strong>Roczny koszt czasu:</strong> '+esc(cost)+'</p>':'')+
    (item.tip?'<p class="small"><strong>Wskazówka:</strong> '+esc(nb(item.tip))+'</p>':'')+
    '<p><strong>Ile to zajmie?</strong> '+esc(item.time)+'</p>'+
    '<h4>Uzasadnienie</h4><p>'+esc(nb(item.reason))+'</p>'+
    (condition?'<p class="condition">'+esc(condition)+'</p>':'')+
    '<div class="comparison"><div><h4>Dziś</h4>'+processList(steps.today)+'</div><span class="diagram-arrow">'+icon('move-right')+'</span><div><h4>Po zmianie</h4>'+processList(steps.after)+'</div></div>'+
    (index===0?'<div class="diagram-legend" aria-label="Legenda diagramu"><span><del>przekreślone</del>: znika</span><span><span class="legend-change">zakreślone</span>: zmienia się</span><span><span class="new-step">nowy</span>: dodany krok</span></div>':'')+
    (steps.after.some(step=>step.kind==='new')?'<p class="compare-note">Po zmianie pojawiają się nowe, krótkie kroki – oznaczone jako „nowy”.</p>':'');
  return '<article class="rec" id="rec-'+esc(item.id)+'"><span class="rec-node" aria-hidden="true">'+(index+1)+'</span><h3><span class="sr-only">Priorytet '+(index+1)+': </span><span class="rec-title">'+esc(nb(item.title))+'</span></h3>'+
    (item.hours===null?'':'<p class="rec-value">'+esc(hoursText(item.hours))+' rocznie</p>')+
    '<p class="rec-action"><strong>Pierwszy krok:</strong> '+esc(nb(item.first))+'</p>'+
    '<p class="rec-measure"><strong>Jak sprawdzić efekt:</strong> '+esc(nb(item.measure))+'</p>'+
    '<details class="extra rec-details"><summary>Pokaż szczegóły</summary><div>'+details+'</div></details></article>';
}
function statusPanel(kind,message,action='') {
  const images={loading:'loader-circle',error:'circle-alert',empty:'inbox'};
  return '<div class="state-panel state-'+kind+'" role="status">'+
    icon(images[kind])+'<div><p>'+esc(message)+'</p>'+
    (action?button('Spróbuj ponownie',action):'')+'</div></div>';
}
function aiPanel() {
  const empty=ai.error===noAiSuggestions;
  const withAi=ai.suggestions.some(finding=>finding.origin==='ai');
  return (ai.busy?statusPanel('loading','Przygotowuję dodatkowe wskazówki. Możesz dalej czytać swój raport.'):
      ai.error&&!empty?statusPanel('error',ai.error,'open-ai'):
        button(aiEnabled?'Poproś AI o dodatkowe wskazówki':'Pokaż dodatkowe praktyki','open-ai'))+
    (empty?statusPanel('empty',ai.error):'')+
    (ai.suggestions.length?'<h4 class="ai-result-title">'+(withAi?'Dodatkowe propozycje AI':'Dodatkowe praktyki')+'</h4>'+
      (withAi?'<p class="small">Propozycja AI. Sprawdź przed wdrożeniem.</p>':'')+
      '<ul>'+ai.suggestions.map(aiSuggestion).join('')+'</ul>':'');
}
function aiSuggestion(finding) {
  const basedOn=(finding.basedOn||[]).map(key=>BASED_ON_LABELS[key]).filter(Boolean);
  return '<li><strong>'+esc(finding.recommendationTitle)+'</strong>'+
    (finding.proposedStep?' — '+esc(finding.proposedStep):'')+
    (finding.origin==='ai'?'<p class="small">'+esc(finding.businessReason)+'</p>'+
      '<p class="small">Na podstawie: '+esc(basedOn.join(', '))+'</p>':
      finding.origin==='catalog'?'<p class="small">Z katalogu praktyk FlowStudio</p>':'')+
    (finding.successMetric?'<p class="small">Jak sprawdzić efekt: '+esc(finding.successMetric)+'</p>':'')+
    (finding.source?'<p class="small">Źródło: '+esc(finding.source)+'</p>':'')+
    (finding.legal?'<p class="small">'+esc(LEGAL_NOTE)+'</p>':'')+'</li>';
}
function syncAiPanel() {
  const slot=document.getElementById('ai-panel-slot');
  if(slot)slot.innerHTML=aiPanel();
}
function starterMaterials(kit) {
  const examples=kit.exampleRows.map((row,index)=>'<strong class="small">Wiersz '+(index+1)+' · przykład fikcyjny</strong>'+
    '<dl class="starter-example">'+row.map((cell,column)=>'<dt>'+esc(kit.columns[column])+'</dt><dd>'+esc(cell)+'</dd>').join('')+'</dl>').join('');
  return '<div class="starter-results"><h3 id="starter-result" tabindex="-1">Twój pakiet startowy</h3>'+
    '<article class="starter-material"><h4>Tabela do skopiowania</h4><strong>'+esc(kit.tableTitle)+'</strong>'+
    '<ul class="starter-columns" aria-label="Kolumny tabeli">'+kit.columns.map(column=>'<li>'+esc(column)+'</li>').join('')+'</ul>'+
    examples+button('Pobierz CSV','starter-csv')+'</article>'+
    '<article class="starter-material"><h4>Wzór wiadomości</h4><p id="starter-message" class="starter-message">'+esc(kit.messageTemplate)+'</p>'+
    button('Kopiuj','starter-copy')+errorLine('starter-copy-status')+'</article>'+
    '<article class="starter-material"><h4>Plan na 5 dni</h4><ol>'+kit.weekPlan.map(day=>'<li>'+esc(day.task)+'</li>').join('')+'</ol>'+
    '<p class="small">Wpisy całodniowe od kolejnego dnia roboczego, od poniedziałku do piątku.</p>'+
    button('Pobierz do kalendarza (.ics)','starter-calendar')+'</article></div>';
}
function syncStarterPanel() {
  const slot=document.getElementById('starter-panel-slot');
  if(!slot || !aiEnabled)return;
  const index=priorityIndex(currentReport());
  slot.innerHTML=(starter?.busy?statusPanel('loading','AI przygotowuje pakiet startowy. Możesz dalej czytać swój raport.'):
      starter?.error?statusPanel('error',starter.error,'open-starter'):
        button('Przygotuj pakiet dla punktu '+(index+1),'open-starter'))+
    (starter?.kit?starterMaterials(starter.kit):'');
}
async function checkAiAvailability() {
  try{
    const response=await fetch('/api/status',{cache:'no-store',signal:AbortSignal.timeout(6000)});
    if(!response.ok)return;
    const status=await response.json();
    aiEnabled=status?.enabled===true;
    syncAiPanel();
    syncStarterPanel();
  }catch{}
}
function dependencePanel(answer,team) {
  const {level,label,marker,text,context}=ownerDependence(answer,team);
  return '<section class="card dependence"><div class="dependence-head"><h2>Zależność firmy od właściciela</h2>'+
    '<strong class="dependence-score '+level+'">'+label+'</strong></div>'+
    '<div class="dependence-zones '+level+'" aria-hidden="true"><span class="dependence-zone"></span><span class="dependence-zone"></span><span class="dependence-zone"></span>'+
    (marker===null?'':'<span class="dependence-marker" style="--marker:'+marker+'%"></span>')+'</div>'+
    '<div class="dependence-scale" aria-hidden="true"><span>Niska</span><span>Średnia</span><span>Wysoka</span></div>'+
    '<details class="extra dependence-details"><summary>Co oznacza wynik?</summary><div><p class="quiet">'+esc(nb(text))+'</p>'+
    (context?'<p class="quiet">'+esc(nb(context))+'</p>':'')+'</div></details></section>';
}
function hoursBreakdown(result) {
  if(!result.rest.some(item=>Number.isFinite(item.hours)))return '';
  return '<div class="breakdown"><h3>Skąd ta liczba?</h3><p class="quiet">Suma obejmuje też obszary z listy „Pozostałe obszary”.</p><ul>'+
    timedItems(result).map(item=>'<li><span>'+esc(item.label)+'</span><strong>'+pointHoursText(item.hours)+' godz.</strong></li>').join('')+
    '<li><span>Łącznie rocznie</span><strong>'+pointHoursText(result.totalHours)+' godz.</strong></li></ul></div>';
}
function downloadStatus() {
  return pdfDownload?.busy?statusPanel('loading','Przygotowuję plik PDF.'):
    pdfDownload?.error?statusPanel('error',pdfDownload.error,'download-pdf'):'';
}
function priorityIndex(report) {
  return Math.max(0,report.top.findIndex(item=>item.id===state.priority));
}
function priorityPicker(report) {
  const selectedIndex=priorityIndex(report);
  return '<section class="priority-picker no-print"><h3>Który punkt zrobisz jako pierwszy?</h3>'+
    '<div class="first-step-picker" role="group" aria-label="Wybór pierwszego kroku">'+report.top.map((item,index)=>{
      const label='Punkt '+(index+1);
      return '<button class="btn priority-option" type="button" data-action="pick-priority" data-priority="'+esc(item.id)+'" aria-pressed="'+(index===selectedIndex)+'" aria-label="'+esc(label+': '+item.title)+'">'+
        label+'<span class="priority-option-title">: '+esc(item.title)+'</span></button>';
    }).join('')+'</div>'+
    '<div class="priority-actions"><div>'+button('Dodaj do kalendarza','calendar')+
    '<p class="quiet contact-promise">Wpis całodniowy za trzy dni.</p></div>'+
    '<div class="inline-cta no-print">'+button(advisorLabel(report),'advisor',true)+'</div></div></section>';
}
function advisorLabel(report) {
  const index=priorityIndex(report);
  return sent.advisorPoints.has(report.top[index]?.id)?'Prośba o punkt '+(index+1)+' wysłana':contactLabel(index);
}
function pickPriority(id) {
  const report=currentReport();
  const index=report.top.findIndex(item=>item.id===id);
  if(index<0)return;
  if(index!==priorityIndex(report))starter=null;
  state.priority=id;
  save();
  root.querySelectorAll('[data-priority]').forEach(option=>option.setAttribute('aria-pressed',String(option.dataset.priority===id)));
  root.querySelectorAll('[data-action="advisor"]').forEach(control=>{control.textContent=advisorLabel(report);});
  const bookingLink=root.querySelector('#kontakt .booking-link');
  if(bookingLink)bookingLink.href=advisorBookingUrl(index,report.top[index].title,state.example);
  syncStarterPanel();
}
function directContact() {
  const mailto=advisorMailto('Diagnoza FlowStudio');
  return '<p class="contact-promise direct-contact">Możesz też napisać bezpośrednio na <a href="'+esc(mailto)+'">'+esc(publicAdvisorContact.email)+'</a> albo przez '+
    '<a href="'+esc(publicAdvisorContact.linkedIn)+'">LinkedIn</a>.</p>';
}
function bookingLink(url, label, className) {
  if(!url)return '';
  return '<a class="'+className+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+
    '<span class="sr-only"> (otwiera się w nowej karcie)</span></a>';
}
function contactCard(report) {
  const index=priorityIndex(report);
  const bookingUrl=advisorBookingUrl(index,report.top[index].title,state.example);
  return '<section class="card help no-print" id="kontakt"><h2>Porozmawiajmy o pierwszym kroku</h2>'+
    '<div class="contact-intro"><div class="contact-profile"><div class="profile-photo"><span aria-hidden="true">KK</span>'+
    '<img src="assets/krystyna.jpg" width="76" height="76" alt="Krystyna Kułakowska" hidden></div><div>'+
    '<p class="profile-name">Krystyna Kułakowska</p>'+
    '<details class="extra profile-details"><summary>O autorce</summary><div>'+
    '<p class="quiet">Pomagam małym firmom uporządkować procesy i narzędzia. Od 4 lat analizuję i projektuję systemy, m.in. w energetyce i branży deweloperskiej.</p>'+
    '<ul class="certifications" aria-label="Certyfikaty"><li>AgileBA</li><li>IQBBA</li><li>ECBA</li></ul></div></details></div></div>'+
    '<div>'+button(advisorLabel(report),'advisor',true)+'<p class="contact-promise">'+contactPromise+'</p>'+directContact()+
    (bookingUrl?'<p class="contact-promise">'+bookingLink(bookingUrl,'albo od razu wybierz termin w kalendarzu','booking-link')+'</p>':'')+'</div></div>'+
    '<div class="actions">'+button('Wyślij raport na mój e-mail','self',false,'aria-expanded="'+showSelf+'" aria-controls="self-form-slot"')+'</div><div id="self-form-slot">'+(showSelf?selfForm():'')+'</div>'+'</section>';
}
function annualEstimate(result) {
  const method='<details class="extra"><summary>Jak liczymy?</summary><div>'+esc(calculationExplanation)+
    '<p class="small">'+esc(adminTimeSummary(result))+'</p></div></details>';
  const count=result.top.length;
  const summaryLink='<a class="btn priority-jump no-print" href="#report-priorities" data-action="scroll-priorities">'+
    (count===1?'Zobacz priorytet':'Zobacz '+count+' priorytety')+' ↓</a>';
  if(result.totalHours===null)return '<p class="annual-note">'+esc(noTimeEstimate)+'</p>'+summaryLink+method;
  const cost=moneyText(result.totalHours,result.rate);
  const hours=hoursText(result.totalHours,screenHourRange);
  return '<div class="annual"><span class="annual-label">'+esc(annualCostLabel)+'</span>'+
    '<div id="annual-cost"><strong id="annual-value" class="annual-value'+(isNeutralAnnualCost(result)?' annual-value-neutral':'')+'">'+esc(cost)+' <small>rocznie</small></strong></div>'+
    '<strong id="annual-hours" class="annual-hours">'+esc(hours)+' rocznie</strong>'+
    '<p class="annual-assumption">'+esc(rateAssumption)+'</p>'+summaryLink+
    (result.capped?'<p class="small">'+esc(cappedTimeNote)+'</p>':'')+
    (result.implausible?'<p class="small">'+esc(implausibleTimeNote)+'</p>':'')+
    (isLowTimeCost(result)?'<p id="annual-low-note" class="annual-low-note">'+esc(lowTimeCostNote)+'</p>':'')+method+'</div>'+
    hoursBreakdown(result);
}
function reportScreen(result) {
  const recovered=recoveryHalfHoursText(result);
  const conditions=result.items.flatMap(item=>item.conditions);
  const sharedConditions=[...new Set(conditions.filter((condition,i)=>conditions.indexOf(condition)!==i))];
  return '<header class="report-head">'+(state.example?'<span class="tag">Przykład fikcyjny</span>':'')+
    '<h1 tabindex="-1">Twoja diagnoza firmy</h1></header>'+
    '<section class="card"><h2 class="sr-only">Podsumowanie czasu i kosztu</h2><p class="report-context">'+esc(reportContext(result.answers))+'</p>'+
    annualEstimate(result)+
    '<div class="report-download">'+button(icon('download')+'Pobierz raport (PDF)','download-pdf',false,pdfDownload?.busy?'disabled':'')+
    '<div id="pdf-status">'+downloadStatus()+'</div><p id="pdf-success" class="pdf-success" aria-live="polite">'+(pdfDownload?.success?'Raport pobrany':'')+'</p></div></section>'+
    dependencePanel(result.answers.absence,result.answers.team)+
    '<section class="recommendations card"><div class="rec-intro"><h2 id="report-priorities" tabindex="-1">Zacznij od tego</h2><p class="quiet">To propozycje, nie wdrożenia.</p>'+
    (result.answers.history==='works'?'<p class="condition">'+esc(buildOnHistoryNote)+'</p>':'')+
    (sharedConditions.length?'<details class="extra shared-conditions"><summary>Warunki wdrożenia</summary><div>'+
      sharedConditions.map(condition=>'<p class="condition">'+esc(condition)+'</p>').join('')+'</div></details>':'')+'</div>'+
    '<div class="priority-flow">'+result.top.map((item,i)=>recommendation(item,i,sharedConditions,result.rate)).join('')+'</div>'+
    (recovered?'<p class="recovery-line">Jeśli skrócisz tę pracę o połowę, odzyskasz ok. '+esc(recovered)+'.</p>':'')+priorityPicker(result)+
    '<section class="ai-panel no-print" aria-labelledby="materials-title"><h3 id="materials-title">Dodatkowe materiały (AI)</h3>'+
    '<p>Dobierz dodatkowe materiały do odpowiedzi z ankiety.</p>'+
    '<div class="materials-actions"><div id="ai-panel-slot"></div><div id="starter-panel-slot"></div></div></section>'+
    (result.rest.length?'<details class="extra"><summary>Pozostałe obszary ('+result.rest.length+')</summary><div>'+result.rest.map((item,i)=>recommendation(item,i+result.top.length,sharedConditions,result.rate)).join('')+'</div></details>':'')+'</section>'+
    '<div class="report-tools no-print">'+button(icon('arrow-left')+'Wróć do odpowiedzi','edit')+'<p class="small">'+esc(localHint())+'</p></div>'+
    contactCard(result);
}
function mailUnavailable(action) {
  return mailStatus==='error' || mailStatus?.[action]===false;
}
function availability(action) {
  if(mailChecking)return '<p class="notice" tabindex="-1">Sprawdzam, czy wysyłka e-mail działa…</p>';
  if(!mailUnavailable(action))return mailChecked?'<p class="status" tabindex="-1">Wysyłka e-mail działa. Możesz wysłać formularz.</p>':'';
  const again=mailChecked?' Nadal nie działa – spróbuj ponownie za kilka minut.':'';
  const retry=button('Sprawdź ponownie','check-mail');
  return action==='advisor'?'<div class="notice">Wysyłka e-mail jest chwilowo niedostępna.'+again+directContact()+retry+'</div>':
    '<p class="notice">Wysyłka e-mail jest chwilowo niedostępna.'+again+' Możesz pobrać raport jako PDF.</p>'+retry;
}
function privacyNotice(action) {
  const controller='Administratorem danych jest Krystyna Kułakowska, kontakt: '+publicAdvisorContact.email+'. ';
  const rights='Możesz w każdej chwili wycofać zgodę, zażądać dostępu do danych, ich poprawienia lub usunięcia, pisząc na powyższy adres. Przysługuje Ci skarga do Prezesa UODO.';
  const aiRecipient=' Jeśli korzystasz z opcji AI, odbiorcą danych przekazanych do analizy jest również OpenAI.';
  const retention='Dane przechowuję tylko tak długo, jak potrzeba, by odpowiedzieć na Twoją prośbę, nie dłużej niż 12 miesięcy; usuwam je wcześniej na Twoje żądanie lub po wycofaniu zgody.';
  const details=action==='advisor'
    ? 'Dane (imię, e-mail, opcjonalnie firma i telefon, odpowiedzi z ankiety) przetwarzam wyłącznie, by odpowiedzieć na Twoją prośbę o rozmowę, na podstawie Twojej zgody (art. 6 ust. 1 lit. a RODO). Odbiorcami są dostawcy hostingu (Vercel) i poczty e-mail (Resend).'+aiRecipient+' '+retention+' '+rights
    : 'Adres e-mail i odpowiedzi z ankiety wykorzystuję tylko do wysłania Ci raportu, za Twoją zgodą (art. 6 ust. 1 lit. a RODO). Odbiorcy to Vercel i Resend.'+aiRecipient+' '+retention+' Na podany adres możesz wycofać zgodę oraz poprosić o dostęp do danych, ich poprawienie lub usunięcie. Możesz złożyć skargę do Prezesa UODO.';
  const bookingNotice=action==='advisor'&&advisorBookingUrl()
    ? ' Rezerwacja terminu odbywa się w zewnętrznej usłudze Cal.com, która przetwarza dane podane przy rezerwacji zgodnie ze swoją <a href="https://cal.com/privacy" target="_blank" rel="noopener noreferrer">polityką prywatności</a>.'
    : '';
  return '<details class="extra small"><summary>Jak przetwarzam Twoje dane</summary><div>'+esc(controller+details+' Vercel Web Analytics zbiera anonimowe statystyki odwiedzin, bez ciasteczek i bez treści odpowiedzi.')+bookingNotice+' <a href="./prywatnosc.html" target="_blank" rel="noopener noreferrer">Prywatność<span class="sr-only"> (otwiera się w nowej karcie)</span></a></div></details>';
}
function selfForm() {
  return '<form id="self-form" style="margin-top:18px"><h3>Wyślij raport na własny adres</h3>'+
    (sent.self?'<p class="status" role="status" id="self-sent" tabindex="-1">Raport został wysłany na podany adres.</p>':
    field('self-email','Twój e-mail','email','autocomplete="email" spellcheck="false" required maxlength="254"')+
    '<details class="extra"><summary>Sprawdź wysyłane dane</summary><div class="preview" data-preview="self"></div></details>'+
    '<label class="consent"><input name="mail-consent" type="checkbox" required> Zgadzam się na wysłanie raportu z moimi odpowiedziami w PDF-ie na podany adres.</label>'+
    privacyNotice('self')+
    '<div data-mail-availability aria-live="polite">'+availability('self')+'</div><button type="submit" class="btn primary" '+(mailUnavailable('self')?'disabled':'')+'>Wyślij mój raport</button>'+errorLine('self-status'))+'</form>';
}
function optionalPreferenceField(key) {
  const {label,options}=QUESTIONS[key];
  const choices=options.filter(option=>option.id!=='self');
  const selected=choices.some(option=>option.id===state.preference[key])?state.preference[key]:unspecifiedPreference;
  return '<div class="field"><label for="'+key+'">'+esc(label)+' (opcjonalnie)</label><select id="'+key+'" name="'+key+'">'+
    [{id:unspecifiedPreference,label:answerLabel(key,unspecifiedPreference)},...choices].map(option=>
      '<option value="'+esc(option.id)+'"'+(option.id===selected?' selected':'')+'>'+esc(option.label)+'</option>'
    ).join('')+'</select></div>';
}
function advisorForm() {
  const report=currentReport(), index=priorityIndex(report), point=report.top[index];
  if(sent.advisorPoints.has(point.id)) return '<section class="card narrow"><h1 tabindex="-1">Diagnoza została wysłana</h1><p>Wysłano punkt '+(index+1)+': '+esc(point.title)+'</p><p class="lead">'+contactPromise+'</p><div class="actions">'+
    bookingLink(advisorBookingUrl(index,point.title,state.example),'Umów termin rozmowy','btn primary')+button('Wróć do raportu','return-report')+'</div></section>';
  return '<section class="card narrow"><h1 tabindex="-1">'+contactLabel(priorityIndex(currentReport()))+'</h1>'+
    '<p>Po wysłaniu formularza otrzymam Twoje dane kontaktowe, odpowiedzi i raport. '+contactPromise+'</p>'+
    '<form id="advisor-form"><div class="contact-grid">'+
    field('name','Imię','text','autocomplete="given-name" required maxlength="90"')+
    field('email','E-mail','email','autocomplete="email" spellcheck="false" required maxlength="254"')+
    field('company','Firma (opcjonalnie)','text','autocomplete="organization" maxlength="120"')+
    field('phone','Telefon (opcjonalnie)','tel','autocomplete="tel" maxlength="30"')+
    optionalPreferenceField('expectations')+optionalPreferenceField('timing')+'</div>'+
    '<details class="extra"><summary>Sprawdź wysyłane dane</summary><div class="preview" data-preview="advisor"></div></details>'+
    '<label class="consent"><input name="mail-consent" type="checkbox" required> Zgadzam się na przekazanie diagnozy, odpowiedzi i podanych danych kontaktowych Krystynie Kułakowskiej.</label>'+
    privacyNotice('advisor')+
    '<div data-mail-availability aria-live="polite">'+availability('advisor')+'</div><div class="actions">'+button(icon('arrow-left')+'Wstecz','contact-back')+
    '<button type="submit" class="btn primary" '+(mailUnavailable('advisor')?'disabled':'')+'>Wyślij diagnozę</button></div>'+errorLine('advisor-status')+'</form></section>';
}
function payloadFor(form,action,result=currentReport()) {
  const data={ action, answers:result.answers, example:state.example };
  if(action==='advisor'){
    data.priority=result.top[priorityIndex(result)].id;
    data.contact=Object.fromEntries(['name','email','company','phone'].map(key=>[key,readValue(form,key)]));
    data.contact.company ||= 'Nie podano';
    data.preference=Object.fromEntries(['expectations','timing'].map(key=>[key,readValue(form,key)||unspecifiedPreference]));
  }else data.email=readValue(form,'self-email');
  return data;
}
function updatePreview(form,action) {
  const target=form.querySelector('[data-preview]');
  if(!target)return;
  const result=currentReport(), data=payloadFor(form,action,result);
  const selectedIndex=priorityIndex(result);
  const lines=action==='advisor'?[['Imię',data.contact.name],['E-mail',data.contact.email],['Firma',data.contact.company],
    ['Telefon',data.contact.phone],[QUESTIONS.expectations.label,answerLabel('expectations',data.preference.expectations)],[QUESTIONS.timing.label,answerLabel('timing',data.preference.timing)],
    ['Punkt do rozmowy','Punkt '+(selectedIndex+1)+': '+result.top[selectedIndex].title]]:[['Adres odbiorcy',data.email]];
  const rows=[...lines,...answerRows(data.answers),...(data.answers.note?[['Dodatkowa uwaga',data.answers.note]]:[]),
    ['Przykład fikcyjny',data.example?'Tak':'Nie']];
  const cost=moneyText(result.totalHours,result.rate);
  const estimate=result.totalHours===null?noTimeEstimate:hoursText(result.totalHours)+' rocznie'+(cost?' · '+cost:'');
  target.innerHTML='<h4>Odpowiedzi i dane wysyłane</h4><dl>'+rows.map(([key,value])=>'<dt>'+esc(key)+'</dt><dd>'+esc(value||'Pole puste')+'</dd>').join('')+
    '</dl><h4>Raport w załączniku</h4><p>'+esc(estimate)+'</p>'+
    (cost?'<p>'+esc(rateAssumption)+'</p>':'')+
    (isLowTimeCost(result)?'<p>'+esc(lowTimeCostNote)+'</p>':'')+
    '<ol>'+result.top.map(item=>'<li><strong>'+esc(item.title)+'</strong><p>'+esc(item.first)+'</p>'+(item.tip?'<p>Wskazówka: '+esc(item.tip)+'</p>':'')+'<p>'+esc(item.time)+'</p><p>'+esc(item.measure)+'</p><p>'+esc(item.reason)+'</p>'+
    (item.condition?'<p>'+esc(item.condition)+'</p>':'')+'<p>Dziś — '+esc(item.today.join(' → '))+'</p><p>Po zmianie — '+esc(item.after.join(' → '))+'</p></li>').join('')+'</ol>';
}
function syncFormAvailability() {
  for(const action of ['advisor','self']){
    const form=document.getElementById(action+'-form');
    const submit=form?.querySelector('[type="submit"]');
    if(!submit)continue;
    form.querySelector('[data-mail-availability]').innerHTML=availability(action);
    submit.disabled=Boolean(form.dataset.busy)||mailUnavailable(action);
  }
}
function checkMail(force=false) {
  if(mailStatusRequest)return mailStatusRequest;
  if(!force && mailStatus && mailStatus!=='error')return Promise.resolve();
  mailStatusRequest=fetch('/api/send-report',{cache:'no-store',signal:AbortSignal.timeout(6000)})
    .then(async response=>{if(!response.ok)throw new Error();const status=await response.json();
      if(typeof status?.advisor!=='boolean'||typeof status.self!=='boolean')throw new Error();
      mailStatus=status;})
    .catch(()=>{mailStatus='error';})
    .finally(()=>{mailStatusRequest=null;syncFormAvailability();});
  return mailStatusRequest;
}
function recheckMail(form) {
  mailChecking=true;mailChecked=false;
  syncFormAvailability();
  form?.querySelector('[data-mail-availability] [tabindex="-1"]')?.focus();
  checkMail(true).finally(()=>{
    mailChecking=false;mailChecked=true;
    syncFormAvailability();
    if(!form?.isConnected)return;
    const action=form.id==='advisor-form'?'advisor':'self';
    if(mailUnavailable(action))form.querySelector('[data-action="check-mail"]')?.focus();
    else form.querySelector('[data-mail-availability] [tabindex="-1"]')?.focus();
  });
}
const preparationStages = ['Sprawdzam komplet odpowiedzi','Obliczam podsumowanie czasu i kosztu','Przygotowuję raport i kolejność działań'];
function preparationScreen() {
  return '<section class="card narrow report-preparation"><h1 tabindex="-1">Przygotowuję diagnozę</h1>'+
    '<ol>'+preparationStages.map((stage,index)=>'<li'+(index===0?' aria-current="step"':'')+'><span class="prep-indicator" aria-hidden="true">'+(index+1)+'</span>'+stage+'</li>').join('')+'</ol>'+
    '<p class="sr-only" role="status">'+preparationStages[0]+'</p></section>';
}
function setPreparationStage(active) {
  root.querySelectorAll('.report-preparation li').forEach((item,index)=>{
    if(index===active)item.setAttribute('aria-current','step');
    else item.removeAttribute('aria-current');
    item.querySelector('.prep-indicator').textContent=index<active?'✓':index+1;
  });
  root.querySelector('.report-preparation [role="status"]').textContent=preparationStages[active];
}
async function prepareReport() {
  const draft=state;
  state.stage='preparing';
  render(true);
  const stillPreparing=()=>state===draft&&state.stage==='preparing';
  const pause=()=>new Promise(resolve=>setTimeout(resolve,740));
  if(!answeredAll(state.answers)){go('survey');return;}
  save();
  await pause();
  if(!stillPreparing())return;
  setPreparationStage(1);
  const report=currentReport();
  await pause();
  if(!stillPreparing())return;
  setPreparationStage(2);
  const html=reportScreen(report);
  await pause();
  if(stillPreparing())go('report',{report,html,animate:true});
}
const sameEntry=(a,b)=>Boolean(a&&b)&&a.stage===b.stage&&Boolean(a.example)===Boolean(b.example)&&(a.stage!=='survey'||a.step===b.step);
const historyEntry=()=>({flowstudio:1,stage:state.stage,step:state.step,example:state.example,generation:historyGeneration});
function historyUrl(entry) {
  const query=entry.stage==='survey'?'?krok='+(entry.step+1):
    entry.stage==='report'?(entry.example?'?przyklad':'?raport'):entry.stage==='contact'?(entry.example?'?przyklad&kontakt':'?kontakt'):'';
  return location.pathname+query;
}
function syncHistory() {
  if(state.stage==='preparing')return;
  const entry=historyEntry(), current=history.state;
  if(current?.flowstudio&&sameEntry(current,entry))return;
  const depth=current?.flowstudio?current.depth+1:0;
  try{
    history.pushState({...entry,depth},'',historyUrl(entry));
    trackPage();
    historyStack[depth]=entry;historyStack.length=depth+1;
  }catch{}
}
function maxStep(answers) {
  const path=questionSequence(answers);
  const first=path.findIndex(step=>!hasAnswer(answers,step));
  return first===-1?path.length-1:first;
}
function restoreEntry(entry) {
  confirmation=null;
  const obsolete=(entry.generation??0)!==historyGeneration;
  if(obsolete)entry={stage:'start',example:false};
  if(dialog.open)dialog.close();
  if(starterDialog.open)starterDialog.close();
  if(Boolean(entry.example)!==Boolean(state.example)){
    if(entry.example)state={...fresh(),answers:makeExample(),example:true};
    else state=saved?structuredClone(saved):fresh();
    resetTransient();
  }else if(state.stage!=='start')save();
  const complete=answeredAll(state.answers);
  if(entry.stage==='start')state.stage='start';
  else if(entry.stage==='survey'||!complete){
    state.stage='survey';
    state.step=Math.min(Math.max(0,entry.stage==='survey'?entry.step:Infinity),maxStep(state.answers));
  }else state.stage=entry.stage==='contact'?'contact':'report';
  const actual=historyEntry();
  if(obsolete||!sameEntry(actual,entry)){
    try{history.replaceState({...actual,depth:obsolete?0:history.state?.depth??0},'',historyUrl(actual));}catch{}
  }
  save();
  restoringHistory=true;
  try{render(true);}finally{restoringHistory=false;}
}
function goBackTo(target,apply) {
  const current=history.state;
  const previous=current?.flowstudio?historyStack[current.depth-1]:null;
  if(previous&&sameEntry(previous,{flowstudio:1,example:state.example,...target})){history.back();return;}
  apply();
}
function render(focus=false,{report,html,animate=false}={}) {
  clearTimeout(surveyAdvanceTimer);
  cleanupLanding?.();
  cleanupLanding=undefined;
  if(state.stage!=='start')deletionNotice='';
  if(state.stage==='start'){
    root.innerHTML=start();
    cleanupLanding=mountLanding();
  }
  else if(state.stage==='survey')root.innerHTML=survey();
  else if(state.stage==='preparing')root.innerHTML=preparationScreen();
  else if(state.stage==='report'){
    report??=currentReport();
    root.innerHTML=html??reportScreen(report);
    syncAiPanel();
    syncStarterPanel();
    if(animate&&!reducedMotion.matches)root.querySelector('#annual-cost')?.classList.add('metric-revealed');
    if(showSelf)checkMail();
  }
  else if(state.stage==='contact'){root.innerHTML=advisorForm();checkMail();}
  for(const action of ['advisor','self']){
    const form=document.getElementById(action+'-form');
    if(form)updatePreview(form,action);
  }
  const returning=renderedStage==='contact'&&state.stage==='report';
  renderedStage=state.stage;
  if(focus){
    if(!restoringHistory)syncHistory();
    const trigger=returning?root.querySelectorAll('[data-action="advisor"]')[advisorTrigger]:null;
    if(trigger){
      trigger.focus({preventScroll:true});
      trigger.scrollIntoView({block:'center'});
      return;
    }
    window.scrollTo(0,0);
    root.querySelector('h1')?.focus({preventScroll:true});
  }
}
function go(stage,options) {
  confirmation=null;mailChecked=false;
  state.stage=stage;save();render(true,options);
}
function resetResults() {
  sent={advisorPoints:new Set(),self:false};emailRequest={advisor:null,self:null};
  ai={busy:false,suggestions:[],error:''};starter=null;pdfDownload=null;
}
function resetTransient() {
  showSelf=false;
  resetResults();
}
function discardLocalDiagnosis() {
  saved=null;
  state=fresh();
  confirmation=null;
  contactDraft={};
  resetTransient();
  for(const modal of [dialog,starterDialog]){
    if(modal.open)modal.close();
    modal.replaceChildren();
  }
  // Po usunięciu starsze wpisy Wstecz/Dalej nie mogą otwierać diagnozy.
  historyGeneration++;
  const entry=historyEntry();
  historyStack=[entry];
  try{history.replaceState({...entry,depth:0},'',historyUrl(entry));}catch{}
}
function deleteLocalDiagnosis() {
  let removed=false;
  try{
    localStorage.removeItem('__va_attribution');
    localStorage.removeItem(storageKey);
    removed=true;
  }catch{}
  confirmation=null;
  if(removed)discardLocalDiagnosis();
  deletionNotice=removed
    ? 'Dane z tej przeglądarki zostały usunięte.'
    : 'Nie udało się usunąć zapisu z tej przeglądarki.';
  render();
  document.getElementById('deletion-notice')?.focus();
}
function scrollToPriorities() {
  const heading=document.getElementById('report-priorities');
  const focusHeading=()=>heading.focus({preventScroll:true});
  if(reducedMotion.matches){
    heading.scrollIntoView({behavior:'instant'});
    focusHeading();
    return;
  }
  const finish=()=>{
    clearTimeout(fallback);
    document.removeEventListener('scrollend',finish);
    focusHeading();
  };
  const fallback=setTimeout(finish,1000);
  document.addEventListener('scrollend',finish,{once:true});
  heading.scrollIntoView({behavior:'smooth'});
}
function syncDownloadStatus() {
  const status=document.getElementById('pdf-status');
  if(!status)return;
  status.innerHTML=downloadStatus();
  document.getElementById('pdf-success').textContent=pdfDownload?.success?'Raport pobrany':'';
  root.querySelector('.report-download > button').disabled=Boolean(pdfDownload?.busy);
}
async function requestPdf() {
  if(pdfDownload?.busy)return;
  const report=currentReport();
  const flight={busy:true,error:'',success:false};
  pdfDownload=flight;
  syncDownloadStatus();
  try {
    await downloadReport(report,state.example,priorityIndex(report));
    flight.success=true;
    track('pdf_pobrany');
    setTimeout(()=>{
      if(pdfDownload!==flight)return;
      pdfDownload=null;
      syncDownloadStatus();
    },4000);
  } catch {
    flight.error='Nie udało się przygotować PDF-u. Raport jest nadal dostępny na ekranie.';
  } finally {
    flight.busy=false;
    if(pdfDownload===flight)syncDownloadStatus();
  }
}
function aiDataPreview(input, extraRows=[]) {
  const rows=[...extraRows,['Rodzaj pracy',input.process],['Czynności',input.steps.map(step=>step.name).join(', ')],
    ['Gdzie są informacje',input.tools.join(', ')],['Zgłoszone problemy',input.problems],['Informacje o firmie',input.context]];
  return '<div class="preview"><h3>Jakie dane wyślemy?</h3><dl>'+rows.map(([label,value])=>'<dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>'+
    '<h4>Propozycje raportu (już widoczne)</h4><ul>'+input.existingPriorities.map(title=>'<li>'+esc(title)+'</li>').join('')+'</ul></div>';
}
function openAi() {
  const input=aiInput(currentReport());
  dialog.innerHTML='<form id="ai-form"><h2 id="ai-title">'+
    (aiEnabled?'Pozwól AI przygotować dodatkowe wskazówki':'Dobierz dodatkowe praktyki z katalogu')+'</h2>'+
    '<p>Po Twojej zgodzie serwer dobierze praktyki do poniższych odpowiedzi. Gdy analiza AI jest dostępna, serwer przekaże do OpenAI poniższe odpowiedzi i tytuły propozycji z raportu. Raport i jego obliczenia są gotowe.</p>'+
    aiDataPreview(input)+
    '<label class="consent"><input name="ai-consent" type="checkbox" required> Zgadzam się na wysłanie pokazanych danych w celu dobrania praktyk, także z użyciem AI, jeśli jest dostępne.</label>'+
    '<div class="actions"><button type="button" class="btn" data-action="close-ai">Anuluj</button><button type="submit" class="btn primary">'+
    (aiEnabled?'Wyślij do analizy AI':'Pokaż praktyki')+'</button></div></form>';
  dialog.showModal();
}
function openStarterKit() {
  if(!aiEnabled || starter?.busy)return;
  const report=currentReport();
  const index=priorityIndex(report);
  const input={...aiInput(report),priorityTitle:report.top[index].title,industry:answerLabel('industry',report.answers.industry)};
  starterDialog.innerHTML='<form><h2 id="starter-consent-title">Pakiet startowy dla punktu '+(index+1)+'</h2>'+
    '<p>Po Twojej zgodzie nasz serwer przekaże do OpenAI dane pokazane poniżej. Dane kontaktowe i dodatkowa notatka pozostają w przeglądarce.</p>'+
    aiDataPreview(input,[['Wybrany priorytet',input.priorityTitle],['Branża',input.industry]])+
    '<label class="consent"><input name="starter-consent" type="checkbox" required> Zgadzam się na wysłanie pokazanych danych do OpenAI, by przygotować pakiet.</label>'+
    '<div class="actions"><button type="button" class="btn" data-action="close-starter">Anuluj</button><button type="submit" class="btn primary">Przygotuj pakiet</button></div></form>';
  starterDialog.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();
    if(event.currentTarget.elements.namedItem('starter-consent').checked)requestStarterKit(input);
  });
  starterDialog.querySelector('[data-action="close-starter"]').addEventListener('click',()=>starterDialog.close());
  starterDialog.showModal();
}
async function requestStarterKit(input) {
  const flight={busy:true,priorityTitle:input.priorityTitle};
  starter=flight;
  starterDialog.close();
  syncStarterPanel();
  const error='Nie udało się przygotować pakietu startowego. Twój raport jest dostępny.';
  try {
    const response=await fetch('/api/starter-kit',{
      method:'POST',headers:{'Content-Type':'application/json','X-FlowStudio-Request':'1'},
      body:JSON.stringify({consent:true,input}),signal:AbortSignal.timeout(42000)
    });
    if(response.status===429)flight.error='Osiągnięto limit prób. Spróbuj ponownie później. Twój raport jest dostępny.';
    else if(response.ok)flight.kit=(await response.json()).kit;
  }catch{}
  flight.busy=false;
  if(flight.kit)track('pakiet_startowy');
  if(!flight.kit && !flight.error)flight.error=error;
  if(starter!==flight || state.stage!=='report')return;
  syncStarterPanel();
  if(flight.kit)document.getElementById('starter-result')?.focus();
  else document.querySelector('#starter-panel-slot [data-action="open-starter"]')?.focus();
}
function starterCsv(kit) {
  const rows=[kit.columns,...kit.exampleRows.map(([first,...cells])=>['Przykład: '+first,...cells])];
  const quote=value=>{
    const safe=/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(value)?"'"+value:value;
    return '"'+safe.replaceAll('"','""')+'"';
  };
  const csv='\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\r\n')+'\r\n';
  const title=kit.tableTitle.normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
  downloadBlob(new Blob([csv],{type:'text/csv;charset=utf-8'}),'FlowStudio-'+(title||'tabela')+'.csv');
}
async function copyStarterMessage(message) {
  const status=document.getElementById('starter-copy-status');
  try {
    await navigator.clipboard.writeText(message);
    status.textContent='Wzór wiadomości skopiowany.';
  }catch {
    const paragraph=document.getElementById('starter-message');
    if(!paragraph || !status.isConnected)return;
    const selection=window.getSelection();
    const range=document.createRange();
    range.selectNodeContents(paragraph);
    selection.removeAllRanges();selection.addRange(range);
    status.textContent='Tekst został zaznaczony. Użyj polecenia Kopiuj w przeglądarce.';
  }
}
async function requestAi(form) {
  if(!form.elements.namedItem('ai-consent').checked || ai.busy)return;
  const flight={busy:true,suggestions:[],error:''};
  ai=flight;
  const report=currentReport();
  const input={...aiInput(report),profile:practiceProfile(report.answers)};
  dialog.close();
  syncAiPanel();
  try {
    const response=await fetch('/api/analyze',{
      method:'POST', headers:{'Content-Type':'application/json','X-FlowStudio-Request':'1'},
      body:JSON.stringify({consent:true,input}),signal:AbortSignal.timeout(42000)
    });
    if(!response.ok)throw new Error();
    const result=await response.json();
    if(!Array.isArray(result.plan?.findings))throw new Error();
    const suggestions=result.plan.findings.filter(x=>['ai','catalog'].includes(x?.origin) &&
      typeof x.recommendationTitle==='string' && x.recommendationTitle.trim())
      .slice(0,3);
    track('ai_wskazowki');
    if(ai===flight)ai={busy:false,suggestions,error:suggestions.length?'':noAiSuggestions};
  }catch{
    if(ai===flight)ai={busy:false,suggestions:[],error:'Nie udało się przygotować dodatkowych wskazówek. Twój raport jest dostępny.'};
  }
  if(state.stage==='report')syncAiPanel();
}
function mailLimitMessage(retryAfter) {
  const nextMinute=new Date(Math.ceil((Date.now()+retryAfter*1000)/60000)*60000);
  if(!Number.isFinite(retryAfter)||retryAfter<0||!Number.isFinite(nextMinute.getTime()))return 'Za dużo prób wysyłki. Spróbuj ponownie później.';
  const time=new Intl.DateTimeFormat('pl-PL',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(nextMinute);
  return 'Za dużo prób wysyłki. Spróbuj ponownie po godz. '+time+'.';
}
async function sendMail(form,action) {
  if(!form.elements.namedItem('mail-consent').checked || form.dataset.busy || mailUnavailable(action))return;
  const result=currentReport();
  const status=document.getElementById(action+'-status');
  const data=payloadFor(form,action,result), snapshot=JSON.stringify(data);
  const request=emailRequest[action];
  if(!request || request.snapshot!==snapshot)emailRequest[action]={snapshot,id:crypto.randomUUID(),time:Date.now()};
  const button=form.querySelector('[type="submit"]');
  form.dataset.busy='1';button.disabled=true;
  const initial=button.textContent;
  const flight=emailRequest[action];
  const receipts=sent;
  button.textContent='Wysyłam…';
  status.innerHTML=statusPanel('loading','Wysyłamy wiadomość z Twoim raportem.');
  let rateLimited=false;
  try{
    const response=await fetch('/api/send-report',{
      method:'POST',headers:{'Content-Type':'application/json','X-FlowStudio-Request':'1'},
      body:JSON.stringify({...data,consent:true,requestId:flight.id,requestTime:flight.time}),signal:AbortSignal.timeout(20000)
    });
    const result=await response.json().catch(()=>({}));
    if(response.status===429){
      rateLimited=true;
      throw new Error(mailLimitMessage(result.retryAfter));
    }
    if(!response.ok || result.sent!==true){
      const message=response.status===503&&action==='advisor'?'Wysyłka e-mail jest chwilowo niedostępna.':result.error;
      throw new Error(message||'Nie udało się potwierdzić wysyłki.');
    }
    track(action==='advisor'?'rozmowa_wyslana':'raport_na_email');
    if(receipts===sent){
      if(action==='advisor'){
        receipts.advisorPoints.add(data.priority);
        if(form.isConnected)render(true);
      }else{
        sent.self=true;
        const slot=document.getElementById('self-form-slot');
        if(slot&&form.isConnected){slot.innerHTML=selfForm();const done=document.getElementById('self-sent');done?.focus({preventScroll:true});done?.scrollIntoView({block:'nearest'});}
      }
    }
  }catch(error){
    if(form.isConnected){
      const fallback=rateLimited||action==='advisor'?directContact():'';
      const message=error.name==='TimeoutError'?'Nie udało się potwierdzić wysyłki.':error.message;
      const lostFocus=document.activeElement===document.body||form.contains(document.activeElement);
      status.innerHTML=statusPanel('error',message,rateLimited?'':'retry-mail')+fallback;
      if(lostFocus){
        if(rateLimited){status.tabIndex=-1;status.focus({preventScroll:true});}
        else status.querySelector('[data-action="retry-mail"]')?.focus({preventScroll:true});
      }
      status.scrollIntoView({block:'nearest'});
    }
  }finally{delete form.dataset.busy;button.disabled=mailUnavailable(action);button.textContent=initial;}
}

root.addEventListener('load',event=>{
  if(event.target.matches('.profile-photo img'))event.target.hidden=false;
},true);
root.addEventListener('change',event=>{
  const input=event.target;
  if(input.name==='answer'){
    const step=questionSequence(state.answers)[state.step];
    const q=QUESTIONS[step.key];
    const value=q.multiple?[...root.querySelectorAll('input[name="answer"]:checked')].map(x=>x.value):input.value;
    if(step.problem)state.answers.scales[step.problem][step.key]=value;
    else state.answers[step.key]=value;
    const note=state.answers.note;
    state.answers=normalizeAnswers(state.answers);
    state.answers.note=note;
    resetResults();
    save();
    root.querySelector('.progress').outerHTML=surveyProgress(questionSequence(state.answers));
    if(q.max){
      const limit=value.length>=q.max;
      root.querySelectorAll('input[name="answer"]').forEach(x=>{x.disabled=limit&&!x.checked;});
    }
    const next=root.querySelector('[data-action="next"]');
    next.disabled=!hasAnswer(state.answers,step);
    if(!q.multiple){
      clearTimeout(surveyAdvanceTimer);
      surveyAdvanceTimer=setTimeout(()=>next.click(),600);
    }
  }else if(input.form?.id==='advisor-form'&&['expectations','timing'].includes(input.name)){
    state.preference=normalizePreference({...state.preference,[input.name]:input.value});
    input.form.elements.namedItem('mail-consent').checked=false;
    save();updatePreview(input.form,'advisor');
  }
});
root.addEventListener('input',event=>{
  const input=event.target;
  if(input.id==='note'){state.answers.note=input.value;save();}
  const action=input.form?.id==='advisor-form'?'advisor':input.form?.id==='self-form'?'self':null;
  if(action && input.name!=='mail-consent'){
    if(input.tagName==='INPUT')contactDraft[input.name]=input.value;
    input.form.elements.namedItem('mail-consent').checked=false;updatePreview(input.form,action);
  }
});
root.addEventListener('submit',event=>{
  const action=event.target.id==='advisor-form'?'advisor':event.target.id==='self-form'?'self':null;
  if(!action)return;
  event.preventDefault();sendMail(event.target,action);
});
dialog.addEventListener('submit',event=>{event.preventDefault();requestAi(event.target);});
dialog.addEventListener('click',event=>{if(event.target.closest('[data-action="close-ai"]'))dialog.close();});

document.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(!action || action==='close-ai')return;
  const modified=event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button>0;
  if(action==='skip'){event.preventDefault();root.focus();root.scrollIntoView();return;}
  if(action==='home'){
    if(modified)return;
    event.preventDefault();
  }
  if(action==='scroll-priorities'&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();scrollToPriorities();}
  if(action==='home'){save();confirmation=null;state={...state,stage:'start'};render(true);}
  if((action==='start'||action==='restart')&&saved){
    confirmation='restart';render();
    document.getElementById('confirm-restart-text')?.focus();
  }else if(action==='start'||action==='restart'||(action==='confirm-restart'&&confirmation==='restart')){
    state=fresh();resetTransient();contactDraft={};go('survey');
  }
  if(action==='cancel-restart'){
    confirmation=null;render();
    (root.querySelector('[data-action="restart"]')??root.querySelector('.cta [data-action="start"]'))?.focus();
  }
  if(action==='delete-diagnosis'&&hasStoredDiagnosis()){
    confirmation='delete';deletionNotice='';render();
    document.getElementById('confirm-delete-text')?.focus();
  }
  if(action==='cancel-delete'){
    confirmation=null;render();
    root.querySelector('[data-action="delete-diagnosis"]')?.focus();
  }
  if(action==='confirm-delete'&&confirmation==='delete')deleteLocalDiagnosis();
  if(action==='example'){confirmation=null;state={...fresh(),answers:makeExample(),example:true};resetTransient();prepareReport();}
  if(action==='resume' && saved){
    confirmation=null;
    const draft=structuredClone(saved);resetTransient();state=draft;
    if(state.stage==='report'&&!answeredAll(state.answers))state.stage='survey';
    save();render(true);
  }
  if(action==='back'){
    clearTimeout(surveyAdvanceTimer);
    if(state.step>0)goBackTo({stage:'survey',step:state.step-1},()=>{state.step--;go('survey');});
    else goBackTo({stage:'start'},()=>{save();state.stage='start';render(true);});
  }
  if(action==='next'){
    clearTimeout(surveyAdvanceTimer);
    const path=questionSequence(state.answers);
    if(!hasAnswer(state.answers,path[state.step]))return;
    if(state.step===path.length-1){state.answers=normalizeAnswers(state.answers);prepareReport();}
    else {state.step++;go('survey');}
  }
  if(action==='edit'){state.step=0;resetTransient();go('survey');}
  if(action==='pick-priority')pickPriority(event.target.closest('[data-priority]').dataset.priority);
  if(action==='calendar'){
    const report=currentReport();
    downloadCalendarEvent(report.top[priorityIndex(report)]);
  }
  if(action==='check-mail')recheckMail(event.target.closest('form'));
  if(action==='advisor'){
    advisorTrigger=[...root.querySelectorAll('[data-action="advisor"]')].indexOf(event.target.closest('[data-action]'));
    go('contact');
  }
  if(action==='contact-back'||action==='return-report')goBackTo({stage:'report'},()=>go('report'));
  if(action==='self'){showSelf=!showSelf;render();if(showSelf)document.getElementById('self-email')?.focus();}
  if(action==='download-pdf')requestPdf();
  if(action==='open-ai')openAi();
  if(action==='open-starter')openStarterKit();
  if(action==='starter-csv'&&starter?.kit)starterCsv(starter.kit);
  if(action==='starter-copy'&&starter?.kit)copyStarterMessage(starter.kit.messageTemplate);
  if(action==='starter-calendar'&&starter?.kit)downloadStarterCalendar(starter.kit.weekPlan,starter.priorityTitle);
  if(action==='retry-mail')event.target.closest('form')?.requestSubmit();
});
const fromContactLink=location.hash==='#kontakt';
const params=new URLSearchParams(location.search);
if(params.has('przyklad'))state={...fresh(),answers:makeExample(),example:true,stage:params.has('kontakt')?'contact':'report'};
else if(migratedSurvey&&saved?.stage==='survey'&&(params.has('krok')||params.has('raport')||params.has('kontakt')||fromContactLink))
  state=structuredClone(saved);
else if(saved&&(params.has('raport')||params.has('kontakt'))&&answeredAll(saved.answers))
  state={...structuredClone(saved),stage:params.has('kontakt')?'contact':'report'};
else if(saved&&params.has('krok')){
  const requested=Number.parseInt(params.get('krok'),10)-1;
  state={...structuredClone(saved),stage:'survey'};
  state.step=Math.min(Number.isInteger(requested)?Math.max(0,requested):saved.step,maxStep(state.answers));
}
else if(fromContactLink&&saved?.stage==='report'&&answeredAll(saved.answers))state=structuredClone(saved);
render();
try{
  history.scrollRestoration='manual';
  const entry=historyEntry();
  history.replaceState({...entry,depth:0},'',historyUrl(entry)+location.hash);
  historyStack=[entry];
}catch{}
trackPage();
addEventListener('popstate',event=>{
  if(event.state?.flowstudio){restoreEntry(event.state);trackPage();}
});
addEventListener('storage',event=>{
  if(event.key!==storageKey||event.newValue!==null||event.storageArea!==localStorage)return;
  discardLocalDiagnosis();
  render();
});
addEventListener('pageshow',event=>{
  if(!event.persisted||!saved||!storageAvailable||hasStoredDiagnosis())return;
  discardLocalDiagnosis();
  render();
});
addEventListener('beforeunload',event=>{
  const typed=['name','email','company','phone'].some(key=>contactDraft[key]?.trim());
  const report=state.stage==='contact'?currentReport():null;
  const pending=report&&!sent.advisorPoints.has(report.top[priorityIndex(report)]?.id);
  if(pending&&typed){event.preventDefault();event.returnValue='';}
});
checkAiAvailability();
if(fromContactLink)requestAnimationFrame(()=>document.getElementById('kontakt')?.scrollIntoView());
