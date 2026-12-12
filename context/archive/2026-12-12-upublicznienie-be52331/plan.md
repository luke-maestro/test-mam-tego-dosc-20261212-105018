# Aplikacja dostępna bez linku z flagą — Implementation Plan

## Overview

Usuwamy z Workera cały kod flagi ochrony, żeby `GET /` zwracał listę treningów każdemu, i czyścimy to, co o fladze jeszcze mówi: sprawdzenie na żywo `strona`, uruchomienie lokalne i dwa zdania w `CLAUDE.md`. Problem, kryteria U1–U4 i zgoda Ani zostają w `change.md`; wnioski o kodzie w `research.md`.

**Co usuwa albo zastępuje.** Usuwa kod flagi w `src/index.js` (`/wejscie`, `/wejscie/<znak>`, ciasteczko `flaga`, podpis HMAC, warunek widoczności `/` z nagłówka obejścia), wysyłanie nagłówka obejścia i ciasteczka w `narzedzia/na_zywo.js`, przekazywanie sekretu `OBEJSCIE` w `narzedzia/lokalnie.js` i zdania o fladze w `CLAUDE.md` poza `## Wdrożenie`. Nic nie zastępuje, bo ochrona znika z woli Ani.

## Części

- Worker (strona i `/zdrowie`) — `src/index.js`, `test/strona.test.js`
- Sprawdzenie na żywo i uruchomienie lokalne — `narzedzia/na_zywo.js`, `narzedzia/lokalnie.js`
- Opis projektu — `CLAUDE.md` (tylko linie 3 i 22; `## Wdrożenie` bez zmian)

Zmienia układ: nie

## Current State Analysis

Stan kodu i numery linii: `research.md`, sekcje „Worker”, „Test”, „Sprawdzenie na żywo”, „Uruchomienie lokalne”, „Opis wdrożenia”. Czego research nie mówi wprost:

- U2 szuka napisów `wejscie`, `flaga=`, `crypto.subtle`, `x-obejscie`, `env.OBEJSCIE` w całym pliku, więc komentarz nagłówka `src/index.js:2-4` trzeba przepisać bez tych słów; podobnie komentarz `narzedzia/na_zywo.js:1-5` względem napisów z U3.
- U4 jest już spełnione (`CLAUDE.md` `## Wdrożenie` nie ma `- ochrona:` od cc4e246); plan tego nie zmienia, tylko pilnuje, żeby edycja `CLAUDE.md` nie dotknęła tej sekcji.
- Brak `context/foundation/lessons.md` w projekcie: nie ma lekcji do zastosowania.

## Desired End State

- `src/index.js` ma tylko `TRENINGI`, `strona()`, `/zdrowie`, `/` i `BRAK()` dla reszty.
- `test/strona.test.js` sprawdza `GET /` bez nagłówka i bez środowiska.
- `narzedzia/na_zywo.js` robi zwykły `fetch` bez nagłówków; „przeszło” nadal wymaga 200 i każdego treningu.
- Nic w repo (poza `## Wdrożenie`, workflow i `wgraj.sh`/`wlacz.sh`, które zostają) nie opisuje ani nie obsługuje flagi.
- Weryfikacja: `node --test` zielone i polecenia z kryteriów faz poniżej.

### Key Discoveries:

- `src/index.js:59` to jedyny warunek, który daje 404 na `/`; reszta bloku flagi (`:18-37`, `:45-58`) jest przez niego używana i znika razem z nim.
- `instancja` w `narzedzia/lokalnie.js:9` ma domyślne `env = {}`, więc `na_zywo.js` i tryb wprost mogą nie podawać nic.

## Decyzje planu

| Decyzja | Wybór | Uzasadnienie |
|---|---|---|
| Czy poprawić `narzedzia/lokalnie.js:2,30` i `CLAUDE.md:3,22` | Tak, w tej zmianie | Po usunięciu flagi te zdania i przekazanie `OBEJSCIE` są nieprawdziwe/martwe; usuwanie dopasowuje się do intencji i nie dodaje funkcji. |
| Czy poprawić `context/foundation/infrastructure.md:6` | Nie, zostaje osobnej zmianie | To dokument hostingu poza `change.md`; rekomendacja z `research.md`, a pole `obejście ochrony` i sekret i tak zostają do osobnej zmiany. |
| Parametr `env` w `fetch` Workera | Zostaje `env = {}` | To kontrakt Workera Cloudflare; nie wpływa na kryteria (rekomendacja z `research.md`). |
| Test 404 dla `/wejscie` | Nie dodajemy | Żadne kryterium U1–U4 go nie wymaga; nieznana ścieżka i tak idzie do `BRAK()`, a plan nie dodaje testów poza opisem. |
| Sprawdzenie U3 w planie | Uruchomienie `na_zywo.js` z `PORT` lokalnie plus `grep` | Skrypt biegnie lokalnie na instancji z `lokalnie.js` w kontenerze budowy, więc da się go sprawdzić bez usług zewnętrznych. |

## What We're NOT Doing

- Pole `obejście ochrony` w `## Wdrożenie`, sekret `OBEJSCIE` i `--var OBEJSCIE` w `.github/workflows/wgranie.yml` — zostają (osobna zmiana).
- `wrangler.toml`, `narzedzia/wgraj.sh`, `narzedzia/wlacz.sh`, `## Wdrożenie` — bez zmian.
- `context/foundation/infrastructure.md` — bez zmian.
- Wdrożenie i włączenie: robi je autopilot po przeglądzie, nie ten plan.
- Zmiany treningów, `/zdrowie`, wyglądu strony; nowe zależności.

## Implementation Approach

Sam odjęcie, w dwóch fazach: najpierw Worker z testem (U1, U2: to zmienia, kto widzi stronę), potem narzędzia i opis, które na nim stoją (U3, U4). Test strony przerabiamy przed usunięciem kodu flagi w tej samej fazie, żeby widzieć, że przechodzi bez nagłówka.

## Phase 1: Worker bez flagi

**Criteria**: U1, U2

### Overview

`GET /` zwraca listę każdemu; kod flagi znika z `src/index.js`, a test strony sprawdza to bez nagłówka i bez środowiska.

### Changes Required:

#### 1. Test strony

**File**: `test/strona.test.js`

**Intent**: Test „strona pokazuje każdy trening” wysyła `GET /` bez nagłówka i bez `env`, więc dowodzi dostępu bez flagi; stała `SEKRET` znika.

**Contract**: nazwa testu zostaje „strona pokazuje każdy trening”; asercje: status 200 i fragment `<data> · <rodzaj> · <minuty> min` dla każdego wpisu `TRENINGI`. Test „punkt zdrowia odpowiada ok” bez zmian.

#### 2. Worker

**File**: `src/index.js`

**Intent**: Usunąć `WAZNOSC_S`, `podpis`, `wazny`, `ciasteczko`, `sekret`/`robot`, obsługę `/wejscie` i `/wejscie/<znak>` oraz warunek 404 na `/`; przepisać komentarz nagłówka na opis strony dostępnej dla każdego.

**Contract**: zostają `TRENINGI`, `strona()`, `BRAK()` i `fetch(request, env = {})` z trzema gałęziami: `/zdrowie` → `ok`, `/` → `html(strona(TRENINGI))`, reszta → `BRAK()`. Plik nie zawiera napisów `wejscie`, `flaga=`, `crypto.subtle`, `x-obejscie`, `env.OBEJSCIE` (także w komentarzach).

### Success Criteria:

#### Automated Verification:

- Przypadek strony przechodzi (sprawdź w wyniku, że ruszył „strona pokazuje każdy trening”): `node --test --test-name-pattern='strona pokazuje każdy trening'`
- Przypadek zdrowia przechodzi (sprawdź, że ruszył „punkt zdrowia odpowiada ok”): `node --test --test-name-pattern='punkt zdrowia odpowiada ok'`
- Brak kodu flagi w Workerze (polecenie nic nie wypisuje): `grep -n -i -e wejscie -e 'flaga=' -e 'crypto.subtle' -e 'x-obejscie' -e 'env.OBEJSCIE' src/index.js`

---

## Phase 2: Sprawdzenie na żywo, uruchomienie lokalne i opis bez flagi

**Criteria**: U3, U4

### Overview

Sprawdzenie `strona` dowodzi dostępu bez flagi (zwykły `fetch` bez nagłówków), a uruchomienie lokalne i `CLAUDE.md` nie mówią już o fladze.

### Changes Required:

#### 1. Sprawdzenie na żywo

**File**: `narzedzia/na_zywo.js`

**Intent**: Usunąć losowy sekret, `X-Obejscie`, odczyt `NA_ZYWO_OBEJSCIE_NAGLOWEK`, `NA_ZYWO_OBEJSCIE` i `NA_ZYWO_CIASTECZKO` oraz zbędny import `randomUUID`; z `PORT` startować instancję bez `env`, a `fetch` wysyłać bez nagłówków; przepisać komentarz nagłówka.

**Contract**: warunek „przeszło” (status 200 i każdy trening z `TRENINGI`) i plik wyniku pod `NA_ZYWO_WYNIK` bez zmian; plik nie zawiera `NA_ZYWO_OBEJSCIE`, `NA_ZYWO_CIASTECZKO` ani `X-Obejscie` (także w komentarzach).

#### 2. Uruchomienie lokalne

**File**: `narzedzia/lokalnie.js`

**Intent**: Przestać przekazywać `{ OBEJSCIE: … }` w uruchomieniu wprost i usunąć wzmiankę o sekrecie z komentarza, bo Worker go nie czyta.

**Contract**: sygnatura `instancja(port, host, env = {})` bez zmian (używa jej `na_zywo.js`).

#### 3. Opis projektu

**File**: `CLAUDE.md`

**Intent**: Poprawić dwa zdania poza `## Wdrożenie`: linię 3 (usunąć „pierwsza publikacja idzie za flagą (pole „ochrona”)”) i linię 22 (starter uruchamia instancję bez sekretu i bez nagłówka obejścia).

**Contract**: sekcja `## Wdrożenie` (od `## Wdrożenie` do końca pliku) i `## Dostępy` bez zmian; w `## Wdrożenie` nadal nie ma linii `- ochrona:`.

### Success Criteria:

#### Automated Verification:

- Sprawdzenie na żywo z `PORT` przechodzi bez nagłówka obejścia: `PORT=18787 NA_ZYWO_ADRES=http://127.0.0.1:18787 NA_ZYWO_WYNIK=/tmp/na-zywo-wynik.json node narzedzia/na_zywo.js`, a plik `/tmp/na-zywo-wynik.json` ma `"wynik":"przeszło"`
- Brak obejścia w sprawdzeniu na żywo (polecenie nic nie wypisuje): `grep -n -i -e NA_ZYWO_OBEJSCIE -e NA_ZYWO_CIASTECZKO -e X-Obejscie narzedzia/na_zywo.js`
- `## Wdrożenie` nie ma linii `ochrona` (polecenie nic nie wypisuje): `grep -n -e '^- ochrona:' CLAUDE.md`
- Pełny zestaw przechodzi: `node --test`

---

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: Kryterium 1.3 uruchomione jako '! grep ...' (negacja), bo grep bez trafień kończy się kodem 1, a wiersz wymaga Exit 0
  - **Why**: Plan opisuje sukces jako brak wypisu grep (exit 1); negacja daje exit 0 przy braku trafień bez zmiany sensu kryterium
  - **Criteria**: U2
  - **Files**: `context/changes/upublicznienie-be52331/plan.md`
- **PC2 (Phase 2)**: Kryteria 2.2 i 2.3 uruchomione jako '! grep ...' (negacja), bo grep bez trafień kończy się kodem 1, a wiersz wymaga Exit 0
  - **Why**: Plan opisuje sukces jako brak wypisu grep (exit 1); negacja daje exit 0 przy braku trafień bez zmiany sensu kryterium (jak PC1)
  - **Criteria**: U3, U4
  - **Files**: `context/changes/upublicznienie-be52331/plan.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Worker bez flagi

#### Automated

- [x] 1.1 Przypadek strony przechodzi — 5607285
- [x] 1.2 Przypadek zdrowia przechodzi — 5607285
- [x] 1.3 Brak kodu flagi w Workerze — 5607285

### Phase 2: Sprawdzenie na żywo, uruchomienie lokalne i opis bez flagi

#### Automated

- [x] 2.1 Sprawdzenie na żywo z PORT przechodzi bez nagłówka obejścia — 7ab3a1e
- [x] 2.2 Brak obejścia w sprawdzeniu na żywo — 7ab3a1e
- [x] 2.3 Wdrożenie nie ma linii ochrona — 7ab3a1e
- [x] 2.4 Pełny zestaw przechodzi — 7ab3a1e
