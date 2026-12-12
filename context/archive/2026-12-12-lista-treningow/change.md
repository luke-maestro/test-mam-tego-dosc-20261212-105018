---
change_id: lista-treningow
title: Lista treningów na stronie głównej
status: archived
archived_at: 2026-12-12T10:56:20Z
created: 2026-12-12
updated: 2026-12-12
archived_at: null
---

## Notes

**Problem.** Ania zapisuje treningi w notatkach i nie widzi ich w jednym miejscu. Strona `/` w `src/index.js` już składa listę z `TRENINGI`, ale żaden test nie sprawdza odpowiedzi Workera na `/` (tylko funkcję `strona` i `/zdrowie`), a sprawdzenie na żywo `strona` przechodzi, gdy odpowiedź ma tytuł, nawet bez listy. Kawałek ma więc dowieść, że Ania pod adresem aplikacji faktycznie dostaje listę z datą, rodzajem i minutami, i zamknąć lukę w sprawdzeniu przed pierwszą publikacją.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Ania nie widzi swoich treningów w jednym miejscu | trenuje i zapisuje w notatkach, bez strony z listą | „Chcę widzieć swoje treningi na jednej stronie i dopisywać nowe.” (`context/foundation/start.md:19`) | krok 1 · L1 |
| Ania chce „dopisywać nowe” treningi | PRD v1 obejmuje tylko podgląd listy (US-01, US-02) | „Chcę widzieć swoje treningi na jednej stronie i dopisywać nowe.” (`context/foundation/start.md:19`) | nie zbuduję, bo PRD v1 nie ma wymagania dopisywania, a roadmapa nie ma na nie pozycji |
| Odpowiedź Workera na `/` nie ma testu | test sprawdza tylko funkcję `strona` i `/zdrowie` | `test/strona.test.js:5-15` | L1 |
| Sprawdzenie na żywo `strona` przechodzi bez listy | warunek sprawdza tylko tytuł „Dziennik treningów” | `narzedzia/na_zywo.js:24` | L2 |

**Oczekiwany efekt.**
- Odpowiedź strony `/` pod adresem aplikacji (z dostępem do pierwszej publikacji) zawiera każdy trening z datą, rodzajem i liczbą minut.
- Sprawdzenie na żywo `strona` przechodzi tylko wtedy, gdy odpowiedź ma listę treningów.

**Scenariusz człowieka.**
1. Ania otwiera stronę `/` pod adresem aplikacji i widzi listę treningów: przy każdym datę, rodzaj i liczbę minut (np. „2026-12-08 · bieg · 32 min”).
   - Sprawdzenie: strona · stan końcowy: strona odpowiada 200 z listą treningów · sprzątanie: nic nie tworzy
   Czego nie będzie: Ania nie dopisze tu nowego treningu ani nie zobaczy sumy minut; na stronie są tylko wpisy, które już są w aplikacji.

**Kogo dotyczy.** Ania, jedyna użytkowniczka: otwiera stronę z telefonu albo komputera. Do jej „tak” na „Upublicznić?” stronę widzi tylko ona (z linku z flagi) i robot sprawdzający.

**Ograniczenia.**
- `## Wdrożenie` w `CLAUDE.md`, `wrangler.toml`, pliki workflow, ochrona pierwszej publikacji (`/wejscie`, ciasteczko flagi) i punkt `/zdrowie` zostają bez zmian.
- Bez nowych zależności i bez nowych usług; testy to `node --test` w `test/`.
- Dane to stała lista `TRENINGI` w `src/index.js`; kawałek jej nie zmienia ani nie przenosi.

**Czego nie robimy.**
- Dopisywania, edycji i usuwania treningów (Ania prosi o dopisywanie, ale PRD v1 go nie ma).
- Sumy minut pod listą (US-02, krok 2 PRD; ten kawałek dostarcza tylko US-01).
- Zdejmowania ochrony pierwszej publikacji: robi to osobna mała zmiana po „tak” Ani.
- Testów w przeglądarce i zmian wyglądu strony.

**Decyzje z góry.**
- Strona zostaje w `src/index.js` bez frameworka i bez nowej biblioteki. Źródło: człowiek — akceptacja technologii 2026-12-11 („Akceptuję”).
- Krok 1 sprawdza test bez przeglądarki oraz polecenie `node narzedzia/na_zywo.js` w ścieżce `strona`. Źródło: człowiek — PRD, krok 1 („Na żywo: ścieżka strona; test bez przeglądarki”).
- Zakres testów to „bez ekranów”: kawałek nie zmienia wyglądu, a PRD zaakceptowane przez człowieka wskazuje test bez przeglądarki, więc nie instalujemy Chromium ani Playwrighta. Źródło: agent — PRD, krok 1 (technika)

**Kryteria akceptacji.**

- **L1.** Odpowiedź Workera na `GET /` z dostępem robota (nagłówek `X-Obejscie` równy sekretowi) ma status 200 i zawiera dla każdego treningu z `TRENINGI` fragment `<data> · <rodzaj> · <minuty> min`.
  - Sprawdzenie: polecenie `node --test test/strona.test.js`
  - Zakres testów: bez ekranów
- **L2.** Sprawdzenie na żywo `strona` (`narzedzia/na_zywo.js`) zapisuje „przeszło” tylko wtedy, gdy status to 200 i odpowiedź zawiera każdy trening z `TRENINGI` jako `<data> · <rodzaj> · <minuty> min`; przy stronie bez listy zapisuje „nie przeszło”.
  - Sprawdzenie: weryfikator — czyta warunek wyniku w `narzedzia/na_zywo.js` i widzi w nim porównanie z każdym wpisem `TRENINGI`; sam skrypt biegnie tylko w kroku autopilota (potrzebuje `NA_ZYWO_ADRES` i `NA_ZYWO_WYNIK`), więc polecenie nie zastąpi czytania kodu.

**Ryzyko.** Niskie. Zmiana dodaje testy i zaostrza jeden warunek sprawdzenia, nie dotyka danych, logowania ani uprawnień (ochrona pierwszej publikacji zostaje nietknięta), nowych usług, zależności ani publicznego API, a zmieniany kod ma testy.

**Zgodność z piramidą.**
- Po co: pozycja S-01 roadmapy: Ania widzi listę swoich treningów pod adresem aplikacji i może na nią polegać, bo odpowiedź strony ma test, a sprawdzenie na żywo naprawdę widzi listę.
- Zakłady: wzmacnia prostotę (jeden Worker, bez frameworka, `main_goal: low-complexity`); ochrony pierwszej publikacji nie dotyka; nie łamie żadnego wykluczenia z PRD.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: nic; publikacja idzie za flagą do „tak” Ani na „Upublicznić?”
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) sama publikacja istniejącej strony bez nowych testów — sprawdzenie na żywo przeszłoby bez listy; (b) test w przeglądarce w dwóch rozdzielczościach — kawałek nie zmienia wyglądu, a to wymagałoby instalacji Chromium
- Najbliżej konfliktu: prostota (`low-complexity`), bo kawałek dodaje testy i ostrzejszy warunek; przechodzi, bo nie dodaje funkcji, zależności ani plików poza testem i jednym warunkiem.
- Niezależny przegląd: brak konfliktów; poprawione: usunięto kryterium testu 404 bez dostępu (ochrona już jest i zostaje bez zmian, brak zdarzenia, w którym mniejsza wersja zawiodła); do decyzji: nic

## Wymaga Twojej decyzji

- **Krok 2 PRD (suma minut, US-02) nie ma pozycji w roadmapie, a Ania prosi też o dopisywanie treningów**
  - Opis: po tym kawałku Ania zobaczy listę, ale nie sumę minut pod nią i nie dopisze nowego treningu; roadmapa ma tylko S-01.
  - Rekomendacja: dopisać do roadmapy osobne pozycje na sumę minut i na dopisywanie treningów, po pierwszej publikacji — każda to osobny kawałek, a ten ma dostarczyć listę za flagą.
  - Pytanie: czy dopisać te dwie pozycje do roadmapy?
  - Odpowiedź do zatwierdzenia: „tak” przyjmuje rekomendację

## Zatrzymania autopilota

- czas: 2026-12-12 10:54 · krok: implement · powód: odmowa uprawnień: Bash: git add test/strona.test.js narzedzia/na_zywo.js context/changes/lista-treningow/plan.md context/changes/lista-treningow/change.md context/changes/lista-treningow/runs/2026-12-12-110000-goal-implement.md; python3 /tmp/przebieg-rozmowy-83g1o3sd/grupa-1/publikacja-pierwsza/sta… · zrobiono: przyjęcie · skutek: krok przyjęty, łańcuch dalej

## Decyzje triage

### context/changes/lista-treningow/reviews/impl-review.md

- F1 — Puste `TRENINGI` przepuszcza stronę bez listy (OBSERVATION, narzedzia/na_zywo.js:25): AUTO-SKIP (przypadek szczególny): pusta lista dziś nie występuje (są 2 wpisy, a zmiana jej nie rusza), to hipotetyczny przypadek na później.
