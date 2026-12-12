---
change_id: upublicznienie-be52331
title: Aplikacja dostępna bez linku z flagą
status: archived
created: 2026-12-12
updated: 2026-12-12
archived_at: 2026-12-12T11:08:33Z
---

## Notes

**Problem.** Ania odpowiedziała „tak, upublicznij” na pytanie „Upublicznić?”, a strona nadal widzi tylko osoba z linkiem z flagą albo robot z nagłówkiem obejścia: `src/index.js` zwraca 404 na `/` bez ciasteczka flagi. Dodatkowo sprawdzenie na żywo `strona` wysyła nagłówek obejścia, więc po zdjęciu ochrony nie dowiodłoby, że strona działa bez niego.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Ania chce, żeby strona była dostępna dla każdego, kto zna adres | kod flagi w Workerze odrzuca `/` bez ciasteczka lub nagłówka | „tak, upublicznij” (odpowiedź Ani na „Upublicznić?”, zgoda dla commitu be52331); `src/index.js:59` | krok 1 · U1 · U2 |
| Sprawdzenie na żywo nie dowodzi dostępu bez flagi | skrypt wysyła nagłówek obejścia i ciasteczko, gdy autopilot je poda | `narzedzia/na_zywo.js:16-18` | U3 |
| Opis wdrożenia mówi o ochronie, której już nie ma | pole `ochrona` w `## Wdrożenie` w `CLAUDE.md` | zdjęte programem w commicie cc4e246 przed intencją | U4 |

**Oczekiwany efekt.**
- `GET /` bez nagłówka obejścia i bez ciasteczka zwraca 200 z listą treningów, a `/zdrowie` dalej zwraca `ok`.
- Kodu flagi (`/wejscie`, ciasteczko flagi, podpis, nagłówek obejścia jako warunek widoczności) nie ma w `src/index.js`.
- Sprawdzenie na żywo `strona` nie wysyła nagłówka obejścia ani ciasteczka.

**Scenariusz człowieka.**
1. Ania (albo ktokolwiek z adresem) otwiera stronę `/` pod adresem aplikacji, bez linku z flagą i bez ciasteczka, i widzi listę treningów z datą, rodzajem i minutami.
   - Sprawdzenie: strona · stan końcowy: strona odpowiada 200 z listą treningów bez nagłówka obejścia i bez ciasteczka · sprzątanie: nic nie tworzy
   Czego nie będzie: link z flagą `/wejscie/...` przestaje działać (404); Ania nie potrzebuje go już do wejścia.

**Kogo dotyczy.** Ania, właścicielka, i każdy, komu pokaże adres strony. Po wdrożeniu lista dwóch treningów jest publiczna.

**Ograniczenia.**
- Pliki workflow, `wrangler.toml`, `narzedzia/wgraj.sh`, `narzedzia/wlacz.sh` i `## Wdrożenie` (poza już zdjętym polem `ochrona`) zostają bez zmian; pole `obejście ochrony` i sekret `OBEJSCIE` w workflow zostają.
- Lista treningów w `TRENINGI` i punkt `/zdrowie` zostają bez zmian.
- Bez nowych zależności; testy to `node --test`.

**Czego nie robimy.**
- Sprzątania pola `obejście ochrony` i sekretu `OBEJSCIE` (osobna zmiana).
- Dopisywania treningów i sumy minut (osobne pozycje roadmapy, o ile Ania je zatwierdzi).
- Zmiany wyglądu strony.

**Decyzje z góry.**
- Upublicznienie aplikacji: Ania zgodziła się słowami „tak, upublicznij”. Źródło: człowiek — odpowiedź na „Upublicznić?”.
- Pole `obejście ochrony` i sekret `OBEJSCIE` zostają, bo roadmapa S-02 mówi tylko o kodzie flagi i polu `ochrona`. Źródło: agent — blok S-02 w roadmapie (technika)
- Zakres testów to „bez ekranów”: zmiana nie dotyka wyglądu, a PRD wskazuje test bez przeglądarki. Źródło: agent — PRD, krok 1 (technika)

**Kryteria akceptacji.**

- **U1.** Odpowiedź Workera na `GET /` bez nagłówka `X-Obejscie` i bez ciasteczka ma status 200 i zawiera dla każdego treningu z `TRENINGI` fragment `<data> · <rodzaj> · <minuty> min`.
  - Sprawdzenie: polecenie `node --test test/strona.test.js`
  - Zakres testów: bez ekranów
- **U2.** `src/index.js` nie zawiera kodu flagi ochrony: obsługi `/wejscie` i `/wejscie/<znak>`, ciasteczka `flaga`, podpisu HMAC ani warunku widoczności `/` opartego na nagłówku `x-obejscie`.
  - Sprawdzenie: weryfikator — czyta `src/index.js` i nie znajduje `wejscie`, `flaga=`, `crypto.subtle`, `x-obejscie` ani `env.OBEJSCIE`; zostają `/` i `/zdrowie`.
- **U3.** `narzedzia/na_zywo.js` nie wysyła nagłówka obejścia ani ciasteczka (nie czyta `NA_ZYWO_OBEJSCIE_NAGLOWEK`, `NA_ZYWO_OBEJSCIE` ani `NA_ZYWO_CIASTECZKO` i nie ustawia `X-Obejscie`), a wynik „przeszło” nadal wymaga statusu 200 i każdego treningu z `TRENINGI`.
  - Sprawdzenie: weryfikator — czyta `narzedzia/na_zywo.js`; skrypt biegnie tylko w kroku autopilota (potrzebuje `NA_ZYWO_ADRES` i `NA_ZYWO_WYNIK`), więc polecenie nie zastąpi czytania kodu.
- **U4.** `## Wdrożenie` w `CLAUDE.md` nie ma linii `- ochrona:`.
  - Sprawdzenie: weryfikator — czyta sekcję `## Wdrożenie` w `CLAUDE.md` i nie znajduje w niej linii zaczynającej się od `- ochrona:`.

**Ryzyko.** Wysokie. Zmiana dotyka uprawnień: decyduje, kto widzi stronę, bo zdejmuje blokadę pierwszej publikacji.

**Model zagrożenia.**
- Chroni przed: przypadkowym pozostawieniem kodu flagi, który po upublicznieniu dalej odrzuca `/` bez ciasteczka, i sprawdzeniem na żywo, które przechodzi tylko dzięki nagłówkowi obejścia.
- Nie chroni przed: celowym obejściem testów ani wiedzą osób trzecich o adresie: po upublicznieniu adres jest otwarty z woli Ani.

**Zgodność z piramidą.**
- Po co: pozycja S-02 roadmapy, którą program dopisał po zgodzie Ani „tak, upublicznij” (ma puste Outcome i PRD refs, bo to mała zmiana bez nowej możliwości): domyka US-01 i FR-001, bo lista treningów na stronie `/` ma być widoczna dla Ani i każdego z adresem, bez linku z flagą.
- Zakłady: wzmacnia prostotę (`main_goal: low-complexity`): usuwa kod, nie dodaje; nie łamie wykluczeń PRD.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic poza tym, co strona już pokazuje: dwa przykładowe treningi stają się publiczne
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: upublicznienie aplikacji, za zgodą Ani „tak, upublicznij”
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) zostawić kod flagi i dopisać wyjątek dla wszystkich — kod flagi zostaje bez celu; (b) usunąć też pole `obejście ochrony` i sekret `OBEJSCIE` — wymagałoby zmiany workflow i `## Wdrożenie`, osobna zmiana
- Najbliżej konfliktu: zakres pozycji S-02 (kod flagi i pole `ochrona`), bo U3 poprawia też `narzedzia/na_zywo.js`; przechodzi, bo bez U3 sprawdzenie na żywo przechodziłoby dzięki nagłówkowi obejścia i nie dowodziłoby dostępu bez flagi. Prostota (`low-complexity`), bo zmiana dotyka kodu i testów; przechodzi, bo tylko usuwa kod flagi i nie dodaje funkcji.
- Niezależny przegląd: 2 konflikty; poprawione: (1) pozycja S-02 bez Outcome i PRD refs — `Po co` wiąże ją z US-01 i FR-001 oraz ze zgodą Ani; (2) U3 wykracza poza tytuł S-02 — uzasadnione w `Najbliżej konfliktu`; usunięto kryterium U5 (`/zdrowie` ma istniejący test i punkt w efekcie); do decyzji: nic

## Pytania do człowieka

- rodzaj: zakres · krok: plan · pytanie: Czy plan poprawia też martwe pozostałości poza kryteriami U1–U4: `narzedzia/lokalnie.js:2,30`, `CLAUDE.md:3,22` (poza `## Wdrożenie`) i `context/foundation/infrastructure.md:6`? (technika) · rekomendacja: poprawić `lokalnie.js` i `CLAUDE.md` poza `## Wdrożenie`, `infrastructure.md` zostawić osobnej zmianie · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: Czy parametr `env` w `fetch` Workera zostaje po usunięciu flagi? (technika) · rekomendacja: zostawić `env = {}`, bo to kontrakt Workera · wybór: rekomendacja · rozstrzygnął: agent

## Decyzje triage

### context/changes/upublicznienie-be52331/reviews/plan-review.md

- F1 — Desired End State twierdzi, że nic w repo nie opisuje flagi, a `infrastructure.md` i `test-plan.md` ją opisują (OBSERVATION, Desired End State, punkt 4): AUTO-SKIP (styl): to nieścisłe sformułowanie opisu w Desired End State, bo `infrastructure.md` jest wprost wyłączony w `## Decyzje planu` i `## What We're NOT Doing`, więc implementator nie ma tu realnej niejasności, a poprawka nie dotyka kryteriów U1–U4.
- F2 — Kryterium 2.1 czyta plik wyniku, który może zostać po wcześniejszym przebiegu (OBSERVATION, Phase 2, kryterium 2.1): AUTO-SKIP (przypadek szczególny): przestarzały plik wyniku miałby znaczenie tylko wtedy, gdy skrypt padnie przed zapisem i zostanie plik z wcześniejszego przebiegu (np. zajęty port). To przypadek wymyślony, którego nie ma w „Chroni przed” ani w scenariuszu człowieka.

### context/changes/upublicznienie-be52331/reviews/impl-review.md

- F1 — Test-plan opisuje test treści za flagą, której już nie ma (OBSERVATION, context/foundation/test-plan.md:15): AUTO-SKIP (styl): nieaktualny opis w dokumencie poza kryteriami U1–U4; plan wyłączył go z zakresu razem z `infrastructure.md`, więc nie łamie kryterium i nie dotyczy „Chroni przed”.
