# Poprawki po ankiecie v3 (v3.1)

Przegląd `main` 403ddad: wszystkie testy przechodzą (38 / 6 / 21), migracja v2→v3, limit dla firmy jednoosobowej, reguły kanałów i uzupełnianie wskazówek AI działają zgodnie ze specyfikacją. Poniżej zostały cztery poprawki.

## 1. Katalog praktyk: formy ujawniające płeć

Zastąp bez zmian pliki z paczki:
- `FlowStudio-AI-Vercel/lib/ai-practices.mjs`
- `tests/ai-practices.test.mjs`
- `docs/KATALOG-PRAKTYK.md`

Zmiany w katalogu:
- treść: „Gdy prowadzisz firmę sam” → „W firmie jednoosobowej”, „odpowiedziałeś” → „padła odpowiedź”, „czekałeś”, „pobrałeś”, „zajmowałeś” → formy bezosobowe, „niech zrobi sam” → „niech zrobi samodzielnie”;
- `reasonProblems` odrzuca uzasadnienie AI z formą ujawniającą płeć (`gendered`);
- `CATALOG_VERSION` = `2026-12-04-ankieta-v3-1`;
- nowy test pilnuje, żeby żadna praktyka nie zawierała takich form (7 testów katalogu).

Sprawdzone lokalnie: 38 / 7 / 21 testów przechodzi z nowymi plikami.

## 2. Zdanie o czasie administracyjnym w raporcie (`adminTimeSummary`, `lib/diagnosis.mjs`)

Obecnie: „Sprawy administracyjne zajmują Ci ok. 10 godzin tygodniowo. Wskazane problemy to szacunkowo 4 godzin tygodniowo w całej firmie.”

Problemy: „4 godzin” to błąd odmiany; odpowiedź „6–10 godzin” jest pokazywana jako „ok. 10”; przy firmie jednoosobowej „w całej firmie” brzmi dziwnie; przy bardzo małych wartościach wychodzi „0 godzin”.

Nowe zasady:
- Pierwsze zdanie używa przedziału z odpowiedzi: `5` → „do 5 godzin”, `10` → „6–10 godzin”, `20` → „11–20 godzin”, `more` → „ponad 20 godzin”. Wzór: „Sprawy administracyjne zajmują Ci <przedział> tygodniowo.”
- Drugie zdanie: Y = totalHours / 48.
  - Y < 1 → „mniej niż godzinę”.
  - W pozostałych przypadkach n = Math.round(Y) z odmianą: 1 → „1 godzina”; końcówka 2–4 (poza 12–14) → „n godziny”; pozostałe → „n godzin”.
  - Zespół: „Wskazane problemy to szacunkowo <wartość> tygodniowo w całej firmie.”
  - Solo: „Wskazane problemy to szacunkowo <wartość> tygodniowo.”
- Dodaj eksportowaną funkcję pomocniczą `hoursPhrase(n)` i testy: 0.4 → „mniej niż godzinę”, 1 → „1 godzina”, 4 → „4 godziny”, 5 → „5 godzin”, 12 → „12 godzin”, 22 → „22 godziny”.

## 3. Ostrzeżenie o nierealnym szacunku (tylko `team = 2-5`)

Przy nowych skalach firma 2–5-osobowa może dostać np. 5400 godzin rocznie (ponad dwa pełne etaty na same problemy). Nie obcinaj wyniku. Gdy `team === '2-5'` i totalHours / 48 > 40, pokaż pod szacunkiem notkę:

„Szacunek przekracza pełny etat tygodniowo. Sprawdź, czy odpowiedzi o częstotliwości i czasie dotyczą całej firmy, a nie sumy wszystkich spraw.”

Eksportuj tekst jako stałą (jak `cappedTimeNote`). Pole `report.implausible` (boolean). Test: 2–5 z trzema problemami „kilka razy dziennie” × „ponad 2 godziny” → `implausible === true`; ten sam profil dla 6–15 → `false`.

## 4. Teksty z formami ujawniającymi płeć poza katalogiem

- `lib/app.mjs`, FAQ na stronie startowej: „Wdrażasz pierwszy krok sam albo prosisz…” → „Wdrażasz pierwszy krok samodzielnie albo prosisz…”.
- `api/analyze.js` i `api/starter-kit.js`: dopisz do instrukcji modelu zdanie „Nie używaj form ujawniających płeć adresata, np. „zrobiłeś”, „sam”; pisz bezosobowo lub w czasie teraźniejszym.”
- Przeszukaj `lib/`, `api/`, `index.html`, `prywatnosc.html` pod kątem form 2. osoby czasu przeszłego (`-łeś`, `-łaś`) i „sam/sama” w zwrotach do użytkownika. Popraw tylko zwroty do użytkownika. Wypisz w PR listę zmian.

## Testy

Wszystkie trzy zestawy (`test:engine`, `test:ai`, `flowstudio-ai.test.cjs`) muszą przejść. Golden: zmiana dotyczy tylko tekstu i nowego pola `implausible`. Godziny, kwoty i kolejność priorytetów mają zostać bez zmian.
