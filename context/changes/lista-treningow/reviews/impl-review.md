<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Lista treningów na stronie głównej

- **Plan**: context/changes/lista-treningow/plan.md
- **Scope**: Phase 1 of 1
- **Date**: 2026-12-12
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 1 observations

## Punkty tego przebiegu

- **Sekrety w CI**: gałąź nie dodaje ani nie zmienia plików w `.github/workflows/` ani w `context/changes/lista-treningow/chronione/.github/workflows/` (`git diff --stat 86d2e97 HEAD`), więc nie ma użycia sekretu do oceny. Bez uwagi.
- **Migracje bazy**: gałąź nie dodaje migracji, a projekt nie ma bazy. Bez uwagi.

## Weryfikacja

- `node --test --test-name-pattern="strona pokazuje każdy trening" test/strona.test.js` → przyjęte z O1 (`runs/2026-12-12-110000-goal-implement.md`), commit 266666f.
- L1 (`node --test test/strona.test.js`): bez przebiegu: bramka przed scaleniem (krok autopilota, przegląd nie zmienił kodu; ten sam test przeszedł w O1). Z kodu: `test/strona.test.js` woła `worker.fetch` na `/` z `x-obejscie` i `env.OBEJSCIE`, sprawdza status 200 i fragment dla każdego wpisu `TRENINGI` → spełnione.
- L2 (weryfikator): `narzedzia/na_zywo.js:25-30` zapisuje „przeszło” tylko przy statusie 200 i pustej liście `brakuje`, liczonej po każdym wpisie `TRENINGI` (`<data> · <rodzaj> · <minuty> min`); inaczej „nie przeszło” z powodem → spełnione.

## Findings

### F1 — Puste `TRENINGI` przepuszcza stronę bez listy

- **Severity**: 👁 OBSERVATION
- **Location**: narzedzia/na_zywo.js:25
- **Detail**: Przy pustym `TRENINGI` lista `brakuje` jest pusta, więc sprawdzenie zapisze „przeszło” dla każdej strony ze statusem 200, także bez listy; ta sama pętla w teście nic wtedy nie sprawdza. Intencja ani L1/L2 nie rozstrzygają, czy pusta lista jest dopuszczalna. Obecnie `TRENINGI` ma 2 wpisy, więc to nie błąd tej zmiany.
- **Fix**: Ustalić regułę dla pustej listy w późniejszej zmianie (np. przy dopisywaniu treningów).
- **Decision**: AUTO-SKIP (przypadek szczególny): Pusta lista `TRENINGI` dziś nie występuje (są 2 wpisy, a zmiana jej nie rusza); żadne kryterium ani scenariusz jej nie dotyczy, to hipotetyczny przypadek na później.
