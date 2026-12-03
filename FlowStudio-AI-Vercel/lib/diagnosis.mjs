const choice = (id, label) => ({ id, label });
const options = rows => rows.map(([id, label]) => choice(id, label));

export const PROBLEMS = {
  inquiries: {
    label: 'Zapytania i oferty giną', title: 'Zbieraj zapytania w jednym miejscu',
    first: 'Załóż jeden arkusz lub tablicę (np. Arkusz Google albo Trello) z kolumnami: data, klient, czego dotyczy, następny krok, termin, kto odpowiada. Przepisz do niego wszystkie otwarte zapytania i od dziś wpisuj każde nowe w dniu, w którym przyszło.',
    tip: 'Jeśli zapytania przychodzą mailem, załóż jeden folder lub etykietę „Do odpowiedzi” – to Twoja lista na start.',
    time: '60–90 min', measure: 'Cel na tydzień: zero zapytań bez odpowiedzi dłużej niż 2 dni robocze. Policz je w piątek.',
    reason: 'Jedna lista pokazuje, kto czeka na odpowiedź i co trzeba zrobić dalej. Zapytanie bez odpowiedzi to najczęściej utracony klient.',
    today: ['Odbierasz zapytania różnymi kanałami', 'Szukasz wcześniejszych wiadomości', 'Sprawdzasz, kto jeszcze czeka'],
    after: ['Zapisujesz zapytanie w jednym rejestrze', 'Odpowiadasz z listy spraw do obsłużenia']
  },
  copying: {
    label: 'Ręcznie przepisuję dane z miejsca na miejsce', title: 'Wpisuj te same dane tylko raz',
    first: 'Wybierz sprawę, którą obsługujesz najczęściej. Wypisz wszystkie miejsca, w które wpisujesz te same dane (np. mail, Excel, program do faktur). Ustal jedno główne miejsce – pozostałe tylko z niego korzystają.',
    tip: 'Zanim pomyślisz o automatyzacji, sprawdź, czy któregoś miejsca nie da się po prostu usunąć.',
    time: '60–90 min', measure: 'Policz, ile razy wpisujesz te same dane przy jednej sprawie. Cel: z kilku razy do jednego.',
    reason: 'Każde przepisanie to czas i ryzyko pomyłki w nazwisku, kwocie albo terminie.',
    today: ['Odbierasz dane', 'Zapisujesz je w pierwszym miejscu', 'Przepisujesz je do kolejnego'],
    after: ['Odbierasz dane', 'Zapisujesz je raz w głównym miejscu', 'Korzystasz z tego samego zapisu dalej']
  },
  roles: {
    label: 'Nie wiem, kto za co odpowiada', title: 'Przypisz każdej sprawie jedną osobę',
    first: 'Wypisz 5 rodzajów spraw, które najczęściej utykają. Przy każdej wpisz jedną osobę odpowiedzialną i jej zastępstwo. Udostępnij listę tam, gdzie zespół ją widzi (wspólny dysk, komunikator, tablica).',
    tip: 'Jedna sprawa – jedno imię. „Wszyscy” w praktyce znaczy „nikt”.',
    time: '30–45 min', measure: 'W piątek policz sytuacje, w których ktoś pytał „kto to robi?”. Cel: mniej niż w poprzednim tygodniu.',
    reason: 'Gdy każda sprawa ma jedną osobę, nic nie ginie między ludźmi i nikt nie czeka na decyzję.',
    today: ['Pojawia się sprawa', 'Zespół ustala, do kogo należy', 'Sprawa trafia do osoby, która ją przejmuje'],
    after: ['Pojawia się sprawa', 'Od razu przypisujesz jedną osobę', 'Ta osoba pilnuje kolejnego kroku']
  },
  invoices: {
    label: 'Faktury i rozliczenia zabierają za dużo czasu', title: 'Pilnuj płatności z jednej listy',
    first: 'Zbierz wszystkie nieopłacone faktury w jednym zestawieniu: klient, kwota, termin płatności, data przypomnienia. Wybierz stały dzień tygodnia (np. wtorek) na 15 minut sprawdzania zaległości.',
    tip: 'Większość programów do faktur ma raport nieopłaconych faktur i automatyczne przypomnienia – sprawdź, czy już je masz.',
    time: '45–75 min', measure: 'Policz faktury po terminie i ich łączną kwotę. Porównaj wynik za dwa tygodnie.',
    reason: 'Gdy terminy płatności widać w jednym miejscu, przypomnienie wysyłasz dzień po terminie, a nie po miesiącu.',
    today: ['Szukasz faktur', 'Sprawdzasz terminy w kilku miejscach', 'Ustalasz, komu wysłać przypomnienie'],
    after: ['Sprawdzasz terminy na jednej liście', 'Wysyłasz przypomnienia do spraw po terminie']
  },
  schedule: {
    label: 'Grafik i zlecenia się rozjeżdżają', title: 'Zbierz terminy i zlecenia na jednej liście',
    first: 'Przenieś zlecenia z najbliższego tygodnia do jednego wspólnego kalendarza lub tablicy, którą widzi cały zespół. Ustal zasadę: zmianę terminu wpisuje osoba, która ją przyjęła, i od razu informuje wykonawcę.',
    tip: 'Na start wystarczy wspólny kalendarz z osobnym kolorem dla każdej osoby – nie zaczynaj od nowego systemu.',
    time: '45–75 min', measure: 'Policz w tygodniu terminy zmienione bez informacji i zlecenia bez przypisanej osoby. Cel: zero.',
    reason: 'Jeden grafik dla wszystkich ogranicza podwójne rezerwacje i telefony „kto jedzie do klienta?”.',
    today: ['Przyjmujesz zlecenie', 'Sprawdzasz kilka kalendarzy lub wiadomości', 'Ustalasz termin i przekazujesz zmianę'],
    after: ['Zapisujesz zlecenie i termin w jednym widoku', 'Informujesz osobę wykonującą o zmianie']
  },
  visibility: {
    label: 'Nie widzę, jak idą wyniki firmy', title: 'Sprawdzaj trzy liczby co tydzień',
    first: 'Wybierz 3 liczby, na podstawie których podejmujesz decyzje (np. przychód tygodnia, liczba nowych zapytań, kwota nieopłaconych faktur). Zapisz ich dzisiejszą wartość w prostej tabeli.',
    tip: 'Uzupełniaj tabelę zawsze tego samego dnia, np. w poniedziałek rano. Trzy liczby co tydzień dają więcej niż trzydzieści raz na kwartał.',
    time: '45–60 min', measure: 'Po 4 tygodniach sprawdź, czy masz 4 pełne wiersze i czy któraś liczba skłoniła Cię do decyzji.',
    reason: 'Regularne porównanie pokazuje problem, zanim zamieni się w zaległości albo dziurę w budżecie.',
    today: ['Szukasz danych, gdy pojawi się pytanie', 'Łączysz informacje z kilku miejsc', 'Próbujesz porównać wynik'],
    after: ['Uzupełniasz te same trzy liczby', 'Sprawdzasz różnice w stałym dniu']
  },
  status: {
    label: 'Klienci dopytują o status swojej sprawy', title: 'Informuj klienta, kiedy ma dostać wiadomość',
    first: 'Wybierz rodzaj sprawy, o który klienci pytają najczęściej. Ustal 2–3 momenty, w których sam wysyłasz informację (np. przyjęcie, rozpoczęcie, zakończenie), i przygotuj do nich krótkie szablony wiadomości.',
    tip: 'Już przy przyjęciu sprawy powiedz klientowi, kiedy dostanie następną wiadomość – samo to zmniejsza liczbę telefonów.',
    time: '45–60 min', measure: 'Policz pytania o status w tygodniu przed zmianą i w tygodniu po niej.',
    reason: 'Klient, który wie, kiedy dostanie informację, rzadziej dzwoni i pisze.',
    today: ['Przyjmujesz sprawę', 'Klient dopytuje', 'Szukasz informacji i odpowiadasz'],
    after: ['Przy przyjęciu podajesz termin informacji', 'Wysyłasz wiadomość w ustalonym momencie']
  },
  owner: {
    label: 'Wszystko wiem tylko ja', title: 'Przekaż jedną powtarzalną decyzję',
    first: 'Wybierz jedną małą decyzję, którą podejmujesz kilka razy w tygodniu (np. wycena standardowego zlecenia, zgoda na drobny rabat). Zapisz 3 zasady, według których ją podejmujesz, i przejdź jeden przykład z osobą, która może Cię zastąpić.',
    tip: 'Zacznij od decyzji powtarzalnej i małej. Trudne przypadki nadal mogą trafiać do Ciebie.',
    time: '60–90 min', measure: 'Policz w tygodniu, ile takich decyzji zapadło bez Ciebie.',
    reason: 'Każda przekazana decyzja to mniej przerw w Twojej pracy i większa samodzielność zespołu podczas Twojej nieobecności.',
    today: ['Pojawia się pytanie', 'Zespół czeka na Ciebie', 'Podejmujesz każdą decyzję osobiście'],
    after: ['Pojawia się pytanie', 'Osoba zastępująca sprawdza zasady', 'Przekazuje Ci tylko przypadki spoza instrukcji']
  }
};

const independence = {
  id: 'independence', label: 'Ryzyko zatrzymania firmy podczas nieobecności', title: 'Uniezależnienie firmy od Ciebie',
  first: 'Wybierz sprawę, którą obsługujesz najczęściej. Wskaż osobę zastępującą, zapisz kolejność i przejdźcie razem jeden przypadek.',
  tip: 'Zacznij od sprawy, którą obsługujesz najczęściej – zwykle obsługa klienta albo płatności.',
  time: '60–90 min', measure: 'Sprawdź, czy druga osoba potrafi przeprowadzić tę sprawę samodzielnie.',
  reason: 'Twoja odpowiedź pokazuje, że nieobecność właściciela grozi zatrzymaniem pracy.',
  today: ['Sprawa trafia do Ciebie', 'Przy nieobecności zespół odkłada decyzję', 'Sprawa czeka na Twój powrót'],
  after: ['Sprawa trafia do Ciebie lub osoby zastępującej', 'Osoba zastępująca korzysta z krótkiej instrukcji', 'Zgłasza Ci tylko przypadki spoza zasad']
};
const soloContinuity = {
  title: 'Zapisz, jak prowadzisz kluczową sprawę',
  first: 'Wybierz sprawę, którą obsługujesz najczęściej. Spisz jej kroki, terminy i dostępy w jednym miejscu, tak by w razie nieobecności zaufana osoba z zewnątrz (np. księgowa, współpracownik) mogła ją dokończyć.',
  measure: 'Sprawdź, czy ktoś inny potrafi dokończyć tę sprawę na podstawie Twoich notatek.',
  today: ['Sprawa trafia do Ciebie', 'Kroki i terminy znasz tylko Ty', 'Sprawa czeka na Twój powrót'],
  after: ['Sprawa trafia do Ciebie', 'Kroki, terminy i informacje o dostępach są w jednym miejscu', 'Zaufana osoba z zewnątrz może dokończyć sprawę z notatek'],
  pairs: [0, 1, 2]
};
const soloOwner = {
  title: 'Spisz to, co dziś wiesz tylko Ty',
  first: 'Załóż jeden dokument z tym, co dziś masz tylko w głowie: stałe ceny i zasady, kontakty do klientów i dostawców, terminy cykliczne. Dostępy trzymaj w menedżerze haseł, nie w dokumencie.',
  measure: 'Sprawdź, czy zaufana osoba znalazłaby w dokumencie odpowiedź na 3 typowe pytania klienta.',
  tip: 'Dopisuj jedną rzecz za każdym razem, gdy ktoś pyta Cię o coś, co powinien znaleźć sam.',
  reason: 'Wiedza zapisana w jednym miejscu pozwala firmie działać, gdy chorujesz albo jesteś na urlopie.',
  today: ['Klient lub współpracownik pyta', 'Odpowiedź znasz tylko Ty', 'Sprawa czeka, aż znajdziesz czas'],
  after: ['Klient lub współpracownik pyta', 'Odpowiedź jest w jednym dokumencie', 'Do Ciebie trafiają tylko sprawy nietypowe'],
  pairs: [0, 1, null]
};
export const unknownAbsenceNote = 'Nie wiesz, co by się działo bez Ciebie. Sprawdź to na jednej sprawie.';

const unknownAbsence = {
  label: 'Sprawdź, czy firma działa bez Ciebie',
  title: 'Przetestuj jedną sprawę podczas nieobecności',
  tip: 'Wybierz sprawę, którą obsługujesz najczęściej, i sprawdź, czy ktoś potrafiłby ją dokończyć.',
  reason: 'Próba pokaże, które kroki można wykonać samodzielnie i gdzie potrzebne są dodatkowe wskazówki.',
  today: ['Sprawa trafia do Ciebie', 'Prowadzisz ją na co dzień', 'Nie wiesz, jak przebiegłaby bez Ciebie'],
};
const sourceOrder = {
  id: 'source-order', label: 'Informacje w e-mailu i Excelu', title: 'Ustal główne miejsce zapisu',
  first: 'Wybierz jeden wspólny rejestr dla sprawy, którą obsługujesz najczęściej. Ustal, kiedy wpisujesz dane i kto sprawdza duplikaty. Dopiero po próbie zdecyduj, co automatyzować.',
  tip: 'Główne miejsce zapisu to to, któremu ufasz, gdy dwie wersje się różnią. Pozostałe traktuj jak kopie.',
  time: '45–75 min', measure: 'Porównaj liczbę podwójnych wpisów w pięciu sprawach przed próbą i po niej.',
  reason: 'Gdy e-mail i Excel służą jako osobne rejestry, trudno ustalić, który wpis jest aktualny.',
  today: ['Sprawa wpływa mailem', 'Część informacji trafia do Excela', 'Sprawdzasz obie wersje'],
  after: ['Sprawa wpływa mailem', 'Aktualny stan zapisujesz tylko w jednym rejestrze']
};

export const QUESTIONS = {
  team: { label: 'Ile osób pracuje w firmie, razem z Tobą?', options: options([['solo','Tylko ja'],['2-5','2–5'],['6-15','6–15'],['16-50','16–50'],['over-50','Ponad 50']]) },
  industry: { label: 'Czym zajmuje się firma?', options: options([['services','Usługi'],['trade','Handel'],['production','Produkcja'],['ecommerce','Sklep internetowy'],['other','Coś innego']]) },
  workload: { label: 'Jaka część Twojego tygodnia to gaszenie pożarów i sprawy bieżące, a nie rozwój firmy?', options: options([['25','Do 25%'],['50','26–50%'],['75','51–75%'],['more','Ponad 75%']]) },
  problems: { label: 'Co Cię dziś najbardziej męczy?', options: Object.entries(PROBLEMS).map(([id, info]) => choice(id, info.label)), multiple: true, max: 3 },
  channels: { label: 'Gdzie lądują ważne informacje w firmie?', options: options([['email','E-mail'],['phone','Telefon (rozmowy, notatki)'],['chat','Messenger lub WhatsApp'],['excel','Excel'],['notebook','Zeszyt lub kartki'],['system','W systemie (np. CRM, program do faktur)'],['memory','W mojej głowie']]), multiple: true },
  absence: { label: 'Co by się stało, gdyby Cię nie było dwa tygodnie?', options: options([['works','Firma działa bez zmian'],['issues','Działa, ale z problemami'],['stops','Staje'],['unknown','Nie wiem, nigdy mnie tak długo nie było']]) },
  frequency: { label: '„{bolączka}” – jak często to się zdarza?', options: options([['daily','Codziennie'],['weekly-several','Kilka razy w tygodniu'],['weekly','Raz w tygodniu lub rzadziej']]) },
  duration: { label: '„{bolączka}” – ile czasu zajmuje jeden taki przypadek?', options: options([['5','Do 5 min'],['15','6–15 min'],['60','16–60 min'],['more','Ponad godzinę']]) },
  error: { label: '„{bolączka}” – co się najczęściej dzieje, gdy to zawiedzie?', options: options([['lost','Tracimy klienta'],['complaint','Dostajemy reklamację'],['payment','Płatność się opóźnia'],['none','Tracimy czas, ale bez wymiernej straty']]) },
  tools: { label: 'Kto w firmie ogarnia komputery, programy i Excela?', options: options([['me','Ja'],['employee','Ktoś z zespołu'],['company','Firma zewnętrzna'],['nobody','Nikt konkretny']]) },
  history: { label: 'Czy firma już próbowała to uporządkować?', options: options([['works','Tak i działa do dziś'],['returned','Tak, ale wróciliśmy do starego'],['no','Jeszcze nie']]) },
  barrier: { label: 'Co najbardziej utrudnia zmianę?', options: options([['time','Brak czasu'],['budget','Brak pieniędzy'],['knowledge','Brak wiedzy, jak to zrobić'],['resistance','Opór zespołu'],['start','Nie wiem, od czego zacząć']]) },
  expectations: { label: 'Czego oczekujesz?', options: options([['self','Wdrożę sam'],['advice','Chcę wskazówek'],['help','Chcę, żeby ktoś pomógł']]) },
  timing: { label: 'Kiedy chcesz zacząć?', options: options([['month','W tym miesiącu'],['quarter','W kwartale'],['looking','Rozglądam się']]) }
};

const intro = ['team','industry','workload','problems','channels','absence'];
const maturity = ['tools','history','barrier'];
const scales = ['frequency','duration','error'];
const qualitativeProblems = new Set(['roles','visibility','owner']);
const problemScales = id => qualitativeProblems.has(id) ? ['frequency'] : scales;
const qualitativeScores = { daily: 60, 'weekly-several': 35, weekly: 15 };
const frequencies = { daily: 5, 'weekly-several': 3, weekly: 1 };
const minutes = { '5': 3, '15': 10, '60': 35, more: 75 };
const errorWeights = { lost: 40, complaint: 25, payment: 15, none: 0 };
const absentRisks = ['stops','unknown'];
const barriers = ['knowledge','start'];

// Keep skipped optional contact preferences explicit in the existing mail format.
export const unspecifiedPreference = 'unspecified';

export function answerLabel(key, value) {
  if ((key === 'expectations' || key === 'timing') && value === unspecifiedPreference) return 'Nie podano';
  return QUESTIONS[key].options.find(option => option.id === value)?.label || '';
}

function normalizeChoice(key, value) {
  if (QUESTIONS[key].multiple) {
    const choices = Array.isArray(value) ? value : [];
    return [...new Set(choices.filter(id => answerLabel(key,id)))].slice(0, QUESTIONS[key].max ?? QUESTIONS[key].options.length);
  }
  return answerLabel(key,value) ? value : '';
}

export function normalizeAnswers(input = {}) {
  const values = input && typeof input === 'object' ? input : {};
  const problems = values.team === 'solo' && Array.isArray(values.problems)
    ? values.problems.filter(id => id !== 'roles') : values.problems;
  const answers = Object.fromEntries([...intro, ...maturity].map(key => [
    key, normalizeChoice(key,key === 'problems' ? problems : values[key])
  ]));
  answers.scales = Object.fromEntries(answers.problems.map(id => [
    id, Object.fromEntries(problemScales(id).map(key => [key, normalizeChoice(key,values.scales?.[id]?.[key])]))
  ]));
  answers.note = typeof values.note === 'string' ? values.note.trim().slice(0,350) : '';
  return answers;
}

export function questionSequence(answers, { legacy = false } = {}) {
  const followUps = answers.problems.flatMap(problem =>
    (legacy ? scales : problemScales(problem)).map(key => ({ key, problem }))
  );
  return [...intro.map(key => ({ key })), ...followUps, ...maturity.map(key => ({ key }))];
}

export function migrateSurveyStep(answers, index, { previous = answers, legacy = true } = {}) {
  const oldPath = questionSequence(previous,{legacy});
  const remaining = oldPath.slice(Math.min(index,oldPath.length-1));
  return questionSequence(answers).findIndex(step => remaining.some(old => old.key === step.key && old.problem === step.problem));
}

export function questionLabel(step) {
  const label = QUESTIONS[step.key].label;
  return step.problem ? label.replace('{bolączka}',PROBLEMS[step.problem].label) : label;
}

export function surveyLength(answers) {
  const size = questionSequence(answers).length;
  return answers.problems.length ? size : size + QUESTIONS.problems.max * scales.length;
}

export function surveySection(step) {
  if (step.problem) return { number: 3, name: 'Jak bardzo to boli' };
  const index = intro.indexOf(step.key);
  if (index >= 0 && index < 3) return { number: 1, name: 'Twoja firma' };
  if (index >= 0) return { number: 2, name: 'Co przeszkadza' };
  return { number: 4, name: 'Gotowość do zmian' };
}

export function questionValue(answers, step) {
  return step.problem ? answers.scales?.[step.problem]?.[step.key] || '' : answers[step.key];
}
export function hasAnswer(answers, step) {
  const value = questionValue(answers,step);
  return Array.isArray(value) ? value.length > 0 : Boolean(value);
}
export function answeredAll(answers) {
  return questionSequence(answers).every(step => hasAnswer(answers,step));
}

export function normalizePreference(value = {}) {
  return { expectations: normalizeChoice('expectations',value?.expectations), timing: normalizeChoice('timing',value?.timing) };
}

export function normalizeRate(value) {
  if (value === '' || value === null || value === undefined || !['number','string'].includes(typeof value)) return null;
  const raw = String(value).trim().replace(',','.');
  if (!/^\d{1,5}(?:\.\d{1,2})?$/.test(raw)) return null;
  const rate = Number(raw);
  return rate >= 1 && rate <= 10000 ? rate : null;
}

const range = amount => [amount * .75, amount * 1.25];
const numberFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 });
const moneyFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 });
function formattedRange(value,formatter) {
  const [low,high] = range(value).map(v => formatter.format(v));
  return low === high ? low : low+'–'+high;
}
export function hoursText(hours) {
  return hours === null ? 'Bez osobnego pomiaru' : formattedRange(hours,numberFormat)+' godz.';
}
export function moneyText(hours, rate) {
  return hours === null || rate === null ? null : formattedRange(hours * rate,moneyFormat)+' zł';
}
export const pointHoursText = hours => numberFormat.format(hours);
export const noTimeEstimate = 'Twoje problemy dotyczą organizacji pracy – ich kosztu nie liczymy w godzinach. Zobacz priorytety poniżej.';
export const annualCostLabel = 'Wartość czasu poświęcanego na zgłoszone problemy';
export const lowTimeCostNote = 'To niewielki koszt czasu. Największy zysk dadzą zmiany porządkowe poniżej.';
export const assumedHourlyRate = 100;
export const rateAssumption = `Przy założeniu ${assumedHourlyRate} zł za godzinę pracy właściciela.`;
export const calculationExplanation = `Czas = częstotliwość × czas jednej czynności × 48 tygodni w roku. Koszt = czas × ${assumedHourlyRate} zł za godzinę (założenie). To szacunek na podstawie Twoich odpowiedzi, nie pomiar ani wycena księgowa. Nie wliczamy utraconych klientów ani opóźnionych płatności.`;

export function isLowTimeCost({ totalHours }) {
  return totalHours !== null && totalHours < 20;
}

export function buildReport(input, inputRate = null) {
  const answers = normalizeAnswers(input);
  if (!answeredAll(answers)) throw new Error('Dokończ ankietę przed przygotowaniem raportu.');
  const rate = normalizeRate(inputRate);
  const effort = answers.tools === 'nobody' && barriers.includes(answers.barrier) ? 2 : 1;
  const requiresOwner = answers.history === 'returned';
  const needSourceOrder = answers.channels.includes('email') && answers.channels.includes('excel');
  const mergeSourceOrder = needSourceOrder && answers.problems.includes('copying');
  const needsIndependence = absentRisks.includes(answers.absence);
  const standaloneSourceOrder = needSourceOrder && !mergeSourceOrder ? { ...sourceOrder, hours: null } : null;
  const primaryRule = needsIndependence ? { ...independence, hours: null } : standaloneSourceOrder;
  const ranked = answers.problems.map(id => {
    const problem = { ...PROBLEMS[id], id };
    const data = answers.scales[id];
    if (qualitativeProblems.has(id)) return { ...problem, hours: null, score: qualitativeScores[data.frequency] / effort };
    const hours = frequencies[data.frequency] * minutes[data.duration] * 48 / 60;
    const score = (hours + errorWeights[data.error]) / effort;
    return { ...problem, hours, score };
  }).sort((a,b) => b.score - a.score || (b.hours ?? 0) - (a.hours ?? 0));
  const measured = ranked.filter(item => item.hours !== null);
  const totalHours = measured.length ? measured.reduce((sum,item) => sum + item.hours,0) : null;
  const recommendations = [...(primaryRule ? [primaryRule] : []), ...ranked];
  const priorityCount = Math.min(3,recommendations.length);
  if (needsIndependence && standaloneSourceOrder) recommendations.push(standaloneSourceOrder);
  const items = recommendations.map(recommendation => {
    const soloVariant = answers.team === 'solo' && ['owner','independence'].includes(recommendation.id);
    const item = {
      ...recommendation,
      ...(answers.team === 'solo' && recommendation.id === 'schedule' ? {
        first: 'Przenieś zlecenia z najbliższego tygodnia do jednego kalendarza lub listy. Ustal zasadę: każdą zmianę terminu od razu zapisujesz i potwierdzasz klientowi.',
        tip: 'Na start wystarczy jeden kalendarz z osobnym kolorem dla każdego rodzaju zlecenia – nie zaczynaj od nowego systemu.',
        measure: 'Policz w tygodniu terminy zmienione bez potwierdzenia klienta i zlecenia bez zapisanego terminu. Cel: zero.',
        reason: 'Gdy wszystkie terminy są w jednym kalendarzu, nie umawiasz dwóch klientów na tę samą godzinę i nie zapominasz o przełożonej wizycie.',
        today: [recommendation.today[0], recommendation.today[1], 'Ustalasz termin i pamiętasz o zmianie'],
        after: [recommendation.after[0], 'Potwierdzasz zmianę terminu klientowi'],
      } : {}),
      ...(soloVariant ? (recommendation.id === 'owner' ? soloOwner : soloContinuity) : {}),
      ...(recommendation.id === 'independence' && answers.absence === 'unknown' ? {
        ...unknownAbsence,
        title: soloVariant ? 'Zapisz jedną sprawę tak, by ktoś mógł ją przejąć' : unknownAbsence.title,
      } : {}),
    };
    let first = item.first;
    if (requiresOwner && item.id !== 'source-order') {
      first = first.replace('Załóż jeden arkusz lub tablicę (np. Arkusz Google albo Trello)', 'Użyj dotychczasowej listy')
        .replace('Przepisz do niego wszystkie otwarte zapytania', 'Przepisz na nią wszystkie otwarte zapytania')
        .replace('Zbierz wszystkie nieopłacone faktury w jednym zestawieniu', 'Zbierz wszystkie nieopłacone faktury w dotychczasowym arkuszu lub rejestrze')
        .replace('Przenieś zlecenia z najbliższego tygodnia do jednego wspólnego kalendarza lub tablicy, którą widzi cały zespół.', 'Wybierz istniejący grafik, który widzi cały zespół, i uzupełnij zlecenia z najbliższego tygodnia.')
        .replace('Przenieś zlecenia z najbliższego tygodnia do jednego kalendarza lub listy.', 'Wybierz kalendarz lub listę, których już używasz, i uzupełnij zlecenia z najbliższego tygodnia.');
    }
    const returnedNote = answers.team === 'solo'
      ? 'Uwaga: Wcześniejsza próba wróciła do starego sposobu. Wpisz sobie stały termin, w którym sprawdzisz, czy trzymasz się zmiany, i użyj tego, czego już używasz.'
      : 'Uwaga: Wdrożenie wymaga osoby odpowiedzialnej, bo wcześniejsza próba wróciła do starego sposobu. Próbę przeprowadź z użyciem tego, czego już używacie.';
    const conditions = [requiresOwner ? returnedNote : '',
      mergeSourceOrder && item.id === 'copying' ? 'Dodatkowy krok: ustal jeden wspólny rejestr i kto sprawdza duplikaty.' : ''].filter(Boolean);
    return { ...item, first, conditions, condition: conditions.join(' ') };
  });
  return { answers, rate, totalHours, items, top: items.slice(0,priorityCount), rest: items.slice(priorityCount), effort };
}

export function leadRating(preference, totalHours) {
  const p = normalizePreference(preference);
  const quickHelp = p.expectations === 'help' && p.timing === 'month';
  const lowTimeCost = isLowTimeCost({ totalHours });
  if ((quickHelp && !lowTimeCost) || totalHours > 150) return 'Gorący';
  if (p.expectations === 'advice' || p.timing === 'quarter' || (quickHelp && lowTimeCost)) return 'Ciepły';
  return 'Zimny';
}

export function answerRows(answers) {
  return questionSequence(answers).map(step => {
    const value = questionValue(answers,step);
    const label = questionLabel(step);
    return [label, Array.isArray(value) ? value.map(id => answerLabel(step.key,id)).join(', ') : answerLabel(step.key,value)];
  });
}
export function reportSummary(report) {
  return 'Pierwszy krok: ' + report.top[0].title + '.';
}

export function makeExample() {
  return {
    team: '2-5', industry: 'services', workload: '75', problems: ['inquiries','copying','status'],
    channels: ['email','excel'], absence: 'issues', tools: 'me', history: 'returned', barrier: 'time',
    scales: {
      inquiries: { frequency: 'weekly-several', duration: '15', error: 'lost' },
      copying: { frequency: 'daily', duration: '60', error: 'complaint' },
      status: { frequency: 'weekly', duration: '15', error: 'none' }
    }, note: ''
  };
}

export function aiInput(report) {
  const { answers } = report;
  const process = answers.industry === 'services' && answers.problems.includes('schedule')
    ? 'Rezerwacja terminów' : 'Obsługa zleceń i spraw klientów';
  return {
    process, steps: answers.problems.map((id,i) => ({ id:'step-'+i, name:PROBLEMS[id].today[0] })),
    existingPriorities: report.top.map(item => item.title),
    tools: answers.channels.map(id => answerLabel('channels',id)),
    problems: answers.problems.map(id => {
      const row = answers.scales[id];
      const frequency = answerLabel('frequency',row.frequency);
      const details = qualitativeProblems.has(id) ? frequency :
        [frequency,answerLabel('duration',row.duration),'skutek: '+answerLabel('error',row.error)].join(', ');
      return PROBLEMS[id].label+' ('+details+')';
    }).join('; '),
    volume:null, minutes:null, timeBasis:'unknown', waitingMinutes:null, goal:'',
    context: 'Branża: '+answerLabel('industry',answers.industry)+'. Zespół: '+answerLabel('team',answers.team)+'. Nieobecność: '+answerLabel('absence',answers.absence)+'. Dotychczasowe próby: '+answerLabel('history',answers.history)+'.',
    followUp:{ completed:false, questions:[], answers:[] }
  };
}
