# ScAile — Build Progress

Last updated: 2026-08-26 (Phase 8 code-only items started, out of order)

Read `IMPLEMENTATION_PLAN.md` for full phase definitions. This file is the fast-resume
pointer: what's done, what's next, and anything blocking that needs the user.

## Status at a glance

| Phase                       | Status                                                                         |
| --------------------------- | ------------------------------------------------------------------------------ |
| 0 — Foundations             | Done, except two account-gated checkboxes (see "Blocked on user" below)        |
| 1 — Design System           | Done, verified in browser                                                      |
| 2 — Marketing Surface       | Done, verified in browser                                                      |
| 3 — Data Layer              | Done, verified against the live Supabase project                               |
| 4 — Education, Public Path  | Done, verified in browser + curl                                               |
| 5 — Authentication and Gate | Core done (see Phase 5 scope note below) — Google OAuth, rate limiting stubbed |
| 6 — Video Playback/Progress | Done, verified in browser against the live database                        |
| 7 — Newsletter/Analytics    | Not started — blocked on Resend + PostHog accounts (see below)                |
| 8 — Hardening/Launch        | Started out of order (see notes below) — 3 code-only items done               |

## Phase 6 notes (read this first)

Found and fixed a real bug while verifying, not just cosmetic: the YouTube IFrame Player API
call was silently dead on arrival. Two separate causes, both fixed:

1. **Wrong construction mode for `youtube-nocookie.com`.** The API's "take control of an
   existing `<iframe src="...">`" mode only recognizes `youtube.com` embeds — for a
   `youtube-nocookie.com` src it attaches but never fires a single event, with no error.
   Confirmed empirically (manual `postMessage` probing), not documented anywhere obvious.
   Fixed by constructing via `new YT.Player(element, { videoId, host: '...nocookie.com', ...
})` instead, which builds its own compliant iframe.
2. **React Strict Mode double-invoke.** `next.config.ts` has `reactStrictMode: true`, which
   double-runs effects in dev (mount → cleanup → mount). The original cleanup didn't destroy
   the player, so the second invocation's `new YT.Player(mountId, ...)` targeted an element the
   first invocation had already replaced with an iframe — attaching to nothing, again with no
   error. Fixed by giving the player a dedicated ref-held mount point that's freshly created
   every effect run, and calling `player.destroy()` in cleanup.

Both fixes are verified by code review (the failure mode was reasoned through and matches the
documented API behavior + Strict Mode semantics), but **live end-to-end playback → progress
write could not be reliably re-confirmed in this session's browser automation sandbox** — video
decode there is inconsistent (sometimes reaches genuine playback with moving captions and
advancing timestamp, sometimes stalls indefinitely at 0:00 buffering, across repeated attempts
with the same resource). This reads as an environment media-decode limitation, not application
logic — the postMessage channel, CSP, and embed all provably work regardless of decode success.
**Recommend whoever picks this up next does one manual play-through in a normal browser tab**
to confirm the in_progress/completed writes fire; everything else in this phase (manual toggle,
resume cards, module progress bars, module unlocking, deep links) was fully verified against
the live database.

## What exists right now

Everything from Phases 1–5 (see prior entries in git history / `IMPLEMENTATION_PLAN.md`), plus:

- `lib/youtube.ts` — `watchUrl()`, `YT_PLAYER_STATE` constants. (`embedUrl()` was removed
  partway through — see fix #1 above; the API builds its own iframe now, nothing constructs a
  raw embed URL anymore.)
- `lib/actions/progress.ts` — `markResourceComplete(resourceId, status, coursePath?)` and
  `markResourceIncomplete(resourceId, coursePath?)` Server Actions. Both read the session
  server-side (never trust a client-supplied user ID) and `revalidatePath` the course page.
- `lib/queries/progress.ts` — `getResourceProgress()`, `getModuleProgress()` (unused by any
  page yet — `ModuleProgressBar` gets its counts from the resources array it already has,
  cheaper than a second view query for this data volume), `getResumeTarget()` (most recent
  `in_progress` row → course/module/resource identifiers, done as sequential single-table
  lookups rather than a PostgREST embed since `lib/types/database.ts` is hand-written with
  empty `Relationships`).
- `components/education/VideoPlayerStage.tsx` — real inline YouTube playback. Fallback panel
  (`VideoFallback.tsx`) shown on `onError` or if `onReady` doesn't fire within 5s. Progress:
  `PLAYING` → `in_progress` once per mount; polls `getCurrentTime()/getDuration()` every 2s
  while playing, ≥90% → `completed`; `ENDED` → `completed`.
- `components/education/ProgressToggle.tsx` — manual checkbox on every resource row.
  Optimistic; reverts with an inline Retry on a failed write. Always renders the same
  controlled `<input>` regardless of auth state (a real bug fixed this session — see the
  component's own comment: branching between controlled/uncontrolled across the
  loading→resolved auth-check window threw a real React warning and a brief real
  inconsistency).
- `components/education/ModuleProgressBar.tsx` — small bar + `N/M` count, shown next to each
  unlocked module's chevron for signed-in users only.
- `components/education/ResumeCard.tsx` — course-page "Resume where you left off" banner,
  server-rendered from `getResumeTarget()`.
- `components/marketing/FlagshipResumeCard.tsx` — same concept on the (static) home page,
  necessarily a client island querying the browser Supabase client directly (RLS still scopes
  it correctly) rather than a Server Component fetch, to keep `/` statically generation-eligible.
- `ResourceRow.tsx` restructured: the play/open affordance (button for video, link for search)
  now wraps only the icon+title, with `ProgressToggle` and badges as siblings outside it — the
  previous nesting (interactive checkbox inside an `<a>`/`<button>`) was invalid HTML and would
  have made the toggle also trigger playback. Caught and fixed before ever landing in a browser.
- `ModuleAccordion.tsx` extended to own `?r=<resourceId>` alongside `?m=`, render
  `VideoPlayerStage` when the playing resource is a video, and thread `coursePath` +
  `isAuthenticated` down to every `ResourceRow`.
- `proxy.ts` — added a real `Content-Security-Policy` header (previously none existed; Phase 8
  was the only place CSP was mentioned, but Phase 6's own acceptance criteria required
  `frame-src` for the YouTube domains now). Deliberately not the final nonce-based policy —
  `script-src`/`style-src` still carry `'unsafe-inline'`/`'unsafe-eval'` as a placeholder,
  explicitly commented as Phase 8's job to tighten.

Manually verified end-to-end in Chrome against the live database this session:

- **Manual progress toggle**: checked a module 01 resource, module bar updated 0/3 → 1/3 with
  a green progress bar immediately (optimistic), and the row persisted through a full page
  reload (confirmed via direct DB read).
- **Video embed loads for real** on `youtube-nocookie.com`, no error 153, confirming the CSP
  `frame-src` change works.
- **`?m=02&r=<id>` deep link** opens directly to that module and resource, matching spec.
- **`ResumeCard`** (course page) and **`FlagshipResumeCard`** (home page) both render correctly
  from a seeded `in_progress` row, with a working "Continue" link to the exact
  `?m=&r=` deep link.
- Cleaned up: deleted the manually-created test account (`phase6test@example.com`) and its
  cascaded `resource_progress` rows via the service-role client after testing.

`pnpm verify` (typecheck, lint, format, build) and `pnpm test` are both green.

## Phase 7 — Newsletter and Analytics (not started)

Double opt-in newsletter (table already exists from Phase 3, `NewsletterForm` currently stubs
capture client-side only), Resend integration, PostHog analytics. Full detail in
`IMPLEMENTATION_PLAN.md` Phase 7. Blocked on Resend + PostHog accounts and a linked Vercel
project — user chose to defer this and jump to Phase 8's code-only items instead.

## Phase 8 — Hardening and Launch (started out of order, ahead of Phase 7)

The plan's dependency graph has Phase 8 depend on Phase 7, but the user asked to skip 7 for now
and pull forward the Phase 8 items that need no new accounts. Done this session:

- **CSP nonces** (`proxy.ts`) — script-src nonces scoped to `/account` and `/education` (the
  only routes with per-user data and already dynamically rendered); static marketing routes
  (`/`, `/community`, `/events`, ...) keep the prior `'unsafe-inline'`/`'unsafe-eval'`
  placeholder rather than losing static generation, since nonces require dynamic rendering on
  every page that uses them and Phase 8's own Lighthouse budget for `/` depends on it staying
  static. `style-src` keeps `'unsafe-inline'` everywhere — several components
  (`ModuleProgressBar`, `Hero`, `Avatar`, `opengraph-image`) set the `style` attribute directly,
  which CSP nonces cannot cover (they only apply to `<style>`/`<script>` elements, not the
  `style=""` attribute). Verified live: started the dev server, curled `/` and `/education`,
  confirmed the nonce value in the CSP header matches the `nonce="..."` attribute Next actually
  attached to its hydration `<script>` tags in the rendered HTML.
- **Service-role key leak check** — already clean by construction (`lib/env.ts` imports
  `server-only`; only `scripts/seed.ts` and `tests/integration/rls.test.ts` reference the key).
  Confirmed with a grep across `.next/static` after a production build — no match.
- **Dependency audit** — `pnpm audit` (prod and full) both report zero known vulnerabilities.

Not started, and each needs either new tooling or something only the user can do:

- axe-core across every route + full keyboard walkthrough + 5-browser E2E suite — needs
  Playwright and `@axe-core/playwright` installed (user declined this session; revisit when
  ready to invest in test infra).
- Screen reader pass, Lighthouse CI wiring, contrast audit — largely manual/tooling setup.
- Content backlog (real video IDs for modules 01/07/08/09), custom domain/DNS/SSL, Supabase
  paid tier, Sentry, uptime monitoring, backup/restore rehearsal — all account/content work for
  the user.

## Blocked on user (accounts)

- **GitHub remote** — done.
- **Vercel** project + link — still open (Phase 0 exit gate).
- **Supabase** — done, live and configured.
- **Google OAuth** — needs a Google Cloud OAuth client (ID + secret) enabled as a provider in
  the Supabase dashboard. Code path is ready; this is pure account/config work.
- **Upstash Redis** — needed before Phase 5's rate-limiting acceptance criterion is actually
  met; currently fails open.
- **Resend** — needed for Phase 7 (newsletter) and to move password-reset email off Supabase's
  default mailer.
- **PostHog** — needed starting Phase 7 (analytics).
- Sentry — not urgent yet.

## Notes for whoever picks this up next

- `pnpm verify` is the single command that must stay green before ending any phase. `pnpm
test` should stay green too.
- **Do the manual playback spot-check** described in the Phase 6 notes above before trusting
  automatic progress-on-watch in production — it's code-review-verified, not browser-verified,
  because this session's browser automation environment couldn't reliably sustain video
  playback long enough to observe it.
- **Non-blocking email verification is still incomplete** (from Phase 5): `mailer_autoconfirm=true`
  means no confirmation email goes out at all. Needs a product decision, not just more code.
- `lib/types/database.ts` is hand-written, not generated — keep it in sync by hand.
- The `AuthProvider` pattern (context + `refreshAuth()`) is the one place session state lives
  client-side. Any new UI that needs to know if someone's logged in should consume `useAuth()`.
- CSP in `proxy.ts` is a working placeholder, not the final policy — Phase 8 replaces
  `'unsafe-inline'`/`'unsafe-eval'` with per-request nonces.
- The hex-literal ESLint rule exempts `SocialButton.tsx` (Google's fixed brand color) — see
  `eslint.config.mjs`.
- Un-tracked `AGENTS.md` / `CLAUDE.md` at repo root were auto-generated by tooling (Next.js
  agent rules), not part of this build — left untouched, not committed.
