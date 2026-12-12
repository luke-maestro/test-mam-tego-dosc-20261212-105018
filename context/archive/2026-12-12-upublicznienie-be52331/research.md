# Research: upublicznienie — usunięcie kodu flagi i obejścia w sprawdzeniu na żywo

## Detailed Findings

### Worker (`src/index.js`) — U1, U2

- Kod flagi to cały blok poza `/zdrowie` i `/`: stała `WAZNOSC_S` (`src/index.js:18`), `podpis` z `crypto.subtle` (`:21-27`), `wazny` (`:29-32`), `ciasteczko` czytające `flaga=` (`:34-37`), `sekret`/`robot` z `env.OBEJSCIE` i `x-obejscie` (`:45-46`), `/wejscie` (`:47-51`), `/wejscie/<znak>` (`:52-58`) i warunek `if (!robot && !(await wazny(...))) return BRAK();` (`:59`), który daje 404 na `/`.
- Nagłówek pliku (`:2-4`) opisuje flagę i zapowiada jej usunięcie. Słowa `wejscie` i `X-Obejscie` zostają w komentarzu, a U2 szuka `wejscie` i `x-obejscie`. Komentarz trzeba przepisać, nie tylko skasować kod.
- Zostaje: `TRENINGI` (`:7-10`), `strona()` (`:12-16`), `/zdrowie` (`:42-44`), `/` → `html(strona(TRENINGI))` (`:60-62`), `BRAK()` dla reszty (`:19`, `:63`). `BRAK` jest po usunięciu flagi używane tylko dla nieznanych ścieżek, więc zostaje.
- `fetch(request, env = {})`: po usunięciu flagi `env` nie jest używane. Parametr można zostawić (Workers go przekazują) albo usunąć.
- `src/odpowiedz.js:1-4` — `html()`, bez zmian.

### Test (`test/strona.test.js`) — U1

- Jedyny test strony (`:7-15`) wysyła `x-obejscie` i `env.OBEJSCIE` (`:5`, `:9-10`). Stała `SEKRET` (`:5`) jest do usunięcia.
- U1 wymaga testu `GET /` bez nagłówka i bez ciasteczka. Ten test trzeba przerobić: usunąć nagłówek, `env` i `SEKRET`. Zostają status 200 i fragment dla każdego wpisu `TRENINGI`.
- Test `/zdrowie` (`:17-21`) już działa bez dostępu, bez zmian.
- Nie ma testu, że `/wejscie` zwraca 404. Scenariusz człowieka mówi „link z flagą przestaje działać (404)”, ale żadne kryterium U1–U4 tego nie wymaga. Nieznana ścieżka i tak da `BRAK()` (`:63`).

### Sprawdzenie na żywo (`narzedzia/na_zywo.js`) — U3

- Z `PORT` startuje instancję z losowym sekretem (`:11-14`), a nagłówek `X-Obejscie` ustawia `:16`.
- `:17` czyta `NA_ZYWO_OBEJSCIE_NAGLOWEK` i `NA_ZYWO_OBEJSCIE`; `:18` czyta `NA_ZYWO_CIASTECZKO`. Wszystkie trzy trzeba usunąć.
- Po zmianie: `randomUUID` (`:6`, `:11`) i `lokalny` są zbędne. `naglowki` znika, a `fetch` (`:22`) idzie bez nagłówków. Do `instancja` zostaje `{}` (`:13`).
- Warunek „przeszło” (`:25-27`: status 200 i brak brakujących treningów) spełnia już U3 i zostaje.
- Komentarz (`:1-5`) opisuje sekret, nagłówek i ciasteczko; po zmianie będzie nieprawdziwy i zawiera „X-Obejscie”. Do przepisania.
- Wynik pod `NA_ZYWO_WYNIK` (`:34-37`) zostaje bez zmian.

### Uruchomienie lokalne (`narzedzia/lokalnie.js`)

- `:30` przekazuje `{ OBEJSCIE: process.env.OBEJSCIE }`, a komentarz `:2` wspomina sekret `OBEJSCIE`. Po usunięciu flagi Worker go nie czyta, więc to martwy kod. Kryteria U1–U4 go nie dotykają i `change.md` go nie wymienia (Ograniczenia mówią o `wgraj.sh`, `wlacz.sh`, workflow, `wrangler.toml`, nie o `lokalnie.js`).

### Opis wdrożenia (`CLAUDE.md`) — U4

- `## Wdrożenie` (`CLAUDE.md:30-44`) już nie ma linii `- ochrona:`: zdjęta w cc4e246. U4 jest spełnione w repo; plan nie ma tu nic do zmiany, tylko do sprawdzenia przez weryfikatora.
- Poza `## Wdrożenie` `CLAUDE.md` nadal mówi o fladze: `:3` („pierwsza publikacja idzie za flagą (pole „ochrona”)”) i `:22` (starter z losowym sekretem `OBEJSCIE` i `X-Obejscie`). Po zmianie oba zdania będą nieprawdziwe. `change.md` wymienia tylko `## Wdrożenie` jako chronione, więc te dwie linie wolno poprawić.
- `context/foundation/infrastructure.md:6` — „Ochrona pierwszej publikacji: flaga w kodzie”, też nieaktualne po zmianie (do decyzji, czy plan to obejmuje).

### Poza zakresem (zostaje)

- `.github/workflows/wgranie.yml:25-26` przekazuje `OBEJSCIE` jako zmienną Workera przy wgraniu wersji. Po zmianie Worker jej nie czyta; to świadomie zostawione (Czego nie robimy).
- `CLAUDE.md:44` — pole `obejście ochrony: X-Obejscie obejscie` zostaje.

## Code References

- `src/index.js:18-37` — stała, podpis HMAC, walidacja i ciasteczko flagi (do usunięcia)
- `src/index.js:45-59` — `robot`, `/wejscie`, `/wejscie/<znak>`, 404 na `/` bez dostępu (do usunięcia)
- `src/index.js:2-4` — komentarz o fladze (do przepisania)
- `src/index.js:60-62` — `/` zwraca listę (zostaje)
- `test/strona.test.js:5-15` — test strony z nagłówkiem obejścia (do przerobienia pod U1)
- `narzedzia/na_zywo.js:11-18` — sekret, nagłówek obejścia i ciasteczko (do usunięcia pod U3)
- `narzedzia/na_zywo.js:25-27` — warunek „przeszło” (zostaje)
- `narzedzia/lokalnie.js:30` — przekazanie `OBEJSCIE` (martwe po zmianie)
- `CLAUDE.md:3`, `CLAUDE.md:22` — opisy flagi poza `## Wdrożenie`
- `.github/workflows/wgranie.yml:25-26` — `--var OBEJSCIE` (zostaje)

## Architecture Insights

- Zmiana to samo usuwanie: Worker ma zostać z dwiema ścieżkami (`/`, `/zdrowie`) i `BRAK()` dla reszty. Nie dodajemy funkcji (`main_goal: low-complexity`).
- U2 jest sprawdzane przez czytanie pliku pod kątem napisów `wejscie`, `flaga=`, `crypto.subtle`, `x-obejscie`, `env.OBEJSCIE`, więc także komentarze nie mogą ich zawierać.
- U3 dotyczy napisów `NA_ZYWO_OBEJSCIE_NAGLOWEK`, `NA_ZYWO_OBEJSCIE`, `NA_ZYWO_CIASTECZKO` i `X-Obejscie`; komentarz w nagłówku pliku też je ma.
- `instancja` w `lokalnie.js` przyjmuje `env` z domyślną wartością `{}` (`:9`), więc `na_zywo.js` może jej nie przekazywać nic.
- Test i wersja bez włączenia: wersja wgrywana `wgranie.yml` nadal dostaje `OBEJSCIE`, ale po zmianie nic z niej nie robi. Bez ochrony adres wersji (`spr-test-...workers.dev`) też jest otwarty.

## Wcześniejsze zmiany tego problemu

- `lista-treningow` (archiwum, `context/archive/2026-12-12-lista-treningow/`) — dodała listę i test z nagłówkiem obejścia (L1), ochronę zostawiła bez zmian. Dała dzisiejszy kształt testu do przerobienia.

## Ryzyka do decyzji przed planem

- Po wdrożeniu adres wersji bez włączenia i adres produkcyjny są otwarte dla każdego, a dane (dwa treningi) stają się publiczne. To zamierzone („tak, upublicznij”), ale kolejność jest nieodwracalna po włączeniu.

## Open Questions

- Czy plan ma poprawić też martwe pozostałości poza kryteriami: `narzedzia/lokalnie.js:2,30`, `CLAUDE.md:3,22`, `infrastructure.md:6`? Nie są w U1–U4, a zostawione będą nieprawdziwe. Rekomendacja: poprawić `lokalnie.js` i `CLAUDE.md` poza `## Wdrożenie`; `infrastructure.md` zostawić osobnej zmianie.
- Czy parametr `env` w `fetch` zostaje? Nie wpływa na kryteria; rekomendacja: zostawić `env = {}`, bo to kontrakt Workera.
