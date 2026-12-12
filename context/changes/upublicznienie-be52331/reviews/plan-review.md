<!-- PLAN-REVIEW-REPORT -->
# Plan Review: Aplikacja dostępna bez linku z flagą

- **Plan**: context/changes/upublicznienie-be52331/plan.md
- **Mode**: Quick (krok autopilota; weryfikacja twierdzeń planu przeprowadzona bezpośrednio na kodzie)
- **Date**: 2026-12-12
- **Verdict**: SOUND
- **Findings**: 0 critical, 0 warnings, 2 observations

## Grounding

Grounding: 6/6 ścieżek ✓ (`src/index.js`, `test/strona.test.js`, `narzedzia/na_zywo.js`, `narzedzia/lokalnie.js`, `CLAUDE.md`, `src/odpowiedz.js`), symbole i numery linii z `research.md` zgodne z kodem ✓; `validate_change.py --rules 10/4/9` → exit 0 (brak `limitations.md`, kryteria U1–U4 pokryte przez `**Criteria**:`, `## Co usuwa albo zastępuje` i `## Części` obecne); Progress↔Phase zgodne.

Najmniejsza zmiana (Krok 1): usunąć z `src/index.js` cały kod flagi (z komentarza nagłówka też, bo U2 szuka napisów w całym pliku), przerobić test strony na `GET /` bez nagłówka i bez `env`, usunąć z `narzedzia/na_zywo.js` nagłówek obejścia i ciasteczko. Plan idzie o dwa kroki dalej: `narzedzia/lokalnie.js` (martwe `{ OBEJSCIE: … }` i komentarz) oraz dwie linie `CLAUDE.md` poza `## Wdrożenie`. To nie jest „da się mniej”: obie poprawki opisują zachowanie, które ta zmiana właśnie zmienia (starter z sekretem i `X-Obejscie`, „pierwsza publikacja za flagą”), zostały rozstrzygnięte w `## Pytania do człowieka` i mieszczą się w intencji (usuwanie, bez nowej funkcji). Lean Execution: bez uwag.

Pyramid boundaries: żadna faza nie wykracza poza `Granice` (nic nie instaluje, nie kosztuje, nie wysyła danych, nie wymaga terminala człowieka; upublicznienie jest za zgodą Ani). Część „Gdzie zmiana nie działa” nie występuje w `change.md`: skan milczy.

Weryfikacja kryteriów: `grep` w 1.3 i 2.2 pokrywają dokładnie napisy z U2 i U3 (komentarze nagłówków zaplanowane do przepisania); filtry `--test-name-pattern` w fazie 1 nazywają przypadki — poprawne; pełny `node --test` jest dopiero w ostatniej fazie.

## Findings

### F1 — Desired End State twierdzi, że nic w repo nie opisuje flagi, a `infrastructure.md` i `test-plan.md` ją opisują

- **Severity**: 👁 OBSERVATION
- **Location**: `## Desired End State`, punkt 4, względem `## What We're NOT Doing`
- **Detail**: Punkt mówi „Nic w repo (poza `## Wdrożenie`, workflow i `wgraj.sh`/`wlacz.sh`, które zostają) nie opisuje ani nie obsługuje flagi”. Tymczasem `context/foundation/infrastructure.md:6` („Ochrona pierwszej publikacji: flaga w kodzie”) zostaje świadomie (Decyzje planu i What We're NOT Doing), a `context/foundation/test-plan.md:15` („Treść za flagą widoczna bez ciasteczka”) i `context/foundation/start.md` też wspominają flagę. Implementator mógłby uznać stan końcowy za niespełniony albo ruszyć dokument, którego plan nie obejmuje.
- **Fix**: Zawęzić punkt: „Nic w kodzie i narzędziach (`src/`, `test/`, `narzedzia/`, `CLAUDE.md` poza `## Wdrożenie`) nie opisuje ani nie obsługuje flagi; dokumenty w `context/foundation/` opisują ją do osobnej zmiany”.
- **Decision**: AUTO-SKIP (styl): to nieścisłe sformułowanie opisu w Desired End State, bo `infrastructure.md` jest wprost wyłączony w `## Decyzje planu` i `## What We're NOT Doing`, więc implementator nie ma tu realnej niejasności, a poprawka nie dotyka kryteriów U1–U4.

### F2 — Kryterium 2.1 czyta plik wyniku, który może zostać po wcześniejszym przebiegu

- **Severity**: 👁 OBSERVATION
- **Location**: Phase 2 — Success Criteria, kryterium 2.1
- **Detail**: Polecenie zapisuje wynik w stałej ścieżce `/tmp/na-zywo-wynik.json` i każe sprawdzić w nim `"wynik":"przeszło"`. Gdyby skrypt padł przed zapisem (np. zajęty port 18787), stary plik z wcześniejszego przebiegu pokazałby „przeszło” bez dowodu.
- **Fix**: Dodać w kryterium 2.1 usunięcie pliku przed uruchomieniem (`rm -f /tmp/na-zywo-wynik.json`, osobnym poleceniem) i sprawdzenie kodu wyjścia skryptu.
- **Decision**: AUTO-SKIP (przypadek szczególny): przestarzały plik wyniku miałby znaczenie tylko wtedy, gdy skrypt padnie przed zapisem i zostanie plik z wcześniejszego przebiegu (np. zajęty port). To przypadek wymyślony, którego nie ma w „Chroni przed” ani w scenariuszu człowieka.
