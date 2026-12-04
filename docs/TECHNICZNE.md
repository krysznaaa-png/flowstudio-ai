## Testy

[![Testy FlowStudio AI](https://github.com/krysznaaa-png/flowstudio-ai/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/krysznaaa-png/flowstudio-ai/actions/workflows/tests.yml)

W katalogu głównym repozytorium uruchom `npm run test:engine` (Node.js 18 lub nowszy).

Testy potwierdzają zgodność rankingu, godzin i kwot z 12 zapisanymi wynikami oraz sprawdzają podstawowe reguły silnika, w tym walidację stawki i obsługę działalności jednoosobowej.

## Pakiet startowy (AI)

Pakiet dla wybranego priorytetu obejmuje tabelę CSV z oznaczonymi przykładami, wzór wiadomości i plan pięciu dni roboczych do pobrania jako plik kalendarza. Przed wysyłką aplikacja pokazuje dane i wymaga osobnej, domyślnie odznaczonej zgody. Do OpenAI przekazywane są wybrane odpowiedzi i tytuły priorytetów. Pakiet pozostaje w otwartym raporcie i nie trafia do PDF-u ani wiadomości e-mail.

Endpoint `/api/starter-kit` przyjmuje wyłącznie żądania POST z tej samej witryny przez HTTPS, z nagłówkiem `X-FlowStudio-Request: 1`, ograniczonym rozmiarem JSON i zgodą `consent: true`. Ma osobny limit pięciu prób z jednego IP na 15 minut w pamięci instancji. Serwer wywołuje `gpt-4.1-mini` z `store: false`, temperaturą 0,2 i limitem 35 sekund. Sprawdza strukturę odpowiedzi, w tym długości tekstów, liczbę komórek w wierszach oraz kolejność pięciu dni. Dostępność pakietu zależy od `OPENAI_API_KEY`.

## Bezpieczniki AI

`/api/analyze` używa tego samego modelu, temperatury i czasu oczekiwania co pakiet startowy. Serwer sprawdza profil i przypisuje problemy do kroków w kolejności ankiety. Z [katalogu praktyk](KATALOG-PRAKTYK.md) wybiera kandydatów według odpowiedzi i usuwa tytuły obecne w priorytetach raportu.

Model dostaje dotychczasowy kontekst oraz identyfikator, tytuł, akcję i warunek pominięcia każdego kandydata. Serwer ocenia każdą propozycję osobno. Sprawdza dopasowanie identyfikatora do kroku, unikalność, reguły uzasadnień i klucze odpowiedzi. Tytuł, działanie, sposób sprawdzenia efektu, źródło oraz ewentualne zastrzeżenie prawne pochodzą z katalogu. Zwraca maksymalnie trzy propozycje.

Brak klucza, błąd OpenAI, przekroczony czas, błędna odpowiedź lub brak zaakceptowanych propozycji powoduje zwrot pierwszego dostępnego kandydata dla każdego kroku w trybie `catalog` i status `200`. Limity i walidacja żądania nadal obowiązują.

`npm run test:ai` sprawdza katalog i reguły doboru. `npm run eval:ai` wykonuje 15 fikcyjnych prób przez tę samą logikę doboru i kontroli co `/api/analyze`. Raportuje zaakceptowane praktyki, uzasadnienia, wyniki `reasonProblems` i liczbę odrzuconych propozycji. Wymaga `OPENAI_API_KEY` w lokalnym środowisku i działa poza CI.
