---
project: "Dziennik treningów"
version: 1
status: draft
created: 2026-12-11
updated: 2026-12-12
prd_version: 1
main_goal: low-complexity
top_blocker: none
---

# Roadmap: Dziennik treningów

> Powstała z `context/foundation/prd.md` (v1).

## At a glance

| ID   | Change ID    | Outcome (user can …) | Prerequisites | PRD refs | Status |
| ---- | ------------ | -------------------- | ------------- | -------- | ------ |
| S-01 | lista-treningow | Ania widzi listę swoich treningów pod adresem aplikacji | — | US-01 | done |
| S-02 | upublicznienie-be52331 | — | — | — | ready |

## Baseline

- **Frontend:** present — strona `/` z listą treningów w `src/index.js`.
- **Deploy / infra:** present — Cloudflare Workers, wersja bez włączenia i włączenie z GitHub Actions (`## Wdrożenie` w `CLAUDE.md`).

## Slices

### S-01: Lista treningów

- **Outcome:** Ania widzi listę swoich treningów pod adresem aplikacji
- **Change ID:** lista-treningow
- **PRD refs:** US-01, FR-001
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** pierwsza publikacja: za flagą do „tak” Ani
- **Status:** done
- **Potrzebuje:** nic

### S-02: Upublicznienie: usunięcie kodu flagi ochrony i pola ochrona z ## Wdrożenie

- **Change ID:** upublicznienie-be52331
- **Status:** ready
- **Outcome:** —
- **Prerequisites:** —
- **PRD refs:** —

## Done

- **S-01: Ania widzi listę swoich treningów pod adresem aplikacji** — Archived 2026-12-12 → `context/archive/2026-12-12-lista-treningow/`. Lesson: —.
- **S-02: Upublicznienie: usunięcie kodu flagi ochrony i pola ochrona z ## Wdrożenie** — Archived 2026-12-12 → `context/archive/2026-12-12-upublicznienie-be52331/`. Lesson: —.
