# ScAile — Build Progress

Last updated: 2026-08-26 (Phase 2 complete)

Read `IMPLEMENTATION_PLAN.md` for full phase definitions. This file is the fast-resume
pointer: what's done, what's next, and anything blocking that needs the user.

## Status at a glance

| Phase | Status |
| --- | --- |
| 0 — Foundations | Done, except two account-gated checkboxes (see "Blocked on user" below) |
| 1 — Design System | Done, verified in browser |
| 2 — Marketing Surface | **Done**, verified in browser this session |
| 3 — Data Layer | Not started — **next up** (needs Supabase, see "Blocked on user") |
| 4–8 | Not started |

## What exists right now

Everything from Phase 1 (see prior entry in git history / `IMPLEMENTATION_PLAN.md`), plus:

- `app/(marketing)/page.tsx` — home page, six sections in spec order: Hero, NewsletterForm,
  FlagshipCourse, RealityCheck, Offerings, Testimonials.
- `app/(marketing)/community/page.tsx`, `app/(marketing)/events/page.tsx` — coming-soon
  screens via the shared `ComingSoonScreen` component.
- `components/marketing/` — `Hero`, `NewsletterForm` (client, stubbed capture with a green
  confirmation line, no real email sent), `FlagshipCourse`, `RealityCheck`, `Offerings`,
  `Testimonials`, `ComingSoonScreen`.
- `components/ui/Button.tsx` now exports `buttonClasses()` so non-`<button>` elements (Next
  `Link`s used as CTAs) can share the exact same styling without nesting an interactive
  element inside another.
- `lib/siteUrl.ts` — reads `NEXT_PUBLIC_SITE_URL` directly (falls back to localhost) rather
  than through `lib/env.public.ts`, because that module also validates Supabase env vars
  which aren't set until Phase 3 — routing metadata shouldn't fail to build over an unrelated
  missing var.
- `app/opengraph-image.tsx`, `app/sitemap.ts`, `app/robots.ts` — standard Next.js conventions.
  The OG image uses raw hex literals (Satori/`ImageResponse` doesn't support CSS custom
  properties), so the hex-literal ESLint rule now has an explicit `ignores` for
  `opengraph-image.tsx` / `twitter-image.tsx` / `icon.tsx` with a comment explaining why.
- `pnpm verify` is green, zero warnings (including the `metadataBase` warning, fixed by
  wiring `lib/siteUrl.ts` into `app/layout.tsx`'s metadata).

Manually verified in Chrome: home page renders all six sections correctly end to end
(screenshots taken mid-scroll occasionally looked broken — overlapping dropdown items, a
floating header, blank voids — but every one of those was a mid-transition/mid-scroll capture
artifact; re-screenshotting after a short wait always showed correct layout). Community and
Events pages match the spec's warm, honest tone.

**Not verified this pass:** actual pixel-width responsive behavior at 375/768/1440. The
`resize_window` browser tool did not change the effective viewport in this session (confirmed
via `window.innerWidth` staying at 1280 after a resize call) — this looks like an environment
limitation, not a code problem. The responsive classes themselves were code-reviewed (base
layout is single-column with no fixed widths that would overflow narrow viewports; grids gate
behind a `min-[901px]` breakpoint chosen to match the prototype's own `max-width: 900px`
cutoff exactly, rather than Tailwind's default `sm`/`md`). Whoever picks this up next should
spot-check real breakpoints once a working resize/emulation path is available. Lighthouse
scores also weren't run — no Lighthouse tooling available in this session.

## Next up: Phase 3 — Data Layer

This is the first phase that needs a real **Supabase project** (see "Blocked on user"). Once
that account exists: migrations (`courses`, `modules`, `resources`, `profiles`,
`resource_progress`, `newsletter_subscribers`), RLS policies (the gate — anonymous reads only
module 01), the content pipeline (`content/schema.ts` + `content/courses/*.ts`, transcribed
from `scaile_prototype.html`'s `DIST_MODULES` array), `scripts/seed.ts`, and
`lib/access.ts`. Full detail in `IMPLEMENTATION_PLAN.md` Phase 3.

Phase 3 has no dependency on Phase 2, so it could have run in parallel — it was simply next in
the file since Phase 2 was already in progress when this session started.

## Blocked on user (accounts)

- **GitHub remote** — done. `origin` is
  https://github.com/gursimran-product/Distribution-learninng-platform.git, `main` pushed,
  CI (`.github/workflows/ci.yml`) will now run on GitHub for every push/PR.
- **Vercel** project + link, for public https URL and preview deployments (Phase 0 exit gate)
  — still open.
- **Supabase** — user is working on this now. Needed to start Phase 3 (data layer). This is
  the next real blocker: Phase 3 cannot be verified (migrations applied, RLS tested) without a
  live project, though the migration SQL and content files can still be written and reviewed
  without one.
- Resend, PostHog, Sentry, Upstash accounts are needed starting Phase 5 (transactional email)
  and Phase 7 (newsletter/analytics) — not urgent yet.

## Notes for whoever picks this up next

- `pnpm verify` is the single command that must stay green before ending any phase.
- If a task needs Supabase and there's still no project, write and typecheck what you can
  (migrations, content, zod schemas) but don't claim RLS or seeding acceptance criteria are
  met without actually running them against a database.
- The hex-literal ESLint rule has narrow, commented exceptions (`opengraph-image.tsx` etc.) —
  don't widen it without an equally good reason; check `eslint.config.mjs` before assuming a
  new hex literal needs an exception.
- Un-tracked `AGENTS.md` / `CLAUDE.md` at repo root were auto-generated by tooling (Next.js
  agent rules), not part of this build — left untouched, not committed.
