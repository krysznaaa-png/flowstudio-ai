# FlowStudio AI

[![Testy FlowStudio AI](https://github.com/krysznaaa-png/flowstudio-ai/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/krysznaaa-png/flowstudio-ai/actions/workflows/tests.yml)

FlowStudio AI pomaga osobom prowadzącym małe firmy oszacować, ile czasu pochłaniają powtarzalne problemy, i ustalić, od którego usprawnienia zacząć.

[Otwórz aplikację](https://flowstudio.krystynakulakowska.pl/)

## Jak to działa

Użytkownik odpowiada na pytania o firmę i organizację pracy. Raport porządkuje priorytety, proponuje pierwszy krok i szacuje roczny koszt czasu tam, gdzie da się go obliczyć. Aplikację można też wypróbować na oznaczonym przykładzie fikcyjnym.

Termin rozmowy można umówić przez Cal.com z karty kontaktu w raporcie lub z ekranu potwierdzenia wysłania diagnozy.

```mermaid
flowchart TD
    Survey["Ankieta o firmie i organizacji pracy"] --> Report["Raport z priorytetami i pierwszymi krokami"]
    Report --> PDF["Pobranie PDF"]
    Report --> Email["Wysłanie raportu na własny e-mail"]
    Report --> Contact["Wybór priorytetu i prośba o rozmowę"]
```

## Architektura

```mermaid
flowchart TD
    Front["Statyczny front: HTML, CSS i JavaScript"]
    Front --> Storage["localStorage: zapis diagnozy"]
    Front --> Analytics["Vercel Web Analytics: statystyka odsłon"]
    Front --> API["Funkcje Vercel: analyze, starter-kit, send-report, status"]
    API -->|analyze i starter-kit| OpenAI["OpenAI"]
    API -->|send-report| Resend["Resend"]
```

Silnik reguł działa w przeglądarce. Przeglądarka generuje też PDF do pobrania. Serwerowy `send-report` przygotowuje załącznik i wysyła go przez Resend. Endpoint `status` informuje front o dostępności funkcji AI.

## Odpowiedzialne AI

- Reguły wyznaczają priorytety i liczą szacunki na podstawie odpowiedzi. Pełny raport jest dostępny przed wyborem funkcji AI.
- `analyze` dodaje wskazówki. `starter-kit` przygotowuje dla wybranego priorytetu tabelę CSV, wzór wiadomości i plan pięciu dni roboczych.
- Każde z tych wywołań ma własną, domyślnie odznaczoną zgodę i podgląd danych. Do OpenAI trafiają wybrane odpowiedzi, informacje z nich wynikające i tytuły priorytetów. Aplikacja pomija pola kontaktowe i dodatkową notatkę.
- Funkcje wywołują OpenAI z `store: false`, żądają odpowiedzi według schematu JSON i sprawdzają wynik po stronie serwera. Każdy z dwóch endpointów ma osobny limit pięciu prób z jednego IP na 15 minut, liczony w pamięci instancji.

## Bezpieczniki AI

- `/api/analyze` dobiera kandydatów z [katalogu praktyk](docs/KATALOG-PRAKTYK.md) dla każdego zgłoszonego problemu. Uwzględnia wielkość firmy, branżę, źródła informacji i nasilenie problemu. Pomija tytuły, które są już w raporcie.
- Model wybiera identyfikator z przekazanej listy i podaje krótkie uzasadnienie oraz klucze odpowiedzi. Serwer sprawdza każdą propozycję i pobiera z katalogu treść, sposób sprawdzenia efektu i źródło.
- Kiedy OpenAI jest niedostępne lub żadna propozycja nie przejdzie kontroli, aplikacja pokazuje praktyki z katalogu bez uzasadnienia modelu.
- `npm run eval:ai` sprawdza 15 fikcyjnych profili z prawdziwym OpenAI. Używa `OPENAI_API_KEY` z lokalnego środowiska. Ewaluacja działa poza CI.

## Prywatność i bezpieczeństwo

- Odpowiedzi i postęp diagnozy zapisują się w tej przeglądarce. Wysyłka do AI, wysyłka raportu na własny adres i przekazanie prośby o rozmowę mają oddzielne zgody i podgląd przekazywanych danych.
- Na stronie startowej przycisk „Usuń zapisaną diagnozę z tej przeglądarki” pozwala usunąć lokalny zapis diagnozy po potwierdzeniu.
- Strona [Prywatność](https://flowstudio.krystynakulakowska.pl/prywatnosc.html) opisuje cele wysyłki, odbiorców, okres przechowywania, prawa użytkownika oraz sposób usunięcia lokalnego zapisu.
- Vercel Web Analytics zbiera statystyki odwiedzin bez ciasteczek. Aplikacja przekazuje wirtualne adresy etapów bez parametrów, fragmentów, numeru pytania, odpowiedzi i danych formularzy. Skrypt Vercel może osobno zarejestrować adres strony odsyłającej, jeśli przeglądarka go udostępni.
- Konfiguracja wdrożenia ustawia nagłówki `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` i `Permissions-Policy`. Funkcje wysyłające dane weryfikują pochodzenie i rozmiar żądania oraz zgodę.

## Jakość

- [Testy silnika](tests/engine.test.mjs) obejmują 12 scenariuszy golden do porównania rankingu, godzin i kwot. Trzy przypadki są oznaczone jako `TODO`.
- [Testy katalogu](tests/ai-practices.test.mjs) sprawdzają dane praktyk, dobór dla ponad 20 000 profili i kontrolę uzasadnień.
- [Zestaw integracyjny i przeglądarkowy](tests/flowstudio-ai.test.cjs) sprawdza między innymi zgody, wskazówki i wysyłkę z atrapami usług, PDF, analitykę, politykę CSP, stronę prywatności i nawigację Wstecz/Dalej.
- [GitHub Actions](.github/workflows/tests.yml) uruchamia trzy zestawy dla pull requestów do `main` i zmian na tej gałęzi.
- Interfejs wspiera obsługę klawiaturą, widoczny fokus, przechodzenie fokusu po zmianie widoku i komunikaty dla czytników ekranu. Testy obejmują również układ przy szerokości 320 px.

## Uruchomienie lokalne i testy

Do podglądu statycznej aplikacji uruchom w katalogu głównym repozytorium serwer plików przez Python 3 i otwórz `http://localhost:8000`. Ten tryb pozwala przejść ankietę i wyświetlić raport. Funkcje serwerowe są dostępne w środowisku Vercel.

```sh
python3 -m http.server 8000 --directory FlowStudio-AI-Vercel
```

Do uruchomienia testów użyj Node.js 22, tak jak w CI. Zainstaluj też OpenSSL i `pdftotext` z pakietu Poppler. Poniższe polecenia wykonaj z katalogu głównego repozytorium.

```sh
npm ci --prefix FlowStudio-AI-Vercel
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
npm run test:engine
npm run test:ai
node --test tests/flowstudio-ai.test.cjs
```

Testy integracyjne korzystają z lokalnego serwera HTTPS i atrap OpenAI oraz Resend. Szczegóły pakietu startowego i jego zabezpieczeń są w [dokumentacji technicznej](docs/TECHNICZNE.md).

## Prezentacja aplikacji

[GIF]
