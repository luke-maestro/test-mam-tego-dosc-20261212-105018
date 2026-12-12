<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Aplikacja dostępna bez linku z flagą

- **Plan**: context/changes/upublicznienie-be52331/plan.md
- **Scope**: Phase 1–2 of 2
- **Date**: 2026-12-12
- **Verdict**: APPROVED
- **Findings**: 0 critical 0 warnings 1 observations

## Weryfikacja

- Dodatkowy punkt (1), sekrety w CI: zakres `cc4e246^..HEAD` nie dodaje ani nie zmienia plików w `.github/workflows/` ani w `context/changes/upublicznienie-be52331/chronione/.github/workflows/` (`git diff --stat`), więc nie ma użycia sekretu do oceny. Bez uwagi.
- Dodatkowy punkt (2), migracje bazy: zakres nie dodaje migracji, a projekt nie ma bazy. Bez uwagi.
- `node --test` → przyjęte z O9 (`runs/2026-12-12-110406-goal-implement.md`), commit 7ab3a1e. Kod poza `context/` nie zmienił się od tego przebiegu.
- `PORT=18787 NA_ZYWO_ADRES=http://127.0.0.1:18787 NA_ZYWO_WYNIK=/tmp/na-zywo-wynik.json node narzedzia/na_zywo.js` → przyjęte z O6 (ten sam raport), commit 7ab3a1e.
- `node --test --test-name-pattern='strona pokazuje każdy trening'`, `node --test --test-name-pattern='punkt zdrowia odpowiada ok'` i `node --test test/strona.test.js` → bez przebiegu: bramka przed scaleniem (krok autopilota nie uruchamia testów; ich przypadki wchodzą w pełny zestaw `node --test`, który przeszedł na tym samym kodzie).
- `grep -n -i -e wejscie -e 'flaga=' -e 'crypto.subtle' -e 'x-obejscie' -e 'env.OBEJSCIE' src/index.js` → exit 1, bez wypisu (spełnione).
- `grep -n -i -e NA_ZYWO_OBEJSCIE -e NA_ZYWO_CIASTECZKO -e X-Obejscie narzedzia/na_zywo.js` → exit 1, bez wypisu (spełnione).
- `grep -n -e '^- ochrona:' CLAUDE.md` → exit 1, bez wypisu (spełnione).
- Kryteria: U1 spełnione (`test/strona.test.js:6-11` wysyła `GET /` bez nagłówka i `env`, `src/index.js:25-27` zwraca `html(strona(TRENINGI))`, wiersz `<li>${data} · ${rodzaj} · ${minuty} min</li>` w `src/index.js:12`); U2 spełnione (`src/index.js` ma tylko `/zdrowie`, `/`, `BRAK()`); U3 spełnione (brak odwołań do nagłówka obejścia i ciasteczka w `narzedzia/na_zywo.js`, warunek „przeszło” bez zmian); U4 spełnione (grep wyżej).

## Findings

### F1 — Test-plan opisuje test treści za flagą, której już nie ma

- **Severity**: 👁 OBSERVATION
- **Location**: context/foundation/test-plan.md:15
- **Detail**: Wiersz „Treść za flagą widoczna bez ciasteczka: test odpowiedzi bez ciasteczka i z nim” opisuje mechanizm usunięty w tej zmianie; testu z ciasteczkiem nie ma. Plan wyłączył z zakresu tylko `context/foundation/infrastructure.md`, a `test-plan.md` jest dokumentem poza kryteriami U1–U4.
- **Fix**: Poprawić wiersz w osobnej zmianie razem z `infrastructure.md`.
- **Decision**: AUTO-SKIP (styl): to nieaktualny opis w `context/foundation/test-plan.md:15`, czyli dokumencie poza kryteriami U1–U4. Plan wyłączył go z zakresu razem z `infrastructure.md` (`## Decyzje planu`), więc nie łamie żadnego kryterium, nie dotyczy ataku z „Chroni przed” i nie jest elementem dodanym przez zmianę.
