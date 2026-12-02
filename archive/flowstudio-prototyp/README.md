# FlowStudio AI — działający szkielet backendu AI dla Vercel

## Co znajduje się w projekcie

- `public/index.html` — Twoja istniejąca aplikacja z podłączeniem do nowego backendu. Zachowuje tryb demonstracyjny offline.
- `api/status.js` — sprawdza, czy serwer ma skonfigurowany klucz API (`GET /api/status`). **Nie testuje ważności klucza.**
- `api/analyze.js` — przyjmuje opis procesu po zgodzie użytkownika, weryfikuje dane i kontaktuje się z modelem AI (`POST /api/analyze`).
- `lib/system-prompt.js` — instrukcja konsultanta biznesowego.
- `lib/plan-schema.js` — prosty schemat planu, kontrola ID kroków i brakujących danych.
- `lib/openai.js` — OpenAI Responses API + Structured Outputs. Nie przechowuje klucza w przeglądarce.
- `tests/` — testy API na mockach i scenariusze przeglądarkowe z symulowaną odpowiedzią AI.

## Uruchomienie na Vercel (zalecane)

1. Rozpakuj projekt i dodaj cały jego katalog do **osobnego repozytorium GitHub**, np. `flowstudio-ai`. Nie podmieniaj plików w istniejącym projekcie `strefa-mvp`.
2. W [vercel.com/new](https://vercel.com/new) wybierz **Add New Project → Import Git Repository** i wskaż repozytorium `flowstudio-ai`.
3. Ustaw `Framework Preset` na **Other**, a katalog główny projektu na katalog zawierający `api`, `public`, `vercel.json` oraz `package.json`. Nie ustawiaj osobnego Output Directory bez potrzeby.
4. W panelu projektu Vercel → **Settings → Environment Variables** dodaj `OPENAI_API_KEY` (wartość klucza z https://platform.openai.com/api-keys). Opcjonalnie dodaj `OPENAI_MODEL` = `gpt-4o-mini`. Nie wklejaj klucza w GitHub, HTML ani do rozmowy.
5. Skonfiguruj rozliczanie i limity wydatków OpenAI API. Zapisz zmienne i wykonaj nowe wdrożenie (`Redeploy`), aby funkcje dostały nową konfigurację.
6. Otwórz URL Vercel i sprawdź `/api/status`. Powinno zwrócić `{"enabled":true,...}` (to tylko informacja, że klucz jest ustawiony, nie jego test). Na stronie wybierz **Przeanalizuj proces w mojej firmie**. Tryb AI może zostać wybrany automatycznie po wykryciu backendu; można też wybrać go ręcznie na ekranie Diagnoza lub AS-IS.
7. Przejdź do TO-BE, kliknij **Przejrzyj dane i uruchom AI**, zaakceptuj zakres danych i sprawdź wynik. Wyróżnione bloki powinny odpowiadać konkretnym proponowanym zmianom. Raport pozostaje wstępną analizą.

**Ważne:** otwarcie samego `public/index.html` przez dwuklik (`file://`) NIE uruchomi backendu i korzysta tylko z lokalnego demo. Aplikacja i API muszą znajdować się pod tym samym adresem HTTPS.

## Testowanie

Node.js 20+:

```bash
npm test
```

Lokalne uruchomienie z Vercel CLI (wymaga podłączenia do konta Vercel):

```bash
npx vercel dev
```

Przeglądarkowe testy z mockami (na maszynie z Pythonem, Playwright i Chromium):

```bash
python tests/browser_flow.py
```

Na potrzeby testów przeglądarkowych w odizolowanym środowisku użyto symulacji origin HTTPS i endpointów; to nie są testy rzeczywistej usługi OpenAI.

## Jak rozpoznać przyczynę błędu

- `/api/status` → 404: backend nie został wdrożony lub repozytorium ma błędny Root Directory.
- `/api/status` → `enabled:false`: brakuje `OPENAI_API_KEY` w zmiennych środowiskowych Vercel dla tego środowiska albo nie wdrożono ponownie projektu.
- `/api/analyze` → 400/422: nieprawidłowe dane lub brak zgody.
- `/api/analyze` → 429: limit wywołań lub dostawcy.
- `/api/analyze` → 502: odpowiedź modelu lub błąd OpenAI; sprawdź logi Vercel **bez wypisywania prywatnych danych**.
- `/api/analyze` → 504: upłynął czas analizy.
- Aplikacja pokazuje stare TO-BE: zweryfikuj, czy otwierasz nowy adres Vercel, nie stary lokalny plik, oraz czy nie oglądasz wcześniej zapisanej diagnozy. Zaktualizuj propozycję po zmianie AS-IS.

## Bezpieczeństwo i ograniczenia wersji

- Klucz API pozostaje na serwerze; model otrzymuje opis po zaznaczeniu zgody, a nie automatycznie podczas pisania.
- Wysyłka korzysta z `store:false`. Publiczne użytkowanie wymaga własnych zasad prywatności i właściwej informacji o przetwarzaniu danych.
- Aplikacja usuwa typowe adresy e-mail i numery telefonów, ale NIE gwarantuje automatycznego usunięcia wszystkich danych osobowych z opisów.
- Wbudowany limit liczby żądań działa **tylko w jednej instancji funkcji** i **nie jest zabezpieczeniem produkcyjnym** dla publicznej aplikacji. Przed publikacją dla klientów włącz Vercel WAF / rate limiting ze współdzielonym magazynem (np. Redis/Upstash), ochronę przed automatycznymi wywołaniami i limity kosztów API.
- Formularz Kontakt nadal jest **demonstracyjny** i nie wysyła wiadomości. To osobny etap.
- Model generuje wstępne propozycje. Nie sprawdzono rzeczywistej dostępności integracji, kosztów i skuteczności. TO-BE wymaga weryfikacji przez przedsiębiorcę.
- Nie przeprowadzono testu połączenia z **rzeczywistym** OpenAI API: w środowisku budowania nie było klucza API ani dostępu do konta rozliczeniowego. Testy serwera i UI wykorzystują mocki.

- Pierwsze wdrożenie FlowStudio AI
