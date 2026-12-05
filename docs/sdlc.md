# How we build here (AI-native SDLC)

Every change follows one chain. Each stage leaves a committed file; the next stage starts by reading it. A **gate** means: stop, show Shahar a short plain-language summary, and wait for his OK.

```
intent → spec → plan → code + tests → PR + review → CI → deploy → (incident)
```

| Stage | File | Gate |
|---|---|---|
| 1. Intent | `docs/features/<yyyy-mm-dd>-<slug>/intent.md` | Shahar OK |
| 2. Spec | `.../spec.md` (requirements, design, decision log) | Shahar OK |
| 3. Plan | `.../plan.md` (small tasks, each with its test) | Shahar OK |
| 4. Code | branch `feat/<slug>` in a worktree; tests first where practical | — |
| 5. Review | `.../review.md`: whole-branch review vs `plan.md`, findings + what was fixed | written before merge |
| 6. CI | `.github/workflows/ci.yml` green on the PR | must pass |
| 7. Deploy | preview first; production only after Shahar says so | Shahar OK |
| 8. Incident | `docs/incidents/<yyyy-mm-dd>-<slug>.md` for anything that broke in production | rule added to CLAUDE.md if one came out of it |

## Size rule
- **Small change** (bug fix, copy, < ~1 hour): skip intent/spec; a 3-line `plan.md` in the PR description is enough. Review + CI still apply.
- **Feature**: full chain.
- **Architectural / risky** (DB schema, auth, money, deletes data): full chain, and the spec starts with Executive Summary + Design Decision Log.

## Always
- `docs/product.md` is the one-page truth of what's live. Update it when a feature ships.
- The PR description links the feature folder.
- Never merge with red CI. Never deploy to production without Shahar's OK.
- A new session catches up from `docs/product.md` + the newest feature folder, not from chat history.
