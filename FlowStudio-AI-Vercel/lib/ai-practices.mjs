// Katalog sprawdzonych praktyk dla wskazówek AI (FlowStudio AI).
// AI nie pisze własnych rekomendacji: wybiera praktykę z listy kandydatów
// i dopisuje krótkie uzasadnienie. Treść praktyki zawsze pochodzi z katalogu.
// Źródła i siła dowodu: docs/KATALOG-PRAKTYK.md.

export const CATALOG_VERSION = '2026-12-04-ankieta-v3-1';

export const SIZES = ['solo', '2-5', '6-15', '16-50', 'over-50'];
export const INDUSTRIES = ['services', 'trade', 'production', 'ecommerce', 'other'];
// Ankieta v3: 'excel' = arkusze kalkulacyjne, 'notebook' = papier, 'memory' = nigdzie (tylko pamięć). Opcja 'phone' usunięta.
export const CHANNELS = ['email', 'chat', 'excel', 'notebook', 'calendar', 'tasks', 'system', 'memory'];
export const FREQUENCIES = ['several-daily', 'daily', 'weekly-several', 'weekly', 'less-weekly'];
export const PROBLEM_IDS = ['inquiries', 'copying', 'roles', 'invoices', 'schedule', 'visibility', 'status', 'owner'];
export const BASED_ON = ['team', 'industry', 'channels', 'absence', 'history', 'barrier', 'frequency', 'duration', 'error'];

const ALL = SIZES;
const TEAM = ['2-5', '6-15', '16-50', 'over-50'];
const SMALL = ['solo', '2-5'];
const UP_TO_15 = ['solo', '2-5', '6-15'];
const FROM_6 = ['6-15', '16-50', 'over-50'];
const FROM_16 = ['16-50', 'over-50'];
const ANY_INDUSTRY = INDUSTRIES;
const NO_ECOMMERCE = ['services', 'trade', 'production', 'other'];
const SERVICE_LIKE = ['services', 'production', 'other'];
const LEGAL_NOTE = 'Sprawdź z księgową lub prawnikiem, jak to dotyczy Twojej firmy.';

const P = (id, problem, title, action, notWhen, check, source, strength, sizes = ALL, industries = ANY_INDUSTRY, legal = false) =>
  ({ id, problem, title, action, notWhen, check, source, strength, sizes, industries, legal });

export const PRACTICES = [
  // 1. Zapytania i oferty giną
  P('INQ-01','inquiries','Stała pora przeglądu wszystkich kanałów','Wyznacz dwie stałe pory dnia na przejrzenie wszystkich miejsc, do których trafiają zapytania, i przenieś każde nowe zapytanie na listę.','Gdy zapytania są z natury pilne, np. awarie – wtedy potrzebny jest dyżur.','Przy każdym przeglądzie policz zapytania, które czekały dłużej niż dobę.','D. Allen, „Getting Things Done” – zbieranie i regularny przegląd','B'),
  P('INQ-02','inquiries','Notatka zaraz po rozmowie','Po każdej rozmowie o zleceniu zapisz od razu na liście: kto dzwonił, czego chce, co dalej i do kiedy.','Gdy rozmowa nie dotyczy sprzedaży ani zlecenia.','Porównaj liczbę rozmów w rejestrze połączeń z liczbą notatek na liście.','D. Allen, „Getting Things Done”','B'),
  P('INQ-03','inquiries','Automatyczna odpowiedź z terminem','Ustaw w poczcie automatyczną odpowiedź z informacją, do kiedy klient dostanie odpowiedź. Nie dodawaj do niej treści reklamowych.','Gdy nie jesteś w stanie dotrzymać podanego terminu.','Policz wiadomości typu „czy dotarła moja wiadomość?”.','Oldroyd, McElheran, Elkington, „The Short Life of Online Sales Leads”, HBR 2011','B'),
  P('INQ-04','inquiries','Jedna reguła pierwszej odpowiedzi','Ustal jedną regułę pierwszej odpowiedzi, np. tego samego dnia roboczego, i przy każdym zapytaniu zapisuj, kiedy padła odpowiedź.','Gdy zapytania przychodzą rzadko i odpowiadasz na nie od razu.','Policz, ile zapytań dostało odpowiedź w ustalonym czasie.','Oldroyd, McElheran, Elkington, HBR 2011 – szybkość pierwszego kontaktu','A'),
  P('INQ-05','inquiries','Szablon oferty dla najczęstszego zapytania','Przygotuj jeden szablon oferty z polami do uzupełnienia dla rodzaju zapytania, który wraca najczęściej.','Gdy każda oferta to indywidualny projekt – wtedy przygotuj sam układ oferty.','Zmierz czas do wysłania oferty przy kilku kolejnych zapytaniach.','Lean – standard work; S. Carpenter, „Work the System”','B'),
  P('INQ-06','inquiries','Lista pytań do każdego zapytania','Spisz kilka pytań, które zadajesz przy każdym zapytaniu, np. zakres, ilość, termin, adres, i trzymaj je pod ręką przy rozmowie.','Gdy sprzedajesz wyłącznie gotowe produkty z cennika.','Policz oferty, przy których trzeba było dopytywać klienta.','A. Gawande, „The Checklist Manifesto”','B'),
  P('INQ-07','inquiries','Status przy każdym zapytaniu','Nadaj każdemu zapytaniu na liście status: nowe, w kontakcie, oferta wysłana, zamknięte z powodem.','Gdy masz tylko kilka zapytań w miesiącu.','Policz zapytania bez statusu lub ze statusem niezmienionym od tygodnia.','Kanban – wizualizacja przepływu pracy','B'),
  P('INQ-08','inquiries','Data ponownego kontaktu przy ofercie','Przy każdej wysłanej ofercie wpisz datę ponownego kontaktu i tego dnia zapytaj klienta o decyzję.','Gdy klient prosił o brak kontaktu. Dopytanie dotyczy tylko oferty, o którą klient prosił – nie wysyłaj nowych ofert bez zgody.','Policz oferty z ponownym kontaktem i decyzje, które po nim zapadły.','Rekomendacja ekspercka; Prawo komunikacji elektronicznej, art. 398','C',ALL,NO_ECOMMERCE),
  P('INQ-09','inquiries','Powitanie w komunikatorze','Ustaw w komunikatorze wiadomość powitalną z godzinami odpowiedzi, a osoby piszące w komentarzach poproś o wiadomość prywatną przed podaniem danych.','Gdy nie przyjmujesz zapytań przez komunikatory.','Policz zapytania z komunikatorów, które trafiły na listę.','RODO, art. 5 – minimalizacja danych; dobra praktyka','C'),
  P('INQ-10','inquiries','Wiadomości z platformy sprzedażowej o stałych porach','Przeglądaj wiadomości w panelu platformy sprzedażowej o stałych porach i odpowiadaj w panelu, zgodnie z regulaminem platformy.','Gdy nie sprzedajesz przez platformy sprzedażowe.','Sprawdź czas odpowiedzi pokazywany w panelu sprzedawcy.','Dobra praktyka','C',ALL,['trade','ecommerce']),
  P('INQ-11','inquiries','Jeden firmowy kontakt do zapytań','Podawaj wszędzie jeden firmowy numer i adres do zapytań zamiast prywatnych numerów pracowników.','W firmie jednoosobowej.','Policz zapytania, które przyszły poza firmowe kanały.','Zasada jednego źródła prawdy','C',TEAM),
  P('INQ-12','inquiries','Dyżur zapytań','Wyznacz osobę dyżurną na dzień lub tydzień, która przegląda wszystkie kanały i przypisuje zapytania, oraz jej zastępcę.','W firmie jednoosobowej.','Policz zapytania, które dłużej niż dobę nie miały przypisanej osoby.','HBR 2011; macierz RACI','B',TEAM),
  P('INQ-13','inquiries','Powód przy przegranym zapytaniu','Raz w tygodniu dopisz powód przy zapytaniach zamkniętych bez zlecenia: cena, termin, brak odpowiedzi albo nie nasz zakres.','Gdy prawie każde zapytanie kończy się zleceniem.','Po dwóch tygodniach sprawdź, który powód powtarza się najczęściej.','D. Allen, „Getting Things Done” – przegląd tygodniowy; kaizen','B'),
  P('INQ-14','inquiries','Termin usuwania starych zapytań','Ustal, po jakim czasie usuwasz dane z zapytań, które nie zamieniły się w zlecenie, i usuwaj je raz w miesiącu.','Gdy dane są potrzebne do rozliczeń lub roszczeń – termin ustal z księgową lub prawnikiem.','Sprawdź, czy na liście są wpisy starsze niż ustalony termin.','RODO, art. 5 ust. 1 lit. c i e','A',ALL,ANY_INDUSTRY,true),

  // 2. Ręczne przepisywanie danych
  P('CPY-01','copying','Tydzień zapisywania przepisywanych pól','Przez tydzień zapisuj każde pole, które przepisujesz: skąd, dokąd i ile razy.','Gdy przepisujesz dane rzadziej niż raz w tygodniu.','Po tygodniu sprawdź, które pole przepisujesz najczęściej.','Lean – marnotrawstwo nadmiernego przetwarzania','B'),
  P('CPY-02','copying','Próba bez wpisów „na wszelki wypadek”','Wybierz jedno miejsce, z którego nikt nie korzysta, i przez dwa tygodnie przestań je uzupełniać.','Gdy wpis wynika z przepisów, np. ewidencji podatkowych, KSeF albo BHP.','Policz, ile razy ktoś zauważył brak tych wpisów.','Lean – usuwanie zbędnych czynności','B'),
  P('CPY-03','copying','Szablon zlecenia w kolejności programu','Ułóż pola w szablonie zlecenia w tej samej kolejności co w programie docelowym, żeby kopiować całe bloki danych.','Gdy dane trafiają tylko w jedno miejsce.','Policz poprawki we wpisach po zmianie szablonu.','Lean – standard work','B'),
  P('CPY-04','copying','Kopiowanie danych krytycznych z jednego źródła','Numer NIP, numer konta i adres kopiuj zawsze z jednego źródła, np. z kartoteki klienta lub faktury, nigdy z pamięci ani z kartki.','Gdy dane przychodzą wyłącznie na papierze – wtedy wprowadź kontrolę pól krytycznych.','Policz błędy w numerach NIP i numerach kont.','Poka-yoke – zapobieganie błędom','B'),
  P('CPY-05','copying','Wpisuje ten, kto przyjmuje','Ustal, że dane do głównego miejsca wpisuje osoba, która je otrzymała, od razu przy przyjęciu, bez karteczek.','W firmie jednoosobowej.','Policz wpisy zrobione z cudzej notatki lub z opóźnieniem.','Lean – jakość u źródła','B',TEAM),
  P('CPY-06','copying','Kontrola pól krytycznych','Poproś drugą osobę o sprawdzenie kwoty, numeru konta, ilości i adresu dostawy. W firmie jednoosobowej sprawdź te pola następnego ranka lub przeczytaj je na głos.','Gdy w tych polach nie zdarzają się błędy.','Policz błędy wychwycone przed wysyłką i po niej.','Poka-yoke; A. Gawande, „The Checklist Manifesto”','B'),
  P('CPY-07','copying','Lista kontrolna przed wysłaniem','Spisz kilka punktów do sprawdzenia przed wysłaniem oferty, faktury lub zamówienia i przechodź je za każdym razem.','Gdy dokument powstaje automatycznie bez Twojego udziału.','Policz korekty dokumentów.','Haynes i in., NEJM 2009; A. Gawande, „The Checklist Manifesto”','B'),
  P('CPY-08','copying','Jedna lista nazw','Utwórz jedną listę nazw produktów, usług i klientów i używaj tylko tych nazw we wszystkich miejscach.','Gdy masz tylko kilka pozycji w ofercie.','Policz wpisy z nazwą spoza listy.','Zasada jednego źródła prawdy','B'),
  P('CPY-09','copying','Eksport i import w programach, które już masz','Sprawdź, czy program, którego już używasz, np. do faktur, bank albo panel sklepu, potrafi wyeksportować lub zaimportować plik, i przetestuj to raz.','Gdy wymagałoby to programisty, integracji albo płatnego modułu.','Policz wpisy przeniesione plikiem zamiast ręcznie.','Rekomendacja ekspercka','C',['2-5','6-15','16-50','over-50'],['trade','production','ecommerce']),
  P('CPY-10','copying','Dane od klienta w jednej wiadomości','Poproś klienta o dane w jednej wiadomości z gotowymi polami zamiast notować je z rozmowy. Proś tylko o dane, które są potrzebne.','Gdy klient nie korzysta z wiadomości pisemnych.','Policz dopytania klientów o brakujące dane.','RODO – minimalizacja danych; dobra praktyka','C',ALL,SERVICE_LIKE),
  P('CPY-11','copying','Faktury kosztowe pobierane z KSeF','Pobieraj faktury kosztowe z KSeF albo ustal, że robi to biuro rachunkowe, zamiast przepisywać je z plików. Zapisz, kto i kiedy je pobiera.','Gdy biuro rachunkowe już pobiera je za Ciebie.','Policz faktury kosztowe przepisane ręcznie.','ksef.podatki.gov.pl','A',ALL,ANY_INDUSTRY,true),
  P('CPY-12','copying','Zdjęcia dokumentów w jednym folderze','Zapisuj zdjęcia protokołów i potwierdzeń dostawy w jednym folderze firmowym z nazwą „data_klient_rodzaj” i usuwaj je z prywatnej galerii telefonu.','Gdy nie pracujesz z dokumentami w terenie.','Sprawdź, czy znajdziesz wybrany dokument w mniej niż minutę.','5S; RODO, art. 32','B',ALL,['services','trade','production','other']),

  // 3. Kto za co odpowiada
  P('ROL-01','roles','Zapis przy przekazaniu sprawy','Przy przekazaniu sprawy dopisz przy niej trzy zdania: co zrobiono, co dalej i do kiedy.','W firmie jednoosobowej.','Policz przekazane sprawy, które wróciły z pytaniem „na czym stanęło?”.','Ustrukturyzowane przekazanie zmiany, np. SBAR','B',TEAM),
  P('ROL-02','roles','Domyślna osoba dla spraw bez przypisania','Zapisz, kto przejmuje sprawę, która nie ma przypisanej osoby.','W firmie jednoosobowej.','Na koniec tygodnia policz sprawy bez przypisanej osoby.','Macierz RACI','B',TEAM),
  P('ROL-03','roles','Cotygodniowy przegląd spraw bez osoby','Raz w tygodniu przez kilka minut przypisz osobę i termin każdej sprawie, która ich nie ma.','W firmie jednoosobowej.','Porównuj tydzień do tygodnia liczbę spraw przypisanych podczas przeglądu.','G. Wickman, „Traction” (EOS) – spotkanie tygodniowe','B',TEAM),
  P('ROL-04','roles','Uproszczona tabela odpowiedzialności','Dla trzech najważniejszych procesów wpisz, kto wykonuje, kto decyduje i kogo trzeba poinformować.','Gdy firma liczy mniej niż sześć osób – wystarczy wtedy jedno imię przy sprawie.','Policz spory typu „to nie moje” w ciągu dwóch tygodni.','Macierz RACI','B',FROM_6),
  P('ROL-05','roles','Schemat odpowiedzialności','Rozpisz główne funkcje firmy, np. sprzedaż, realizację, finanse i administrację, i przy każdej wpisz jedno imię.','Gdy firma liczy mniej niż sześć osób.','Sprawdź, czy każda funkcja ma dokładnie jedno imię.','G. Wickman, „Traction” (EOS) – Accountability Chart','B',FROM_6),
  P('ROL-06','roles','Decyzje bez pytania właściciela','Spisz decyzje, które pracownik może podjąć sam, wraz z granicami, np. rabat lub zakup do ustalonej kwoty albo przesunięcie terminu o jeden dzień.','W firmie jednoosobowej.','Policz pytania do właściciela w sprawach mieszczących się w tych granicach.','M. Michalowicz, „Clockwork”','B',TEAM),
  P('ROL-07','roles','Imię i termin przy każdym zadaniu','Przy każdym zadaniu wpisuj jedno imię i termin. Unikaj zapisów „my” i „ktoś”.','W firmie jednoosobowej.','Policz zadania bez imienia lub bez terminu.','D. Allen, „Getting Things Done”; Kanban','B',TEAM),
  P('ROL-08','roles','Krótka odprawa zespołu','Wprowadź krótką cotygodniową odprawę z trzema pytaniami: co jest skończone, co blokuje pracę i kto bierze co.','W firmie jednoosobowej.','Policz blokady zgłoszone i rozwiązane na odprawach.','Lean; G. Wickman, „Traction” (EOS)','B',TEAM),
  P('ROL-09','roles','Kalendarz nieobecności i zastępstw','Wpisuj nieobecności do wspólnego kalendarza i przy każdej osobie zapisz, kto ją zastępuje.','W firmie jednoosobowej.','Policz sprawy, które utknęły przez czyjąś nieobecność.','Dobra praktyka','C',TEAM),
  P('ROL-10','roles','Ustalenia z partnerami zewnętrznymi','Spisz, co i do kiedy dostarczają Ci księgowa, podwykonawcy, przewoźnik i dostawcy.','Gdy nie współpracujesz z nikim z zewnątrz.','Policz, ile razy w miesiącu trzeba było czekać na kogoś bez ustalonego terminu.','D. Sullivan, B. Hardy, „Who Not How”','B',UP_TO_15),
  P('ROL-11','roles','Podsumowanie ustaleń z klientem','Po rozmowie wyślij klientowi krótkie podsumowanie: co dostarcza klient, np. materiały, dostępy, akceptacje, co robisz Ty i do kiedy.','Gdy sprzedaż odbywa się od ręki, np. w sklepie.','Policz opóźnienia wynikające z braków po stronie klienta.','Dobra praktyka','C',ALL,SERVICE_LIKE),
  P('ROL-12','roles','Właściciel procesu od zapytania do zapłaty','Wyznacz osobę odpowiedzialną za cały proces od zapytania do wpływu pieniędzy, która raz w miesiącu przegląda przekazania między działami.','Gdy firma liczy mniej niż szesnaście osób.','Policz sprawy zatrzymane na styku działów.','Zarządzanie procesowe (BPM)','B',FROM_16),

  // 4. Faktury i rozliczenia
  P('INV-01','invoices','Faktura w dniu zakończenia zlecenia','Dopisz „wystaw fakturę” jako ostatni krok zakończenia każdego zlecenia i rób to tego samego dnia.','Gdy rozliczasz klientów zbiorczo raz w miesiącu.','Policz dni od zakończenia zlecenia do wystawienia faktury.','Dobra praktyka','C',ALL,NO_ECOMMERCE),
  P('INV-02','invoices','Warunki płatności potwierdzone przy przyjęciu zlecenia','Przy przyjęciu zlecenia potwierdź klientowi na piśmie termin, formę płatności i ewentualną zaliczkę.','Gdy klient płaci z góry.','Policz spory o termin lub kwotę płatności.','biznes.gov.pl – zapobieganie zatorom płatniczym','C',ALL,NO_ECOMMERCE),
  P('INV-03','invoices','Szablon przypomnienia o płatności','Przygotuj uprzejmy szablon przypomnienia z numerem faktury, kwotą, terminem i numerem konta i wysyłaj go dzień po terminie płatności.','Gdy program do faktur już sam wysyła przypomnienia.','Policz faktury zapłacone w tygodniu po przypomnieniu.','BIG InfoMonitor – praktyki windykacyjne firm; dobra praktyka','C',ALL,NO_ECOMMERCE),
  P('INV-04','invoices','Stałe kroki przy zaległej płatności','Ustal stałe kroki przy zaległości firmy wobec Ciebie: przypomnienie, po tygodniu telefon, a później pisemne wezwanie z informacją o prawie do odsetek i rekompensaty.','Gdy dłużnikiem jest konsument – rekompensata za koszty odzyskiwania należności dotyczy tylko firm.','Policz faktury przeterminowane o ponad miesiąc.','Ustawa o przeciwdziałaniu nadmiernym opóźnieniom w transakcjach handlowych, art. 10','A',ALL,NO_ECOMMERCE,true),
  P('INV-05','invoices','Zaliczka od nowych klientów','Wprowadź zaliczkę dla nowych klientów i dla zleceń powyżej ustalonej kwoty.','Gdy umowa ramowa lub zwyczaj w branży to wykluczają.','Policz nowe zlecenia z pobraną zaliczką.','Rekomendacja ekspercka','C',ALL,SERVICE_LIKE),
  P('INV-06','invoices','Sprawdzenie nabywcy przed pierwszą fakturą','Przed pierwszą fakturą dla nowej firmy sprawdź jej NIP i nazwę w oficjalnym wykazie podatników VAT i zapisz je w kartotece klienta.','Gdy sprzedajesz tylko osobom prywatnym.','Policz korekty faktur z powodu błędnych danych nabywcy.','podatki.gov.pl – wykaz podatników VAT','A',ALL,NO_ECOMMERCE,true),
  P('INV-07','invoices','Numer KSeF przy fakturach kosztowych','Przy każdej fakturze kosztowej zapisuj jej numer KSeF tam, skąd robisz przelewy – od 2027 roku podaje się go w tytule przelewu między czynnymi podatnikami VAT.','Gdy płacisz osobie prywatnej lub firmie zwolnionej z VAT.','Policz przelewy za faktury, które mają numer KSeF.','podatki.gov.pl – zmiany w KSeF od 1 stycznia 2027 r.','A',ALL,ANY_INDUSTRY,true),
  P('INV-08','invoices','Przegląd uprawnień w KSeF','Spisz, kto ma dostęp do KSeF w imieniu firmy i w jakim zakresie, i odbierz uprawnienia, które nie są potrzebne.','Gdy tylko Ty i biuro rachunkowe macie dostęp i to się zgadza.','Sprawdź, czy uprawnienia zgadzają się z obowiązkami osób.','ksef.podatki.gov.pl; RODO, art. 32','A',ALL,ANY_INDUSTRY,true),
  P('INV-09','invoices','Plan na brak dostępu do KSeF','Zapisz na jednej stronie, jak wystawisz fakturę, gdy KSeF nie działa lub nie masz dostępu, i kto ją potem prześle do systemu.','Gdy faktury wystawia za Ciebie biuro rachunkowe.','Sprawdź, czy każda osoba wystawiająca faktury wie, gdzie jest ta instrukcja.','ksef.podatki.gov.pl – tryby awaryjne i offline','A',ALL,ANY_INDUSTRY,true),
  P('INV-10','invoices','Stały dzień fakturowania stałych klientów','Klientom rozliczanym co miesiąc wystawiaj faktury zbiorczo w jednym stałym dniu miesiąca.','Gdy zlecenia są jednorazowe.','Policz dni w miesiącu poświęcone na fakturowanie.','Dobra praktyka','C',ALL,['services','trade','other']),
  P('INV-11','invoices','Stały termin dokumentów dla księgowej','Trzymaj dokumenty kosztowe w jednym miejscu i ustal z księgową stały dzień miesiąca, do którego je przekazujesz.','Gdy prowadzisz księgowość samodzielnie.','Policz pytania księgowej o brakujące dokumenty.','D. Sullivan, B. Hardy, „Who Not How”; dobra praktyka','C',UP_TO_15),
  P('INV-12','invoices','Cotygodniowe dopasowanie wpłat','Raz w tygodniu porównaj wpływy na koncie z listą nieopłaconych faktur.','Gdy program sam łączy wpłaty z fakturami – wtedy sprawdzaj tylko wyjątki.','Policz wpłaty, których nie udało się przypisać do faktury.','Dobra praktyka','C'),
  P('INV-13','invoices','Rozliczenie wypłat z platform sprzedażowych','Raz w tygodniu porównaj wypłaty z platformy sprzedażowej lub od operatora płatności z zamówieniami, prowizjami i zwrotami.','Gdy nie sprzedajesz przez platformy ani nie przyjmujesz płatności online.','Policz różnice, których nie udało się wyjaśnić.','Dobra praktyka','C',ALL,['trade','ecommerce']),

  // 5. Grafik i zlecenia
  P('SCH-01','schedule','Potwierdzenie terminu dzień wcześniej','Dzień przed wizytą lub dostawą wyślij klientowi krótką wiadomość albo zadzwoń, żeby potwierdzić termin i adres. Nie dodawaj treści reklamowych.','Gdy praca nie wymaga obecności klienta.','Policz nieobecności klientów i odwołania w ostatniej chwili.','Gurol-Urganci i in., przegląd Cochrane 2013 – przypomnienia o wizytach','A',ALL,NO_ECOMMERCE),
  P('SCH-02','schedule','Rezerwa w grafiku','Zostaw codziennie jedno wolne okno na sprawy nagłe i nie zapełniaj go z wyprzedzeniem.','Gdy w grafiku i tak stale są wolne miejsca.','Policz zmiany, które zmieściły się w rezerwie.','Teoria ograniczeń – bufory; Lean – wyrównywanie pracy','B'),
  P('SCH-03','schedule','Jeden kanał zgłaszania zmian','Ustal, że zmianę terminu zgłasza się w jeden sposób: wpis w grafiku i wiadomość do osoby, której dotyczy.','W firmie jednoosobowej.','Policz zmiany, o których ktoś się nie dowiedział.','Zasada jednego źródła prawdy','B',TEAM),
  P('SCH-04','schedule','Zamknięcie planu na jutro','Zamykaj plan na następny dzień o stałej godzinie. Późniejsze zmiany wprowadza tylko jedna wyznaczona osoba.','Gdy firma liczy mniej niż sześć osób i pracuje elastycznie.','Policz zmiany wprowadzone po godzinie zamknięcia planu.','Lean – zamrożenie planu','B',FROM_6),
  P('SCH-05','schedule','Czas planowany i rzeczywisty','Przez dwa tygodnie zapisuj przy jednym rodzaju zlecenia czas planowany i rzeczywisty, a potem popraw czas przyjmowany w grafiku.','Gdy każde zlecenie jest inne – wtedy mierz poszczególne etapy.','Sprawdź różnicę między planem a wykonaniem.','Lean – standard work','B'),
  P('SCH-06','schedule','Lista kontrolna przed startem zlecenia','Spisz punkty do sprawdzenia przed wyjazdem lub startem zlecenia: materiały, narzędzia, adres, kontakt na miejscu i akceptacja klienta.','Gdy pracujesz wyłącznie zdalnie.','Policz powroty po brakujący materiał lub informację.','A. Gawande, „The Checklist Manifesto”','B',ALL,SERVICE_LIKE),
  P('SCH-07','schedule','Tablica z limitem pracy w toku','Zrób tablicę z kolumnami „do zrobienia”, „w toku” i „gotowe”, na papierze lub w arkuszu, i ustal, ile zadań naraz może być w toku.','Gdy pracą w całości steruje grafik godzinowy.','Policz zadania porzucone w połowie.','D. Anderson, Kanban','B'),
  P('SCH-08','schedule','Termin dopiero po sprawdzeniu grafiku','Nie potwierdzaj klientowi terminu, zanim nie sprawdzisz grafiku, a w handlu i produkcji także dostępności towaru lub materiału.','Gdy termin wynika automatycznie z systemu rezerwacji.','Policz terminy zmienione po potwierdzeniu klientowi.','Dobra praktyka','C'),
  P('SCH-09','schedule','Zapisana zasada kolejności zleceń','Zapisz jedną zasadę kolejności zleceń, np. według daty wpływu, z jasnym kryterium dla pilnych, i pokaż ją zespołowi.','W firmie jednoosobowej.','Policz spory o to, które zlecenie jest pierwsze.','Kanban – jawne zasady pracy','B',TEAM),
  P('SCH-10','schedule','Poranne przejście przez grafik','Rano przejdź z zespołem w kilka minut przez grafik dnia: kto, gdzie, co i czego brakuje.','W firmie jednoosobowej.','Policz niespodzianki w grafiku w ciągu dnia.','Lean – codzienna odprawa','B',TEAM,['services','production','other']),
  P('SCH-11','schedule','Stałe bloki czasu w tygodniu','Wydziel w tygodniu stałe bloki na pracę u klientów i osobny blok na administrację.','Gdy cała praca ma charakter interwencji na wezwanie.','Policz, ile razy administracja wypadła poza swój blok.','M. Michalowicz, „Clockwork”','B',SMALL),
  P('SCH-12','schedule','Zasady odwoływania wizyt','Spisz i przekazuj przy rezerwacji, do kiedy klient może odwołać lub przesunąć wizytę.','Gdy nie przyjmujesz rezerwacji. Zadatki od osób prywatnych skonsultuj z prawnikiem.','Policz odwołania w dniu wizyty.','Dobra praktyka','C',ALL,['services','other']),

  // 6. Wyniki firmy
  P('VIS-01','visibility','Zapytania i przyjęte zlecenia','Co tydzień zapisuj liczbę zapytań i liczbę przyjętych zleceń.','Gdy klienci kupują bez zapytań, np. w sklepie internetowym.','Sprawdź, czy obie liczby są wpisane dwa tygodnie z rzędu.','G. Wickman, „Traction” (EOS) – karta wyników','B',ALL,NO_ECOMMERCE),
  P('VIS-02','visibility','Jedno zdanie wniosku','Przy tygodniowych liczbach dopisz jedno zdanie: co z nich wynika i co zrobisz inaczej.','Gdy nie zapisujesz jeszcze żadnych liczb.','Policz decyzje zapisane przy liczbach.','G. Wickman, „Traction” (EOS)','B'),
  P('VIS-03','visibility','Porównanie z tym samym okresem','Porównuj tygodniowe liczby z tym samym okresem rok wcześniej, a nie z poprzednim tygodniem.','Gdy firma działa krócej niż rok.','Sprawdź, czy porównanie jest wpisane.','Dobra praktyka – sezonowość','C',ALL,['services','trade','ecommerce','other']),
  P('VIS-04','visibility','Cel przy każdej liczbie','Przy każdej liczbie wpisz cel na tydzień i oznaczaj wynik jako w normie albo poza normą. Wynik poza normą trafia na listę spraw do omówienia.','Gdy nie zapisujesz jeszcze żadnych liczb.','Policz omówione wyniki poza normą.','G. Wickman, „Traction” (EOS) – karta wyników','B',TEAM),
  P('VIS-05','visibility','Tygodniowy podgląd pieniędzy','Raz w tygodniu zapisz stan konta, sumę nieopłaconych faktur i sumę płatności do zrobienia w najbliższym miesiącu.','Gdy finanse firmy prowadzi na bieżąco osoba, która co tydzień Ci je raportuje.','Sprawdź, czy w ciągu dwóch tygodni zaskoczyła Cię jakaś płatność.','BIG InfoMonitor – zatory płatnicze; dobra praktyka','C'),
  P('VIS-06','visibility','Liczba, która zapowiada przychód','Dodaj jedną liczbę, która zapowiada przyszły przychód, np. wysłane oferty, umówione wizyty albo zamówienia w realizacji.','Gdy nie zapisujesz jeszcze żadnych liczb.','Sprawdź, czy zmiana tej liczby wyprzedziła zmianę przychodu.','G. Wickman, „Traction” (EOS)','B'),
  P('VIS-07','visibility','Marża na ostatnich zleceniach','Dla kilku ostatnich zleceń policz przychód minus materiał, podwykonawców i godziny pracy.','Gdy nie znasz czasu pracy nad zleceniami – zacznij od jego zapisywania.','Sprawdź, które zlecenia przyniosły najmniej.','Rachunek kosztów','C',ALL,SERVICE_LIKE),
  P('VIS-08','visibility','Liczby właściwe dla branży','Wybierz liczby właściwe dla swojej branży: w handlu i sklepie internetowym liczbę zamówień, średnią wartość i zwroty, w produkcji terminowość i reklamacje, w usługach obłożenie i powracających klientów.','Gdy już śledzisz liczby, które pomagają Ci podejmować decyzje.','Sprawdź, czy zebranie tych liczb zajmuje kwadrans.','G. Wickman, „Traction” (EOS); Gemius, „E-commerce w Polsce 2026”','B'),
  P('VIS-09','visibility','Osoba odpowiedzialna za każdą liczbę','Do każdej liczby przypisz osobę i dzień, w którym ją wpisuje.','W firmie jednoosobowej.','Policz liczby wpisane na czas.','G. Wickman, „Traction” (EOS)','B',TEAM),
  P('VIS-10','visibility','Comiesięczna rozmowa z księgową','Umów stałą krótką rozmowę z księgową o wyniku miesiąca i zakończ ją jedną decyzją.','Gdy księgowość prowadzisz samodzielnie.','Sprawdź, czy decyzja z rozmowy została wykonana.','Dobra praktyka','C',UP_TO_15),
  P('VIS-11','visibility','Skąd przyszedł klient','Przy każdym zapytaniu zapisuj, skąd klient przyszedł: polecenie, wyszukiwarka, profil w mediach społecznościowych, platforma sprzedażowa albo szyld.','Gdy wszyscy klienci przychodzą z jednego źródła.','Po dwóch tygodniach sprawdź, które źródło daje najwięcej zapytań.','Dobra praktyka','C'),
  P('VIS-12','visibility','Widoczna tablica wyników zespołu','Udostępnij zespołowi tablicę z kilkoma najważniejszymi liczbami i aktualizuj ją co tydzień.','Gdy firma liczy mniej niż sześć osób.','Sprawdź, czy zespół zna aktualne wartości.','Lean – zarządzanie wizualne','B',FROM_6),

  // 7. Klienci dopytują o status
  P('STA-01','status','Odpowiedzi na częste pytania w potwierdzeniu','Dołącz do potwierdzenia przyjęcia sprawy odpowiedzi na najczęstsze pytania: ile to trwa, jakie są etapy, jak się kontaktować, co przygotować i jak płacić.','Gdy sprawa kończy się w ciągu jednego dnia.','Policz pytania o status przypadające na jedną sprawę.','Literatura o proaktywnej obsłudze klienta','C'),
  P('STA-02','status','Data ostatniego kontaktu','Dodaj na liście spraw kolumnę „ostatni kontakt” i zaczynaj dzień od spraw, w których najdłużej nie było kontaktu.','Gdy sprawy kończą się w dzień lub dwa.','Policz sprawy, w których przerwa w kontakcie przekroczyła ustalony limit.','Dobra praktyka','C',ALL,SERVICE_LIKE),
  P('STA-03','status','Opóźnienie zgłoszone przed terminem','Gdy wiesz o opóźnieniu, napisz do klienta przed pierwotnym terminem i podaj nową datę.','Gdy realizujesz sprawy zawsze na czas.','Policz opóźnienia, o których klient dowiedział się sam.','Praktyka obsługi klienta (CX)','B'),
  P('STA-04','status','Konkretna data zamiast „wkrótce”','W każdej wiadomości do klienta podawaj następny krok i konkretną datę.','Gdy Twoje wiadomości już zawierają daty.','Sprawdź, ile Twoich wiadomości z ostatniego tygodnia zawierało datę.','Literatura o proaktywnej komunikacji','C'),
  P('STA-05','status','Jeden numer sprawy','Nadaj każdej sprawie jeden numer, przekaż go klientowi i proś o podawanie go przy kontakcie.','Gdy obsługujesz jednocześnie tylko kilku klientów.','Policz kontakty, w których klient podał numer sprawy.','Zasada jednego źródła prawdy','C'),
  P('STA-06','status','Numer przesyłki od razu po nadaniu','Wysyłaj klientowi numer przesyłki i link do śledzenia od razu po nadaniu, z panelu, z którego już korzystasz.','Gdy dostarczasz osobiście – wtedy potwierdzaj termin dostawy.','Policz pytania „gdzie jest paczka”.','Gemius, „E-commerce w Polsce 2026”; dobra praktyka','C',ALL,['trade','production','ecommerce']),
  P('STA-07','status','Potwierdzenie odstąpienia i termin zwrotu pieniędzy','Gdy klient odstępuje od umowy zawartej na odległość, potwierdź otrzymanie oświadczenia i podaj, kiedy zwrócisz pieniądze.','Gdy sprzedajesz tylko firmom albo wyłącznie w sklepie stacjonarnym.','Policz zwroty pieniędzy po terminie.','Ustawa o prawach konsumenta; UOKiK','A',ALL,['trade','ecommerce'],true),
  P('STA-08','status','Rejestr reklamacji z terminem odpowiedzi','Prowadź rejestr reklamacji z datą wpływu i datą, do której musisz odpowiedzieć, i odpowiadaj na piśmie, np. e-mailem.','Gdy sprzedajesz wyłącznie firmom.','Policz odpowiedzi na reklamacje udzielone po terminie.','Ustawa o prawach konsumenta, art. 7a','A',ALL,ANY_INDUSTRY,true),
  P('STA-09','status','Tydzień zapisywania pytań o status','Przez tydzień zapisuj każde pytanie o status i etap sprawy, na którym padło, a w najczęstszym miejscu dodaj stałą wiadomość wysyłaną z wyprzedzeniem.','Gdy klienci rzadko pytają o status.','Wskaż etap, na którym pada najwięcej pytań.','Lean – szukanie przyczyny źródłowej','B'),
  P('STA-10','status','Status sprawy w jednym miejscu dla zespołu','Zapisuj status każdej sprawy w jednym miejscu, tak aby każdy w zespole mógł odpowiedzieć klientowi bez pytania właściciela.','W firmie jednoosobowej.','Policz pytania o status, które trafiły do właściciela.','Zasada jednego źródła prawdy; M. Michalowicz, „Clockwork”','B',TEAM),
  P('STA-11','status','Potwierdzenie zamówienia z terminem','Wysyłaj firmom pisemne potwierdzenie zamówienia z terminem realizacji, a przy wysyłce informację o przewoźniku i dokumentach.','Gdy sprzedajesz tylko osobom prywatnym.','Policz telefony z pytaniem o termin.','Dobra praktyka','C',ALL,['trade','production']),
  P('STA-12','status','Preferowany sposób informowania','Przy przyjęciu sprawy zapytaj klienta, jak woli dostawać informacje o statusie, i zapisz to. Nie dodawaj do tych wiadomości reklam bez zgody.','Gdy wszyscy klienci kontaktują się z Tobą w ten sam sposób.','Policz odpowiedzi typu „nie widziałem wiadomości”.','Prawo komunikacji elektronicznej, art. 398; RODO','B'),

  // 8. Wszystko wie tylko właściciel
  P('OWN-01','owner','Instrukcja jednej czynności','Opisz na jednej stronie krok po kroku jedną powtarzalną czynność, najlepiej w trakcie jej wykonywania, ze zrzutami ekranu lub zdjęciami.','Gdy czynność za każdym razem przebiega inaczej.','Sprawdź, czy ktoś inny wykona ją z instrukcji bez dopytywania.','S. Carpenter, „Work the System”; M. Gerber, „The E-Myth Revisited”','B'),
  P('OWN-02','owner','Pytania zespołu i odpowiedzi na piśmie','Zapisuj pytania zespołu i swoje odpowiedzi w jednym wspólnym dokumencie i odsyłaj do niego przy kolejnych pytaniach.','W firmie jednoosobowej.','Policz pytania zadane ponownie.','M. Michalowicz, „Clockwork”','B',TEAM),
  P('OWN-03','owner','Spis kontaktów i dostępów bez haseł','Spisz, gdzie są konta firmowe, kto ma do nich dostęp i kogo zawiadomić, np. bank, KSeF, pocztę, księgową i kluczowych klientów. Nie wpisuj tam haseł. Powiedz zaufanej osobie, gdzie jest ten spis.','Gdy taki spis już istnieje i jest aktualny.','Sprawdź, czy zaufana osoba wie, gdzie jest spis.','RODO, art. 32; ciągłość działania','B',SMALL),
  P('OWN-04','owner','Tydzień zapisywania pytań do Ciebie','Przez tydzień zapisuj każde pytanie, z którym przychodzi do Ciebie zespół: kto i o co pyta. Z trzech najczęstszych zrób instrukcje.','W firmie jednoosobowej – wtedy zapisuj własne przerwy w pracy.','Pogrupuj pytania według tematu i policz je.','M. Michalowicz, „Clockwork”','B',TEAM),
  P('OWN-05','owner','Dzień bez rutynowych pytań','Wyznacz jeden dzień, w którym nie odpowiadasz na rutynowe pytania, i zapisz, co się w tym czasie zablokowało.','Gdy nie ma jeszcze instrukcji ani ustalonych granic decyzji.','Przejrzyj listę blokad z tego dnia.','M. Michalowicz, „Clockwork”','B',TEAM),
  P('OWN-06','owner','Podział zadań według 4D','Oznacz zadania z tygodnia: robienie, decydowanie, delegowanie, projektowanie. Jedno zadanie z grupy „robienie” przekaż komuś innemu.','Gdy nie ma komu przekazać zadania.','Porównaj czas tygodniowo spędzony na „robieniu”.','M. Michalowicz, „Clockwork” – 4D','B'),
  P('OWN-07','owner','Ochrona najważniejszej pracy w firmie','Nazwij czynność, od której najbardziej zależy firma, i chroń czas osoby, która ją wykonuje, przed przerywaniem.','W firmie jednoosobowej – wtedy wydziel stałe bloki czasu.','Policz, ile razy w tygodniu tej osobie przerwano tę pracę.','M. Michalowicz, „Clockwork” – Queen Bee Role','B',TEAM),
  P('OWN-08','owner','Przyuczenie w czterech krokach','Ucz jednej czynności w czterech krokach: pokaż, zróbcie razem, niech zrobi samodzielnie, sprawdź.','W firmie jednoosobowej.','Policz poprawki przy trzecim samodzielnym wykonaniu.','TWI Job Instruction','B',TEAM),
  P('OWN-09','owner','Kryteria „gotowe do oddania”','Spisz kilka kryteriów, po których poznać, że usługa lub produkt są gotowe do oddania klientowi.','Gdy sprzedajesz gotowy towar – wtedy spisz kryteria pakowania i wysyłki.','Policz poprawki po oddaniu pracy klientowi.','A. Gawande, „The Checklist Manifesto”; Lean','B',ALL,SERVICE_LIKE),
  P('OWN-10','owner','Tabela umiejętności zespołu','Zrób tabelę: osoby i kluczowe czynności z oznaczeniem „umie”, „uczy się”, „nie umie”. Zaplanuj przyuczenie tam, gdzie umie tylko jedna osoba.','Gdy firma liczy mniej niż sześć osób.','Policz czynności, które umie wykonać tylko jedna osoba.','Lean – matryca umiejętności','B',FROM_6),
  P('OWN-11','owner','Jedna czynność przekazana na zewnątrz','Wybierz jedną czynność i przekaż ją komuś z zewnątrz, np. księgowej, asystentce lub podwykonawcy.','Gdy koszt przekazania jest teraz zbyt duży – zacznij od instrukcji tej czynności.','Zapisuj, ile czasu tygodniowo odzyskujesz.','D. Sullivan, B. Hardy, „Who Not How”','B',SMALL),
  P('OWN-12','owner','Usługa, którą da się sprzedać bez Ciebie','Ustal zakres, cenę i przebieg jednej usługi tak, żeby ktoś inny mógł ją sprzedać i wykonać.','Gdy firma żyje wyłącznie z projektów szytych na miarę.','Policz zlecenia zrealizowane bez Twojego udziału.','J. Warrillow, „Built to Sell”','B',ALL,SERVICE_LIKE),
  P('OWN-13','owner','Druga osoba z dostępem do kluczowych kont','Sprawdź, czy druga osoba może legalnie działać w banku, KSeF i poczcie firmowej, np. na podstawie pełnomocnictwa lub uprawnienia. W jednoosobowej działalności zapytaj doradcę o zarząd sukcesyjny.','Gdy druga osoba ma już takie uprawnienia.','Wypisz systemy, do których ma dostęp druga uprawniona osoba.','Ustawa o zarządzie sukcesyjnym przedsiębiorstwem osoby fizycznej; KSeF','A',UP_TO_15,ANY_INDUSTRY,true)
];

const BY_ID = new Map(PRACTICES.map(p => [p.id, p]));
export const practiceById = id => BY_ID.get(id) || null;

// Kolejność kandydatów: W = duże nasilenie, N = małe. Grupy: solo, 2-5, 6-15, 16+.
const MATRIX = {
  inquiries: {
    solo: { W:['INQ-01','INQ-02','INQ-04'], N:['INQ-05','INQ-03','INQ-13'] },
    '2-5': { W:['INQ-01','INQ-04','INQ-11'], N:['INQ-07','INQ-08','INQ-05'] },
    '6-15': { W:['INQ-12','INQ-04','INQ-07'], N:['INQ-13','INQ-06','INQ-08'] },
    big: { W:['INQ-12','INQ-07','INQ-11'], N:['INQ-13','INQ-14','INQ-04'] },
    industry: { services:['INQ-06'], production:['INQ-06'], trade:['INQ-10'], ecommerce:['INQ-10'] }
  },
  copying: {
    solo: { W:['CPY-01','CPY-04','CPY-07'], N:['CPY-02','CPY-11','CPY-03'] },
    '2-5': { W:['CPY-01','CPY-05','CPY-06'], N:['CPY-03','CPY-08','CPY-02'] },
    '6-15': { W:['CPY-05','CPY-06','CPY-08'], N:['CPY-09','CPY-02','CPY-07'] },
    big: { W:['CPY-08','CPY-05','CPY-07'], N:['CPY-09','CPY-11','CPY-02'] },
    industry: { services:['CPY-10','CPY-12'], production:['CPY-08','CPY-12'], trade:['CPY-08','CPY-09'], ecommerce:['CPY-09','CPY-08'] }
  },
  roles: {
    solo: { W:['ROL-10','ROL-11','OWN-03'], N:['ROL-11','ROL-10','OWN-03'] },
    '2-5': { W:['ROL-01','ROL-07','ROL-02'], N:['ROL-06','ROL-10','ROL-03'] },
    '6-15': { W:['ROL-04','ROL-08','ROL-01'], N:['ROL-05','ROL-09','ROL-06'] },
    big: { W:['ROL-05','ROL-04','ROL-08'], N:['ROL-12','ROL-03','ROL-09'] },
    industry: { services:['ROL-11'], production:['ROL-08'], trade:['ROL-06'], ecommerce:['ROL-06'] }
  },
  invoices: {
    solo: { W:['INV-01','INV-03','INV-07'], N:['INV-11','INV-09','INV-12'] },
    '2-5': { W:['INV-01','INV-04','INV-12'], N:['INV-02','INV-08','INV-11'] },
    '6-15': { W:['INV-04','INV-12','INV-08'], N:['INV-05','INV-06','INV-02'] },
    big: { W:['INV-04','INV-08','INV-09'], N:['INV-06','INV-12','INV-07'] },
    industry: { services:['INV-10','INV-05'], production:['INV-05'], trade:['INV-06','INV-13'], ecommerce:['INV-13','INV-12'] }
  },
  schedule: {
    solo: { W:['SCH-08','SCH-01','SCH-11'], N:['SCH-02','SCH-12','SCH-05'] },
    '2-5': { W:['SCH-03','SCH-01','SCH-08'], N:['SCH-06','SCH-07','SCH-02'] },
    '6-15': { W:['SCH-03','SCH-10','SCH-04'], N:['SCH-05','SCH-09','SCH-07'] },
    big: { W:['SCH-04','SCH-10','SCH-09'], N:['SCH-05','SCH-02','SCH-07'] },
    industry: { services:['SCH-06','SCH-12'], production:['SCH-05','SCH-06'], trade:['SCH-08'], ecommerce:['SCH-07','SCH-08'] }
  },
  visibility: {
    solo: { W:['VIS-05','VIS-01','VIS-08'], N:['VIS-02','VIS-10','VIS-11'] },
    '2-5': { W:['VIS-05','VIS-01','VIS-04'], N:['VIS-06','VIS-11','VIS-02'] },
    '6-15': { W:['VIS-04','VIS-09','VIS-05'], N:['VIS-06','VIS-03','VIS-12'] },
    big: { W:['VIS-09','VIS-04','VIS-12'], N:['VIS-06','VIS-07','VIS-03'] },
    industry: { services:['VIS-07'], production:['VIS-07','VIS-08'], trade:['VIS-08','VIS-03'], ecommerce:['VIS-08','VIS-03'] }
  },
  status: {
    solo: { W:['STA-03','STA-01','STA-04'], N:['STA-12','STA-02','STA-05'] },
    '2-5': { W:['STA-10','STA-03','STA-01'], N:['STA-05','STA-09','STA-04'] },
    '6-15': { W:['STA-10','STA-09','STA-05'], N:['STA-02','STA-12','STA-03'] },
    big: { W:['STA-10','STA-09','STA-03'], N:['STA-05','STA-11','STA-12'] },
    industry: { services:['STA-02'], production:['STA-11','STA-06'], trade:['STA-11','STA-06'], ecommerce:['STA-06','STA-08','STA-07'] }
  },
  owner: {
    solo: { W:['OWN-03','OWN-01','OWN-11'], N:['OWN-13','OWN-06','OWN-01'] },
    '2-5': { W:['OWN-04','OWN-01','OWN-02'], N:['OWN-06','OWN-13','OWN-03'] },
    '6-15': { W:['OWN-04','OWN-02','OWN-10'], N:['OWN-05','OWN-08','OWN-13'] },
    big: { W:['OWN-10','OWN-07','OWN-08'], N:['OWN-05','OWN-12','OWN-01'] },
    industry: { services:['OWN-12','OWN-09'], production:['OWN-09','OWN-08'], trade:['OWN-01'], ecommerce:['OWN-01'] }
  }
};

// Gdzie trafiają informacje (pytanie „channels”) → praktyki dodatkowe.
const CHANNEL_BOOST = {
  inquiries: { email:['INQ-03'], chat:['INQ-09'], notebook:['INQ-02'], memory:['INQ-02'] },
  copying: { notebook:['CPY-04'], excel:['CPY-08'], system:['CPY-09'], memory:['CPY-01'] },
  status: { memory:['STA-10'], notebook:['STA-02'] },
  owner: { memory:['OWN-01','OWN-03'] },
  schedule: { notebook:['SCH-07'], memory:['SCH-07'], calendar:['SCH-08','SCH-03'], tasks:['SCH-07'] },
  roles: { tasks:['ROL-07'], calendar:['ROL-09'] }
};

// Skutek problemu („error”) → praktyka, która trafia w ten skutek.
const ERROR_BOOST = {
  inquiries: { lost:['INQ-04'] },
  copying: { complaint:['CPY-06','CPY-07'], payment:['CPY-04'] },
  invoices: { payment:['INV-03','INV-04'] },
  schedule: { lost:['SCH-01'], complaint:['SCH-06'] },
  status: { lost:['STA-03'], complaint:['STA-08'] }
};

const groupOf = team => team === 'solo' || team === '2-5' || team === '6-15' ? team : 'big';
const industryOf = industry => industry === 'other' ? 'services' : industry;

export function severity(scale = {}) {
  if (scale.frequency === 'several-daily' || scale.frequency === 'daily') return 'W';
  if (scale.frequency === 'weekly-several' && scale.error && scale.error !== 'none') return 'W';
  return 'N';
}

export function eligible(practice, profile) {
  return practice.sizes.includes(profile.team) && practice.industries.includes(profile.industry);
}

// profile: { team, industry, channels:[], problems:[{ id, frequency, error }] }
export function candidatesFor(problem, profile, limit = 4) {
  const m = MATRIX[problem.id];
  if (!m) return [];
  const level = severity(problem);
  const row = m[groupOf(profile.team)];
  const other = level === 'W' ? 'N' : 'W';
  const ordered = [
    ...(ERROR_BOOST[problem.id]?.[problem.error] || []),
    ...row[level],
    ...(profile.channels || []).flatMap(c => CHANNEL_BOOST[problem.id]?.[c] || []),
    ...(m.industry[industryOf(profile.industry)] || []),
    ...row[other]
  ];
  const out = [];
  for (const id of ordered) {
    const p = BY_ID.get(id);
    if (p && !out.includes(id) && eligible(p, profile)) out.push(id);
    if (out.length === limit) break;
  }
  if (out.length < 2) {
    for (const p of PRACTICES) {
      if (p.problem === problem.id && !out.includes(p.id) && eligible(p, profile)) out.push(p.id);
      if (out.length === limit) break;
    }
  }
  return out;
}

export function validProfile(profile) {
  if (!profile || typeof profile !== 'object') return false;
  if (!SIZES.includes(profile.team) || !INDUSTRIES.includes(profile.industry)) return false;
  if (!Array.isArray(profile.channels) || profile.channels.length > CHANNELS.length || !profile.channels.every(c => CHANNELS.includes(c))) return false;
  if (!Array.isArray(profile.problems) || profile.problems.length < 1 || profile.problems.length > 3) return false;
  const seen = new Set();
  return profile.problems.every(p => p && PROBLEM_IDS.includes(p.id) && !seen.has(p.id) && seen.add(p.id) &&
    FREQUENCIES.includes(p.frequency) &&
    (p.error === undefined || p.error === null || ['lost','complaint','payment','none'].includes(p.error)));
}

// Budowa profilu z odpowiedzi znormalizowanych przez diagnosis.mjs.
export function practiceProfile(answers) {
  return {
    team: answers.team, industry: answers.industry, channels: [...(answers.channels || [])],
    problems: answers.problems.map(id => ({ id, frequency: answers.scales?.[id]?.frequency, error: answers.scales?.[id]?.error ?? null }))
  };
}

// Kontrola krótkiego uzasadnienia pisanego przez AI.
const BRANDS = /\b(trello|asana|notion|clickup|monday|jira|slack|teams|hubspot|salesforce|pipedrive|airtable|zapier|chatgpt|google|microsoft|outlook|gmail|sap|comarch|optima|subiekt|wfirma|ifirma|fakturownia|allegro|amazon|shopify|woocommerce|baselinker|calendly|booksy)\b/i;
const SYSTEMS = /\b(crm|erp)\b/i;
const GENERIC = /(usprawnij|zoptymalizuj|optymalizac|wdróż system|wdrożenie systemu|kompleksow|holistyczn|transformacj|zwiększ efektywność|synergi|innowacyjn|najlepsze praktyki)/i;
const TEAM_WORDS = /(zesp[oó]ł|zespo[lł]|pracowni|współpracowni|kierowni|odpraw|dział)/i;
const GENDERED = /(łeś|łaś|łbyś|łabyś)(?![a-ząćęłńóśźż])|\b(sam|sama)(?![a-ząćęłńóśźż])/i;
const PROMISES = /(oszczędzisz|zaoszczędzisz|gwarant|na pewno|zawsze zadziała|podwoisz|zwiększysz sprzedaż)/i;

export function reasonProblems(text, profile) {
  const issues = [];
  if (typeof text !== 'string' || !text.trim()) return ['empty'];
  if (text.length > 240) issues.push('too_long');
  if (/\d|%|procent/i.test(text)) issues.push('numbers');
  if (BRANDS.test(text)) issues.push('brand');
  if (SYSTEMS.test(text) && !(profile.channels || []).includes('system')) issues.push('system');
  if (/excel/i.test(text) && !(profile.channels || []).includes('excel')) issues.push('excel');
  if (/(messenger|whatsapp|sms)/i.test(text) && !(profile.channels || []).includes('chat')) issues.push('chat');
  if (GENERIC.test(text)) issues.push('generic');
  if (PROMISES.test(text)) issues.push('promise');
  if (profile.team === 'solo' && TEAM_WORDS.test(text)) issues.push('team_word_for_solo');
  if (GENDERED.test(text)) issues.push('gendered');
  return issues;
}

export const BASED_ON_LABELS = {
  team: 'wielkość firmy', industry: 'branża', channels: 'gdzie trafiają informacje', absence: 'co by było pod Twoją nieobecność',
  history: 'wcześniejsze próby', barrier: 'co utrudnia zmianę', frequency: 'jak często to się zdarza', duration: 'ile trwa jeden przypadek', error: 'skutek problemu'
};

export { LEGAL_NOTE };
