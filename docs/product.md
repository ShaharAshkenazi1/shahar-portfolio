# Portfolio — what's live

**One-page truth of the product.** Update it whenever a feature ships (see [sdlc.md](sdlc.md)). Architecture and gotchas: [CLAUDE.md](../CLAUDE.md).

**Live:** https://shahar-ashkenazi.com · **Deploy:** merge to `main` → Vercel production (if the webhook drops, deploy with the Vercel MCP `create_deployment`) · **Audience:** recruiters and hiring managers

## What it does
Shahar's public portfolio as a Technical Project Manager: hero numbers, case studies, experience, education, skills, contact. Content mirrors the master CV. Tells Shahar when a tailored CV link gets opened.

## Live capabilities
| Area | What | Shipped |
|---|---|---|
| Site | Single page: Hero → Projects → Experience → Education → Skills → Contact; mobile nav, scroll progress | early 2026 |
| Case studies | HeadUp and Carvertise as modals with real URLs `/projects/<slug>` (own metadata, sitemap) | — |
| Request CV | No public PDF; name + email form (+ honeypot) emails Shahar via Resend with reply-to = requester; only for requesters in Israel (abroad: normal "sent" response, no email) | PR #5, PR #11 |
| Visit alerts | `?r=<code>` personal links; `load` + `engaged` signals to job-hunter Supabase RPC, bot/data-center classification, email only for engaged visits classified as human AND from Israel (scans and foreign visits are recorded, not emailed) | PR #5, PR #6, RPC change 2026-12-12, PR #11 |
| Analytics | Vercel Analytics + GA (`cv_request_opened`, `cv_requested`) | — |

## Data
Visits in the job-hunter Supabase project (`portfolio_visits`, `portfolio_visit_sessions` view, `record_portfolio_visit` RPC). `RESEND_API_KEY` in Vercel production only.

## Quality gates
- CI (`.github/workflows/ci.yml`): lint + vitest (10 tests on `lib/`) + build on every PR.
- Every change goes through [sdlc.md](sdlc.md); feature history in [features/](features/).

## Rules that stay
- Never name the client company or the health funds; title stays "Technical Project Manager".
- Request CV stays name + email only (speed over data).
