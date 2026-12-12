# Plan: Lista treningów na stronie głównej

## Overview

Jedna faza: test odpowiedzi Workera na `GET /` z dostępem robota (L1) i ostrzejszy warunek sprawdzenia na żywo `strona` (L2). Kod strony i dane zostają bez zmian.

**Co usuwa albo zastępuje.** Test funkcji `strona` w `test/strona.test.js` (zastąpiony testem odpowiedzi Workera na `/`, który obejmuje to samo) oraz warunek „odpowiedź ma tytuł” w `narzedzia/na_zywo.js` (zastąpiony warunkiem „odpowiedź ma każdy trening”).

**Czemu poprzednie nie zadziałało.** Poprzednia wersja testu sprawdzała tylko funkcję `strona`, więc nie widziała, czy Worker faktycznie zwraca listę na `/`; sprawdzenie na żywo szukało tylko tytułu, który jest też na stronie bez listy.

## Części

- Strona i jej test — `src/index.js` (bez zmian), `test/strona.test.js`
- Sprawdzenie na żywo — `narzedzia/na_zywo.js`

Zmienia układ: nie

## Decyzje planu

- Istniejący test funkcji `strona` zamieniam na test przez `worker.fetch`, zamiast dodawać drugi obok: reguła „jeden test na krok”, a ten sam fragment `<data> · <rodzaj> · <minuty> min` jest sprawdzany już na odpowiedzi Workera.
- `na_zywo.js` importuje `TRENINGI` z `../src/index.js` (jedno źródło danych, bez kopii listy); `lokalnie.js` już importuje ten moduł, więc nie ma nowej zależności.
- Sekret robota w teście to stała w pliku testu przekazana w `env.OBEJSCIE` i w nagłówku `X-Obejscie`; nie czytam pliku z sekretem projektu.

## What We're NOT Doing

- Zmian w `src/index.js`, `wrangler.toml`, workflow, `## Wdrożenie` i ochronie `/wejscie`.
- Sumy minut, dopisywania treningów, testów w przeglądarce.
- Testu skryptu `na_zywo.js` (L2 sprawdza weryfikator czytaniem kodu).

## Phase 1: Test strony `/` i ostrzejsze sprawdzenie na żywo

**Criteria**: L1, L2

### Overview

Test odpowiedzi Workera na `/` oraz porównanie z każdym wpisem `TRENINGI` w sprawdzeniu na żywo.

### Changes Required:

#### 1. Test odpowiedzi na `/`

**File**: `test/strona.test.js`

**Intent**: test „strona pokazuje każdy trening” wywołuje `worker.fetch` na `/` z nagłówkiem `X-Obejscie` równym `env.OBEJSCIE`, sprawdza status 200 i że odpowiedź zawiera dla każdego wpisu `TRENINGI` fragment `<data> · <rodzaj> · <minuty> min`.

#### 2. Warunek sprawdzenia na żywo

**File**: `narzedzia/na_zywo.js`

**Intent**: wynik „przeszło” tylko przy statusie 200 i odpowiedzi zawierającej każdy wpis `TRENINGI` jako `<data> · <rodzaj> · <minuty> min`; inaczej „nie przeszło” z powodem (brak listy albo status).

### Success Criteria:

#### Automated Verification:

- [ ] `node --test --test-name-pattern="strona pokazuje każdy trening" test/strona.test.js`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Test strony `/` i ostrzejsze sprawdzenie na żywo

#### Automated

- [x] 1.1 Test odpowiedzi Workera na `/` z listą treningów — 266666f
- [x] 1.2 Warunek sprawdzenia na żywo porównuje każdy trening — 266666f
