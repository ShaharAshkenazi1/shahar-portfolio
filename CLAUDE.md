# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # start dev server (localhost:3000)
npm run build    # production build
npm run lint     # ESLint
npm test         # vitest: lib/*.test.ts (deep links, origin check, ?r= codes, bot UA, HTML escaping)
```

## How changes are made

Follows [`docs/sdlc.md`](docs/sdlc.md): intent → spec → plan → code+tests → review → CI → deploy, with
Shahar's OK at the intent, spec and plan gates. Each feature lives in `docs/features/<date>-<slug>/`;
production incidents in `docs/incidents/`. [`docs/product.md`](docs/product.md) is the one-page truth of
what's live — update it when a feature ships. **Every merge to `main` deploys production**, so work goes
on `feat/<slug>` branches → PR → CI (`.github/workflows/ci.yml`: lint + test + build) green → Shahar merges.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** · **Tailwind CSS v4**
- **framer-motion** for animations, **lucide-react** for icons
- **@vercel/analytics** + **Google Analytics** (`G-XCCESCW7BC`) wired in `app/layout.tsx`
- **Resend** for transactional email (`resend` package, API key in `RESEND_API_KEY` env var)

## Architecture

Single-page portfolio. `components/SiteShell.tsx` holds the whole composition:

```
Hero -> Projects -> Experience -> Education -> Skills -> Contact
```

Wrapped by layout-level UI: `Navbar`, `MobileNav`, `Footer`, `FloatingCV`, `CVRequestModal`, `ScrollProgress`, `SectionProgress`.

**Site content mirrors the master CV** (`Downloads\CV\source\Shahar_Ashkenazi_CV.html`, maintained in the job-search session). When the CV's numbers or bullets change, update `Terminal.tsx` (hero numbers, incl. its visually-hidden copy), `Experience.tsx`, `Education.tsx`, `Skills.tsx` and the meta description in `app/layout.tsx` together. Never name the client company or the health funds; the title stays "Technical Project Manager" (matches LinkedIn).

Two routes render `SiteShell`, and the only difference between them is whether a case study starts open:
- `app/page.tsx` — `/`
- `app/projects/[slug]/page.tsx` — `/projects/headup`, `/projects/carvertise` (statically generated via `generateStaticParams`, per-project title/description/OG via `generateMetadata`, `notFound()` on an unknown slug)

Below-the-fold sections (`Projects`, `Experience`, `Skills`, `Contact`) are loaded with `next/dynamic` so framer-motion and lucide-react stay out of the critical hydration path. They are still server-rendered — this defers hydration, not HTML.

### Case study deep links
Project case studies are modals, but each has a real URL so it can be linked from a CV or shared with its own link preview:
- Opening one in-page calls `window.history.pushState(…, "/projects/<slug>")` — App Router-integrated, so the URL changes without a route transition or re-render.
- `popstate` derives the open modal from the URL (`projectKeyFromPath`), so back/forward both work.
- Closing calls `history.back()` when we pushed the entry, but `replaceState` to `/` when the visitor landed directly on `/projects/<slug>` — otherwise back would leave the site entirely.

### `components/`
Each section is its own component. UI-only components with no shared state.

Key non-section components:
- **`SiteShell`** - the shared page composition rendered by both routes
- **`FloatingCV`** - fixed bottom-right "CV" button, appears when the hero CV button scrolls out of view
- **`CVRequest`** - `CVRequestModal` (mounted once in SiteShell) + `openCVRequest(source)`, which both CV buttons call

### Request CV (no public CV file)
Since 2026-12 the site does **not** serve a CV PDF: Shahar sends a CV tailored to each role. Both CV buttons open the Request CV form - deliberately just **name + email** (Shahar's call: it must be very fast; don't add fields), plus a hidden honeypot `website`. It POSTs to `app/api/cv-request/route.ts`, which validates, escapes, and emails Shahar via Resend with `replyTo` set to the requester - so replying sends the tailored CV straight to them. The email also shows the visitor's personal-link code, if any. Origin-checked against the production domain (`lib/serverMeta.ts`); Vercel previews are allowed so the form can be tested there.

### Personal links (visit alerts)
Each tailored CV links to the site with `?r=<code>` (lowercase `[a-z0-9-]`, max 40); the visible link text stays `shahar-ashkenazi.com`. `components/VisitTracker.tsx` (mounted in SiteShell) reads `r` and sends `/api/visit` two signals per browser session: `load` at once, and `engaged` only after 5s visible **plus** a scroll/mouse/touch/key. **Why two:** ATS/LinkedIn link scanners run real headless Chrome from data centers (first seen 2026-12-03: 4 alerts from Dulles, US a minute after an Easy Apply), so "the page ran JS" is not proof of a human.

Every signal is stored in the **job-hunter** Supabase project (`muuvwkgskdhxtaxbtdmn`) via the `record_portfolio_visit` RPC - security definer, callable with the publishable key that is hard-coded in the route; the `portfolio_visits` table has RLS on and no policies, so nothing reads it publicly. The RPC classifies `likely_bot` (data-center city list incl. Microsoft's Boydton and Moses Lake, burst of sessions within 2 min, automated browser; an `engaged` signal inherits the bot verdict of its own session's `load`). **Only likely-human `engaged` visits from Israel email Shahar** ("Portfolio opened - <code> (likely human)"; the route skips any visitor whose Vercel geo country isn't `IL`, Shahar's call 2026-12-15, PR #11), at most one per code per 30 min counting human visits only. The Request CV email follows the same Israel-only rule: a requester abroad gets the normal "sent" response but no email (decided 2026-12-19: keep dropping, matching Shahar's Israel-only rule). Since 2026-12-12 (Shahar's call, migration `portfolio_visit_email_humans_only` in job-hunter Supabase) scans never email: they are recorded and show up in the daily report as "CV received by system" receipts. The job-search session reads the `portfolio_visit_sessions` view (`kind` = `received_by_system` | `brief_open` | `human_visit`) for his daily report. Bot user-agents are recorded as likely_bot, never emailed. The site keeps no list of codes - any valid code works; the code list lives with the CV files. Requires `RESEND_API_KEY` (set in Vercel, not in code). GA events: `cv_request_opened`, `cv_requested` (with `source: hero | fab`).

### `lib/`
- **`projects.ts`** - case study content (`PROJECTS`), `ProjectKey`, `PROJECT_SLUGS`, `isProjectKey()`, `projectKeyFromPath()`. Lives outside the component so server code (`generateMetadata`, `generateStaticParams`, `sitemap.ts`) can read it too. Adding a project here automatically gives it a route, metadata and a sitemap entry — the only extra work is a card in `Projects.tsx`.
- **`pointer.ts`** - `isDesktopPointer()` / `useDesktopPointer()`: detects fine-pointer (mouse) vs touch. Used to gate desktop-only interactions.
- **`useMagnetic.ts`** - `useMagnetic<T>(strength, radius)`: hook that applies a CSS `translate` pull effect toward the cursor. Skips on touch devices via `isDesktopPointer()`.

### Design system (`app/globals.css`)
All colors and spacing use CSS custom properties (oklch). Key tokens:
- `--bg`, `--bg-2`, `--bg-3` - background layers
- `--fg`, `--fg-2`, `--muted`, `--muted-2` - text hierarchy
- `--accent`, `--accent-2`, `--accent-ink` - green accent (oklch hue 150)
- `--maxw: 1100px`, `--gutter: clamp(20px, 4vw, 48px)` - layout constraints

Use these tokens in new components; do not hardcode colors.

## Environment variables
| Variable | Where | Purpose |
|----------|-------|---------|
| `RESEND_API_KEY` | Vercel (sensitive) | Resend email API key for Request CV emails |

## End of every session

Before finishing any session that touched code, do all four — the owner should never need to ask:

1. **Run `npm run lint`, `npm test` and `npm run build`** before pushing. Vercel auto-deploys from `main`, so a broken build must never be merged.
2. **Commit and push** whatever is finished to the feature branch and open/update its PR. Nothing should be left staged or local-only; `docs/product.md` updated if something user-visible shipped.
3. **Update this file** if something was learned that the next session needs and isn't obvious from the code — a non-obvious gotcha, a new setup step, a pattern to follow or avoid.
4. **Sync the North AI homepage.** Derive a short, plain-language goal/next-move phrase (project-card length, e.g. "Add North AI to the projects section" — not a paragraph) describing what this session left as the next thing to do. Write it via the Supabase MCP (project id `ogffbptcudyoikmrrukf`):
   ```sql
   update public.projects
   set current_goal = '<derived text>', updated_at = now()
   where id = 'portfolio';
   ```
   This is what North AI's homepage shows for Portfolio, so it should read like a real next move, not a status label. No approval needed — this runs automatically. If the write fails (MCP unavailable, etc.), note it and move on; never block session close on it.

If the session ends mid-task, say so plainly (what's done, what's left, what branch) rather than leaving it to be discovered.

### "Session shut-down" check

When the owner writes **"session shut-down"**, treat it as a request for a read-only status check, not a new round of the checklist above. Verify, in this order:

1. **Git**: `git status --short` is clean (nothing staged/unstaged/untracked that matters), and the current branch's HEAD matches its `origin` remote (fetch and compare — don't assume a local push landed).
2. **Build**: the last push passed `npm run build` locally, and Vercel's latest deployment for `main` is READY, not ERROR.
3. **North AI sync**: the `portfolio` row's `current_goal` in North AI's Supabase (project `ogffbptcudyoikmrrukf`) reflects current reality — read it back with `select current_goal from public.projects where id = 'portfolio';` and confirm it isn't describing already-finished work.

Then answer with a direct **yes** or **no** first, before any detail — the owner wants a fast readback, not a re-walk of the checklist. If "no", say exactly what's still open (uncommitted file, unpushed commit, stale goal, etc.) so it's a punch list, not a re-investigation.
