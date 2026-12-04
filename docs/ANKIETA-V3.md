# Ankieta v3 – specyfikacja zmian

Źródło: audyt „Ankieta diagnostyczna FlowStudio AI – audyt i poprawiona wersja pytań” (4 grudnia 2026). Ta specyfikacja poprawia prompt z audytu do faktycznych identyfikatorów w kodzie i do katalogu praktyk AI (`lib/ai-practices.mjs`), który jest już w main.

## Zasady

- Zachowuj obecne identyfikatory opcji wszędzie, gdzie znaczenie się nie zmienia. Zmieniają się wtedy tylko etykiety. Nowe identyfikatory są tylko dla nowych opcji i dla przedziałów czasu, których znaczenie się zmieniło.
- Identyfikatory bolączek zostają: `inquiries`, `copying`, `roles`, `invoices`, `schedule`, `visibility`, `status`, `owner`. Bolączki jakościowe zostają: `roles`, `visibility`, `owner`.
- Identyfikatory skutku zostają: `lost`, `complaint`, `payment`, `none`.
- Bez zmian: wzór godzin (razy w tygodniu × minuty × 48 / 60), przedział ±25%, stawka 100 zł/h, wagi skutku (40/25/15/0), reguła wysiłku (`tools = nobody` i bariera „nie wiem…”), CSP.
- Zwracanie się „per Ty”, zaimki wielką literą (Ty, Ci, Cię, Twój, Tobą), zwrotnie „swój”. Bez form ujawniających płeć („sam”, „zrobiłeś”, „wróciliśmy”).
- Kolejność opcji bolączek bez losowania (testy E2E i demo zależą od kolejności).
- Maksymalnie 18 pytań, jak teraz.

## Sekcja 1 „Twoja firma”

| Pytanie | Treść | Opcje (id → etykieta) |
|---|---|---|
| `team` | bez zmian; podpowiedź: „Licz też osoby, które stale współpracują z firmą, np. na umowie zlecenia lub B2B.” | bez zmian |
| `industry` | „Czym głównie zajmuje się firma?” Podpowiedź: „Wybierz to, co daje największą część przychodów.” | `services` Usługi · `trade` Handel w sklepie stacjonarnym lub hurt · `ecommerce` Sprzedaż internetowa · `production` Produkcja · `other` Coś innego |
| `adminHours` (zamiast `workload`) | „Ile godzin w typowym tygodniu zajmują Ci sprawy administracyjne i organizacyjne (maile, telefony, dokumenty, faktury, grafik)?” | `5` Do 5 godzin · `10` 6–10 godzin · `20` 11–20 godzin · `more` Ponad 20 godzin (wartości do obliczeń: 5 / 10 / 20 / 30) |

## Sekcja 2 „Co przeszkadza”

`problems`: „Co dziś najbardziej utrudnia pracę w Twojej firmie? Wybierz od 1 do 3.”

| id | Nowa etykieta | Uwagi |
|---|---|---|
| `inquiries` | Zapytania od klientów giną albo czekają za długo | |
| `copying` | Te same dane trzeba ręcznie przepisywać w kilku miejscach | |
| `roles` | Nie jest jasne, kto za co odpowiada | ukryte przy `team = solo` (jak teraz) |
| `invoices` | Faktury i rozliczenia zajmują za dużo czasu | |
| `schedule` | Grafik i terminy zleceń trzeba ciągle poprawiać | |
| `visibility` | Nie widać na bieżąco, jak idą wyniki firmy | |
| `status` | Klienci dopytują, na jakim etapie jest ich sprawa | |
| `owner` | Ważna wiedza jest tylko w głowie jednej osoby | **nowość:** ukryte przy `team = solo` |

`channels`: „Gdzie trafiają ważne informacje, np. zamówienia, ustalenia z klientami, terminy? Zaznacz wszystkie, które pasują.”

| id | Etykieta |
|---|---|
| `email` | E-mail |
| `chat` | Komunikatory i SMS-y (np. WhatsApp, Messenger) |
| `excel` | Arkusze kalkulacyjne (Excel, Arkusze Google) |
| `notebook` | Papier (zeszyt, kartki, segregator) |
| `calendar` (nowe) | Kalendarz (np. Google, Outlook) |
| `tasks` (nowe) | Narzędzie do zadań (np. Trello, Asana) |
| `system` | Program firmowy (np. CRM, program do faktur, system sklepu) |
| `memory` | Nigdzie – zostają tylko w pamięci |

Opcja `phone` znika.

`absence` (te same id `works`, `issues`, `stops`, `unknown`):
- zespół: „Co by się stało z firmą, gdyby Cię nie było przez dwa tygodnie, bez telefonu i internetu?” Działałaby normalnie · Działałaby, ale z problemami · Większość pracy by stanęła · Trudno powiedzieć – nie było takiej sytuacji
- solo: „Co by się stało, gdyby Cię nie było przez dwa tygodnie, bez telefonu i internetu?” Klienci i sprawy poczekaliby bez większych strat · Część spraw by przepadła albo się opóźniła · Firma by stanęła · Trudno powiedzieć – nie było takiej sytuacji

## Sekcja 3 „Ile to kosztuje”

Podpowiedź sekcji: „Myśl o typowym tygodniu pracy. Wystarczy przybliżenie.” Przy `team ≠ solo` pod pytaniem o częstotliwość: „Policz sytuacje w całej firmie, nie tylko własne.”

Usuń szablon z `{bolączka}`. Każdy wpis w `PROBLEMS` dostaje własne teksty `frequencyText`, `durationText`, `errorText` (bolączki jakościowe tylko `frequencyText`):

| id | Częstotliwość | Czas | Skutek |
|---|---|---|---|
| `inquiries` | Jak często zapytanie albo oferta ginie lub czeka za długo na odpowiedź? | Ile czasu zajmuje potem odszukanie takiej sprawy i nadrobienie zaległości? | Co najczęściej dzieje się z takim klientem? |
| `copying` | Jak często trzeba ręcznie przepisywać dane? | Ile czasu zajmuje jedno przepisywanie (np. jednego zamówienia albo dokumentu)? | Co się najczęściej dzieje, gdy przy przepisywaniu pojawi się błąd? |
| `roles` | Jak często zadanie przepada albo robią je dwie osoby, bo nie było jasne, kto za nie odpowiada? | – | – |
| `invoices` | Jak często trzeba zajmować się fakturami i rozliczeniami? | Ile czasu zajmuje to za jednym razem? | Co się najczęściej dzieje, gdy w fakturze albo rozliczeniu jest błąd lub opóźnienie? |
| `schedule` | Jak często trzeba poprawiać grafik albo przesuwać zlecenia? | Ile czasu zajmuje jedna taka zmiana, razem z telefonami i uzgodnieniami? | Co się najczęściej dzieje, gdy terminy się nie zgadzają? |
| `visibility` | Jak często trzeba podjąć decyzję (np. o cenach, zakupach, zatrudnieniu) bez aktualnych liczb? | – | – |
| `status` | Jak często klienci pytają, na jakim etapie jest ich sprawa? | Ile czasu zajmuje sprawdzenie i odpowiedź na jedno takie pytanie? | Co się najczęściej dzieje, gdy klient długo czeka na informację? |
| `owner` | Jak często praca czeka, bo tylko jedna osoba wie, jak coś zrobić? | – | – |

**Częstotliwość** (`frequencies` = razy w tygodniu, `qualitativeScores` = punkty):

| id | Etykieta | Razy/tydz. | Punkty |
|---|---|---|---|
| `several-daily` (nowe) | Kilka razy dziennie | 15 | 60 |
| `daily` | Mniej więcej raz dziennie | 5 | 50 |
| `weekly-several` | Kilka razy w tygodniu | 3 | 35 |
| `weekly` | Mniej więcej raz w tygodniu | 1 | 15 |
| `less-weekly` (nowe) | Rzadziej niż raz w tygodniu | 0.5 | 5 |

**Czas jednego razu** (`minutes`):

| id | Etykieta | Minuty |
|---|---|---|
| `5` | Do 5 minut | 3 |
| `15` | 6–15 minut | 10 |
| `30` (nowe) | 16–30 minut | 23 |
| `45` (nowe) | 31–60 minut | 45 |
| `90` (nowe) | 1–2 godziny | 90 |
| `150` (nowe) | Ponad 2 godziny | 150 |

Stare `60` i `more` przestają istnieć.

**Skutek** (id bez zmian): `lost` Klient rezygnuje albo odchodzi · `complaint` Klient się skarży albo składa reklamację · `payment` Pieniądze wpływają później · `none` Kończy się na straconym czasie.

Bez opcji „Nie wiem” przy częstotliwości i czasie.

## Sekcja 4 „Gotowość do zmian”

| Pytanie | Zespół | Solo |
|---|---|---|
| `tools` | „Kto w firmie zajmuje się komputerami i programami (np. instalacją, kontami, arkuszami)?” `me` Ja · `employee` Osoba z zespołu · `company` Firma zewnętrzna lub informatyk na zlecenie · `nobody` Nikt konkretny | „Kto pomaga Ci w sprawach komputerów i programów?” `me` Radzę sobie samodzielnie · `company` Firma zewnętrzna lub znajomy informatyk · `nobody` Nikt – często brakuje mi pomocy (`employee` ukryte) |
| `history` | „Czy firma próbowała już uporządkować którąś z wybranych spraw, np. nowym programem albo nowymi zasadami?” `works` Tak – coś działa, ale to nie wystarcza · `returned` Tak, ale po jakimś czasie wrócił stary sposób · `no` Nie, jeszcze nie | jak zespół |
| `barrier` | „Co najbardziej utrudnia Ci zajęcie się tymi sprawami?” `time` Brak czasu · `budget` Ograniczony budżet · `knowledge` Nie wiem, jakie rozwiązanie wybrać · `start` Nie wiem, od czego zacząć · `resistance` Zespół nie chce zmian | `resistance` ukryte |
| pole otwarte | „Czy coś jeszcze przeszkadza, a nie było tego na liście? (opcjonalnie)” podpowiedź bez zmian | jak zespół |

Formularz kontaktowy (id bez zmian): `expectations` – „Jakiej pomocy szukasz?” `advice` Wskazówek, co zrobić samodzielnie · `help` Wsparcia we wdrożeniu · `self` (odfiltrowana) Wdrożę samodzielnie. `timing` – `month` W ciągu miesiąca · `quarter` W ciągu 1–3 miesięcy · `looking` Na razie się rozglądam.

## Logika raportu

1. **adminHours, wszyscy:** jedno zdanie w raporcie: „Sprawy administracyjne zajmują Ci ok. X godzin tygodniowo. Wskazane problemy to szacunkowo Y godzin tygodniowo w całej firmie.” (Y = suma godzin rocznych / 48, zaokrąglona; dla „Ponad 20 godzin” X = „ponad 20”).
2. **adminHours, tylko `team = solo`:** jeśli Y > wartość adminHours (5/10/20/30), przeskaluj godziny wszystkich bolączek proporcjonalnie tak, by suma tygodniowa = adminHours. Pokaż notkę: „Szacunek ograniczono do czasu, który według Twojej odpowiedzi zajmują sprawy administracyjne.” Ranking liczony po przeskalowaniu.
3. **channels:** rekomendacja o jednym głównym miejscu zapisu (obecnie `email` + `excel`) pojawia się, gdy zaznaczono co najmniej 3 kanały ALBO `email` + `excel`. `memory` uruchamia tę samą rekomendację niezależności co `absence ∈ {stops, unknown}`, bez podwójnego liczenia.
4. **history = works:** dodaj zdanie „Zacznij od rozbudowy tego, co już działa.” Pozostałe reguły bez zmian.
5. W mailu i PDF zamiast `workload` jest `adminHours` (przez istniejące `answerRows`).
6. `aiInput`: w `context` dopisz „Czas na administrację: <etykieta adminHours>.”.

## Katalog praktyk AI

Zastąp `FlowStudio-AI-Vercel/lib/ai-practices.mjs` i `tests/ai-practices.test.mjs` plikami z paczki. Zmiany w katalogu: nowe `CHANNELS` (bez `phone`, z `calendar` i `tasks`), nowe `FREQUENCIES` (`several-daily`, `less-weekly`), `several-daily` liczy się jako duże nasilenie. Treść praktyk się nie zmienia.

## Migracja localStorage

`surveyRevision` 2 → 3, z użyciem istniejącego `migrateSurveyStep`. Migracja nie może rzucić wyjątku. Nieznane wartości usuń i zaloguj ostrzeżenie w konsoli.

| Pole | Migracja |
|---|---|
| `workload` | usuń; `adminHours` puste |
| `frequency` | id bez zmian (`daily`, `weekly-several`, `weekly`) |
| `duration` | `5` i `15` bez zmian; `60` i `more` usuń (pytanie wyświetli się ponownie bez domyślnej odpowiedzi) |
| `channels` | usuń `phone`; reszta bez zmian |
| `problems` | przy `team = solo` usuń `owner` i `roles` |
| `tools` | przy `team = solo` usuń `employee` |
| `barrier` | przy `team = solo` usuń `resistance` |
| pozostałe | id bez zmian |

Po migracji użytkownik wraca do pierwszego pytania bez odpowiedzi.

## Pozostałe miejsca

- `makeExample()` i przykład `?przyklad`: zamień `workload` na `adminHours` (np. `10`), `duration: '60'` na `'45'`.
- Demo na stronie głównej (`lib/app.mjs`): etykiety bolączek i częstotliwości importowane z `diagnosis.mjs`, bez duplikatów.
- `tests/golden/*.json`: zaktualizuj świadomie do nowych id. W opisie PR podaj dla każdego pliku stary i nowy wynik (godziny, kwota, kolejność priorytetów).

## Testy

1. Wzór: `several-daily` × `15` = 120 h/rok; `less-weekly` × `150` = 60 h/rok.
2. Limit adminHours przy solo (przeskalowanie i notka) i brak limitu przy zespole.
3. Migracja z rewizji 2 (wszystkie wiersze tabeli migracji, w tym nieznane wartości).
4. Ukrywanie przy solo: `roles`, `owner`, `tools.employee`, `barrier.resistance`, wariant tekstów `absence` i `tools`.
5. Żadna treść pytania, podpowiedź ani etykieta opcji (`QUESTIONS`, `PROBLEMS`, warianty solo) nie zawiera `{bolączka}`, „ogarnia”, „lądują”, „rozjeżdżają”, „wróciliśmy” ani samodzielnego słowa „sam”.
6. `npm run test:ai` – katalog z nowymi id (paczka zawiera gotowy test).
7. Wszystkie dotychczasowe testy E2E po dostosowaniu do nowych etykiet.
