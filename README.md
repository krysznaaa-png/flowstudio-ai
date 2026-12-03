## Testy

[![Testy FlowStudio AI](https://github.com/krysznaaa-png/flowstudio-ai/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/krysznaaa-png/flowstudio-ai/actions/workflows/tests.yml)

W katalogu głównym repozytorium uruchom `npm run test:engine` (Node.js 18 lub nowszy).

Testy potwierdzają zgodność rankingu, godzin i kwot z 12 zapisanymi wynikami oraz sprawdzają podstawowe reguły silnika, w tym walidację stawki i obsługę działalności jednoosobowej.

## Pakiet startowy (AI)

Pakiet dla wybranego priorytetu obejmuje tabelę CSV z oznaczonymi przykładami, wzór wiadomości i plan pięciu dni roboczych do pobrania jako plik kalendarza. Przed wysyłką aplikacja pokazuje dane i wymaga osobnej, domyślnie odznaczonej zgody. Do OpenAI przekazywane są wybrane odpowiedzi i tytuły priorytetów. Pakiet pozostaje w otwartym raporcie i nie trafia do PDF-u ani wiadomości e-mail.

Endpoint `/api/starter-kit` przyjmuje wyłącznie żądania POST z tej samej witryny przez HTTPS, z nagłówkiem `X-FlowStudio-Request: 1`, ograniczonym rozmiarem JSON i zgodą `consent: true`. Ma osobny limit pięciu prób z jednego IP na 15 minut w pamięci instancji. Serwer wywołuje `gpt-4.1-mini` z `store: false` i limitem 35 sekund. Sprawdza strukturę odpowiedzi, w tym długości tekstów, liczbę komórek w wierszach oraz kolejność pięciu dni. Dostępność funkcji zależy od `OPENAI_API_KEY`, tak jak przy wskazówkach AI.
