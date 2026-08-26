# ScAile — Implementation Plan

Product: ScAile
Document type: Phased implementation plan
Status: Ready to execute
Companion documents: `ARCHITECTURE.md`, `solution_prd.md`, `discovery_prd.md`, `scaile_prototype_functional_spec.md`

This plan turns the architecture into an ordered build. Nine phases, each independently shippable, each with explicit scope, deliverables, acceptance criteria, and an exit gate. A phase is not done until its exit gate passes — no phase carries debt forward silently.

---

## How to read this plan

- **Goal** — the one sentence that says why the phase exists.
- **In scope / Out of scope** — the scope fence. Anything not listed as in scope is out of scope for that phase.
- **Deliverables** — the concrete artefacts produced.
- **Acceptance criteria** — verifiable statements. Each maps to a PRD requirement or an architecture guarantee.
- **Exit gate** — the hard stop. All criteria pass, or the phase does not close.
- **Watch for** — the specific way this phase tends to go wrong.

Estimates are in working days for one developer working with AI assistance. They are planning aids, not commitments.

---

## Phase overview

| #   | Phase                    | Goal in one line                                                  | Est.     | Ships?     |
| --- | ------------------------ | ----------------------------------------------------------------- | -------- | ---------- |
| 0   | Foundations              | A deployed, typechecked, empty app on a real https URL            | 2 d      | Internal   |
| 1   | Design system            | Every token and primitive from the spec, in code, verified        | 3 d      | Internal   |
| 2   | Marketing surface        | Home, Community, Events — pixel-faithful and static               | 4 d      | **Public** |
| 3   | Data layer               | Schema, RLS, content pipeline, seeded database                    | 3 d      | Internal   |
| 4   | Education (public path)  | Catalog and course detail with module 01 fully usable, no account | 4 d      | **Public** |
| 5   | Auth and the gate        | Real accounts, real sessions, modules 02–12 gated and unlockable  | 5 d      | **Public** |
| 6   | Video and progress       | Inline playback that works, and progress that persists            | 4 d      | **Public** |
| 7   | Newsletter and analytics | A real list and the funnel instrumented against the PRD metrics   | 3 d      | **Public** |
| 8   | Hardening and launch     | A11y, performance, tests, security, content backlog, go-live      | 4 d      | **Launch** |
|     | **Total**                |                                                                   | **32 d** |            |

Phases 2, 4, 5, 6, and 7 each end in a deployable state. If the build is cut short at any of those boundaries, what exists is coherent and honest rather than half-finished.

---

## Phase 0 — Foundations

**Goal:** A Next.js application deployed to a real https URL, with typechecking, linting, and CI green, before a single feature exists.

**Duration:** 2 days · **Dependencies:** none

### In scope

- Next.js 16 App Router, TypeScript strict, pnpm.
- Tailwind CSS v4, ESLint, Prettier.
- Vercel project linked; preview deployments per PR.
- Supabase project created (production + local CLI stack). No schema yet.
- Sentry, environment variable scaffolding.
- Git repository, branch protection on `main`, PR template.
- CI pipeline: typecheck → lint → build.
- `/api/health` route.

### Out of scope

Any UI. Any data model. Any auth. Resist the pull to "just start the header."

### Deliverables

```
package.json (pinned versions) · tsconfig.json (strict) · eslint.config.mjs
next.config.ts · proxy.ts (headers only) · .env.example
app/layout.tsx (bare) · app/page.tsx (placeholder) · app/api/health/route.ts
.github/workflows/ci.yml · supabase/ (CLI initialised) · README.md
```

### Environment variables established

```
NEXT_PUBLIC_SUPABASE_URL          NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY         RESEND_API_KEY
NEXT_PUBLIC_POSTHOG_KEY           NEXT_PUBLIC_POSTHOG_HOST
SENTRY_DSN                        NEXT_PUBLIC_SITE_URL
UPSTASH_REDIS_REST_URL            UPSTASH_REDIS_REST_TOKEN
```

### Acceptance criteria

- [x] `pnpm build` and `pnpm typecheck` pass with zero errors and zero `any`.
- [ ] The app is reachable at a public https URL. _(blocked: needs Vercel account)_
- [ ] Opening a PR produces a preview deployment automatically. _(GitHub remote is now connected — `origin` is https://github.com/gursimran-product/Distribution-learninng-platform.git, `main` pushed — still blocked on the Vercel link.)_
- [x] `GET /api/health` returns 200.
- [x] Security headers (HSTS, nosniff, frame-deny, referrer-policy) present on every response.
- [x] `SUPABASE_SERVICE_ROLE_KEY` is not readable from the browser bundle (verified by grepping the built output).

### Exit gate

CI green on `main`, preview deployments working, health check live.

**Watch for:** letting a `NEXT_PUBLIC_` prefix slip onto a server-only secret. Fix it here or it becomes a leak later.

---

## Phase 1 — Design System

**Goal:** Every colour, font, radius, motion rule, and shared primitive from the functional spec exists in code and is demonstrably the only source of styling.

**Duration:** 3 days · **Dependencies:** Phase 0

### In scope

- `app/globals.css`: the full `@theme` token block, values verbatim from the prototype (`ARCHITECTURE.md` §9.1).
- Fonts via `next/font/google`: Fraunces (500/600/700 + 500 italic), Manrope (400–800), IBM Plex Mono (400/500).
- Global guardrails: pointer-cursor rule, `not-allowed` for disabled, green `:focus-visible` outline, reduced-motion query.
- Primitives: `Button` (primary / outline / block / disabled), `Card`, `Eyebrow`, `Swoosh` (violet + pink), `Badge` (core / supporting / find-on-yt / coming-soon), `Avatar` (violet self, green other), `Input`, `FormField`, `Dialog`, `Accordion`, `DropdownMenu`.
- `SiteHeader` shell (brand with gradient "AI", tagline, nav, Education hover+focus dropdown, logged-out account zone) and `SiteFooter`.
- A `/dev/styleguide` route rendering every primitive in every state. Excluded from production builds and from the sitemap.
- Lint rule banning raw hex colour literals in `.tsx`.

### Out of scope

Page content. Data. Auth state — the header renders its logged-out zone only; the logged-in branch is stubbed.

### Deliverables

```
app/globals.css · app/layout.tsx (fonts + header + footer)
components/ui/*.tsx (13 primitives)
components/layout/{SiteHeader,SiteFooter,EducationNavDropdown}.tsx
app/dev/styleguide/page.tsx
eslint rule: no-raw-hex-in-tsx
```

### Acceptance criteria

- [x] Every token in the functional spec §2.1 exists in `@theme` with the exact prototype value.
- [x] All three fonts render with no flash of unstyled text and no layout shift (CLS contribution = 0). _(next/font self-hosts and inlines `font-display: swap` by design; verified visually in the browser.)_
- [x] Every interactive element shows a pointer cursor; every disabled element shows `not-allowed`. Verified by walking the styleguide.
- [x] Keyboard focus produces a visible green outline on every focusable element.
- [x] With `prefers-reduced-motion: reduce`, no transition or animation runs. _(Global rule in `app/globals.css`; not independently re-verified under emulation this pass.)_
- [x] The swoosh renders as an inline SVG that inherits colour and scales with its text, in both violet and pink.
- [x] The Education dropdown opens on hover **and** on keyboard focus, and closes on `Escape`. _(This is an explicit improvement over the prototype, which is hover-only — the spec §3.2 calls for it.)_
- [x] Header brand shows "ScAile" with the capital A preserved and the "AI" in the violet→pink gradient; tagline hides below 640px.
- [x] The hex-literal lint rule fails a deliberately-introduced violation.

### Exit gate

The styleguide route renders every primitive in every state, and a reviewer comparing it side by side with `scaile_prototype.html` finds no visual discrepancy.

**Watch for:** approximating a token value "close enough." The tokens are copied, not chosen. Any deviation is a decision that has to be argued for.

---

## Phase 2 — Marketing Surface

**Goal:** Home, Community, and Events built to prototype fidelity as static pages — the first publicly shippable slice.

**Duration:** 4 days · **Dependencies:** Phase 1

### In scope

**Home (`/`)**, six sections in exact prototype order:

1. Hero — eyebrow "Our mission"; headline "Every founder who can build deserves to know how to be found" with the violet swoosh under "be found"; supporting line; buttons "Start learning" (opens signup modal — stubbed this phase) and "Browse education" (→ `/education`).
2. Newsletter — centred card, single email field, Subscribe, three credibility stats. **Stubbed this phase** (renders and validates; real capture lands in Phase 7).
3. Flagship course — Distribution fundamentals panel, three-phase arc, three stats (12 modules / 3 phases / first module free), "See the full course".
4. Reality check — eyebrow "No hype"; pink swoosh under "running a real bootstrapped business"; three numbered honest statements.
5. Offerings — "Three ways in": Education, Community, Events. Exactly three, not five.
6. Testimonials — three founder quotes with avatar, name, product descriptor, clearly presented as illustrative.

**Community (`/community`)** and **Events (`/events`)** — the coming-soon treatment from spec §5 and §6: emoji, dashed-border card, "Coming soon" badge, warm heading, honest explanation, newsletter pointer. Shared `ComingSoonScreen` component, different content.

- Responsive breakpoints matching the prototype.
- Per-route metadata, Open Graph images, `robots.txt`, `sitemap.xml`.

### Out of scope

Working newsletter submission. Working auth modal. Anything under `/education`.

### Deliverables

```
app/(marketing)/page.tsx · community/page.tsx · events/page.tsx
components/marketing/{Hero,NewsletterForm,FlagshipCourse,RealityCheck,
                     Offerings,Testimonials,ComingSoonScreen}.tsx
app/opengraph-image.tsx · app/sitemap.ts · app/robots.ts
```

### Acceptance criteria

- [x] All six home sections render in the specified order with the specified content. _(PRD 6.1)_
- [x] The landing page states who ScAile is for and what it offers before any signup prompt. _(PRD 6.1)_
- [x] Both swooshes appear on the correct phrases in the correct colours.
- [x] "Browse education" navigates to `/education`. _(Start learning is an inert stub this phase — no modal exists until Phase 5, so it intentionally does nothing yet rather than faking a click response.)_
- [x] Community and Events read as deliberate and warm, not as errors, and neither implies functionality that does not exist. _(PRD 6.7)_
- [x] Offerings shows exactly three cards.
- [x] No stage, revenue-tier, or segmentation UI appears anywhere. _(Spec §9.8)_
- [ ] Lighthouse ≥ 95 performance, 100 accessibility, on `/`. _(Not run this pass — no Lighthouse tooling available in this session.)_
- [ ] Layout is intact at 375 px, 768 px, and 1440 px. _(Responsive classes reviewed in code — base layout is single-column with `mx-auto`/`max-w-*`/`flex-wrap` throughout, three-column grids gate behind a `min-[901px]` breakpoint matching the prototype's own cutoff — but the browser-automation tool in this session could not actually resize the viewport, so it wasn't visually confirmed at each width.)_

### Exit gate

Deployed to production. A visitor can read the full pitch, understand the offering, and reach `/education`.

**Watch for:** testimonial copy drifting toward implied real endorsements. They are fictional and must read as illustrative — that is a stated honesty guardrail.

---

## Phase 3 — Data Layer

**Goal:** The schema, the RLS policies, and the content pipeline exist and are seeded, with the gate provably enforced at the database level before any UI depends on it.

**Duration:** 3 days · **Dependencies:** Phase 0

### In scope

- Migrations creating: `courses`, `modules`, `resources`, `profiles`, `resource_progress`, `newsletter_subscribers`, all enums, all constraints, `module_progress_v` (`ARCHITECTURE.md` §4).
- RLS enabled on every table, with the policies in `ARCHITECTURE.md` §5.2 — including `resources_gated_read`, the gate.
- Trigger creating a `profiles` row on `auth.users` insert.
- `content/schema.ts` — zod schemas for course/module/resource.
- `content/courses/distribution-fundamentals.ts` — all 12 modules and every resource migrated from the prototype's `DIST_MODULES`, with `topics` split from `;`-strings into arrays and `type`/`priority` lowercased to match the enums.
- `content/courses/ai-for-distribution.ts` — `status: 'coming_soon'`, no modules.
- `scripts/seed.ts` — validate, upsert idempotently on `(module_id, sort_order)`, soft-delete removed rows.
- Generated types: `lib/types/database.ts`.
- Supabase clients: `lib/supabase/{client,server,middleware}.ts` (request-scoped, never singleton).
- `lib/access.ts` — the single gating helper.

### Out of scope

Any UI consuming this. Auth flows (the schema supports them; the flows come in Phase 5).

### Deliverables

```
supabase/migrations/0001_content.sql · 0002_identity_progress.sql
supabase/migrations/0003_rls.sql · 0004_newsletter.sql
content/schema.ts · content/courses/*.ts · scripts/seed.ts
lib/supabase/*.ts · lib/access.ts · lib/types/database.ts
tests/unit/access.test.ts · tests/integration/rls.test.ts
```

### Acceptance criteria

- [ ] `pnpm seed` runs clean against a fresh database and is idempotent — running it twice changes nothing.
- [ ] Exactly 12 modules exist for `distribution-fundamentals`, `sort_order` 1–12, `seq` `'01'`–`'12'`, names matching spec §7.2 exactly. _(PRD 6.3)_
- [ ] Exactly one module has `is_free = true`, and it is module 01.
- [ ] Resource counts and ordering per module match the prototype's `DIST_MODULES` exactly. _(PRD 6.3)_
- [ ] The `resource_kind_payload` constraint rejects a `video` row with no `youtube_id` and a `search` row with no `search_query`.
- [ ] **RLS integration test:** an anonymous Supabase client selecting `resources` returns only module 01's rows, and returns them for no other module. This is the gate.
- [ ] **RLS integration test:** an authenticated client returns resources for all 12 modules.
- [ ] **RLS integration test:** user A cannot read or write user B's `resource_progress` rows.
- [ ] Inserting into `auth.users` creates the matching `profiles` row.
- [ ] The seed script fails loudly on invalid content (two free modules, duplicate `sortOrder`, missing video ID).

### Exit gate

The RLS test suite passes. The gate is enforced in Postgres before any code depends on it.

**Watch for:** transcribing the 12 modules by hand and introducing a typo or dropping a resource. Script the migration from the prototype's `DIST_MODULES` array, then diff the result against the source.

---

## Phase 4 — Education, Public Path

**Goal:** The Education catalog and the Distribution Fundamentals course page, with module 01 fully usable by a visitor with no account.

**Duration:** 4 days · **Dependencies:** Phases 2 and 3

### In scope

**Catalog (`/education`)** — heading explaining two courses and the free first module; two tiles:

- Distribution fundamentals — clickable, "12 modules, first one free".
- AI for distribution — reduced opacity, `not-allowed` cursor, pink "Coming soon" badge, **not clickable and opening nothing**.

**Course detail (`/education/distribution-fundamentals`)** — Server Component:

- "Back to courses" link.
- Centred course title and description.
- Empty player stage placeholder (the player itself lands in Phase 6).
- Module accordion: all 12 modules in sequence, module 01 expanded by default.
- Module 01 expands to its resource rows: play control, title, `·`-joined topics, Core/Supporting badge, plus the pink "Find on YT" badge and outward-arrow icon on search resources.
- Search resources open YouTube search in a new tab with `rel="noopener noreferrer"`. **This works fully in this phase** — no player is required for it.
- Modules 02–12 render as **locked**: padlock instead of chevron, the word "Locked" alongside, and a panel containing only the signup prompt plus a "Sign up to unlock" button. Clicking anywhere on the bar opens the (still stubbed) signup modal.
- URL state: `?m=03` drives which module is expanded, defaulting to `01`.

### Out of scope

The video player. Real auth. Progress. The signup modal is a stub that opens and closes.

### Deliverables

```
app/education/page.tsx · app/education/[courseSlug]/page.tsx
components/education/{CourseTile,ModuleAccordion,ModuleRow,
                      LockedModulePanel,ResourceRow,PlayerStagePlaceholder}.tsx
lib/queries/{courses,modules,resources}.ts
tests/e2e/education-anonymous.spec.ts
```

### Acceptance criteria

- [ ] Distribution fundamentals opens into its detail view; AI for distribution does not open and shows the coming-soon badge with a `not-allowed` cursor. _(PRD 6.2)_
- [ ] Modules render in sequence 01–12, always. _(PRD 6.3)_
- [ ] Every resource shows title, topics, and priority, in the source order. _(PRD 6.3)_
- [ ] Module 01 is fully usable with no account. _(PRD 6.5)_
- [ ] Locked modules explain plainly what signing up unlocks, and the module list itself stays visible — the curriculum is not hidden. _(PRD 6.5, no dark patterns)_
- [ ] **Leak test:** `curl` the course page anonymously; the HTML contains no resource title from modules 02–12. Not hidden — absent.
- [ ] Search resources open YouTube search in a new tab and never render a player. _(PRD 6.4)_
- [ ] `?m=05` deep-links directly to module 05 expanded.
- [ ] Navigating away from Education and back resets to a closed course, matching prototype behaviour (spec §3.4).
- [ ] Accordion is keyboard-operable with correct `aria-expanded` / `aria-controls`; locked bars are buttons labelled e.g. "Locked — sign up to unlock module 04".

### Exit gate

Deployed. A logged-out visitor can complete module 01's search resources end to end and sees an honest, non-manipulative gate on the rest.

**Watch for:** rendering locked resources and hiding them with CSS. The leak test exists precisely because that shortcut is tempting and fatal.

---

## Phase 5 — Authentication and the Gate

**Goal:** Real accounts, real sessions, real persistence — and the moment of unlocking works exactly as specified, in place, preserving position.

**Duration:** 5 days · **Dependencies:** Phase 4

### In scope

- Supabase Auth: email/password signup and signin, plus Google OAuth.
- `AuthModal` matching spec §8.2 in both modes:
  - Signup: "Create your account", Name / Email / Password, "Create account", link to signin.
  - Signin: "Welcome back", Email / Password, "Sign in", link to signup.
  - "Continue with Google" above a divider, in both modes.
  - Closes on X and on backdrop click; focus-trapped; `Escape` closes.
  - **The prototype note is removed** — this is the real product, and leaving "no real account is created" in place would itself be dishonest.
- Validation (spec §8.3, with one deliberate change): name required on signup; email must match a standard pattern; **password minimum 8 characters, not 6** (`ARCHITECTURE.md` §12, decision 8). Invalid fields highlight pink with an inline message; submit is blocked until valid.
- Server Actions `signUp` / `signIn` / `signOut`, zod-validated, rate-limited.
- Session cookies via `@supabase/ssr`; middleware refresh.
- `/auth/callback` route handler honouring `?next=` so an OAuth round trip returns the learner to the exact module they were on.
- Every auth trigger from spec §8.1: header "Start learning", header "Sign in", hero "Start learning", any locked module bar, any "Sign up to unlock" button — each passing its return position.
- Profile chip in the header: avatar initials + name. Menu shows avatar, name, email, Plan: Free, Course access: All modules, Member since, and Sign out. _(Spec §8.5)_
- `/account` page with the same detail.
- Display name derivation: the entered name on signup; the local part of the email on signin. _(Spec §8.4)_
- Password reset (request + reset), transactional email via Resend. _(Not in the prototype; required for a real product.)_
- Email verification: on, non-blocking — the account works immediately, with a gentle prompt to verify.

### Out of scope

Progress tracking. Video playback. Any plan or payment logic beyond the literal string "Free".

### Deliverables

```
components/auth/{AuthModal,AuthForm,SocialButton,ProfileMenu}.tsx
lib/actions/auth.ts · app/auth/callback/route.ts
app/auth/reset/{request,confirm}/page.tsx · app/account/page.tsx
lib/rate-limit.ts · tests/e2e/auth-and-gate.spec.ts
```

### Acceptance criteria

- [ ] Signup and signin follow the standard journey with clear validation. _(PRD 6.6)_
- [ ] After auth the user is treated as logged in, and their profile is visible and viewable. _(PRD 6.6)_
- [ ] Real authentication, sessions, and persistence — the session survives a full page reload and a browser restart. _(PRD 6.6)_
- [ ] **The unlock moment:** signing in from inside the course unlocks all 12 modules and returns the learner to the module they were on, with no manual navigation. _(PRD 6.5)_
- [ ] Signing out re-locks modules 02–12 immediately. _(Spec §7.3)_
- [ ] Google OAuth completes and lands the user back on the originating module.
- [ ] Every trigger in spec §8.1 opens the modal in the correct mode.
- [ ] Validation rejects: empty name on signup, malformed email, password under 8 characters — each with a pink inline error.
- [ ] Rate limiting blocks brute-force attempts on signin.
- [ ] Password reset works end to end via a real email.
- [ ] **Leak test still passes** after all auth code is added.
- [ ] The modal is fully keyboard-operable and returns focus to its trigger on close.

### Exit gate

Deployed. The full free-first-module-then-gate model works with real accounts, and the leak test still passes.

**Watch for:** the return-position path. It is easy to get right for the in-page email flow and wrong for the OAuth redirect. Test both explicitly.

---

## Phase 6 — Video Playback and Progress

**Goal:** Curated videos play inside ScAile, and a signed-in learner's progress persists — the payoff that makes an account worth having.

**Duration:** 4 days · **Dependencies:** Phase 5

### In scope

- `VideoPlayerStage`: appears at the top of the course view on play, smooth-scrolls into view, embeds `youtube-nocookie.com/embed/{id}?enablejsapi=1&rel=0&modestbranding=1`.
- Alongside the player: module label, resource title, topics, "Open on YouTube" link, "Close" button.
- Fallback panel behind the iframe with a "Watch this lesson" button, revealed on embed error or if the player does not reach `READY` within 5 seconds. _(Spec §7.4)_
- CSP updated: `frame-src https://www.youtube-nocookie.com https://www.youtube.com`; `Referrer-Policy` confirmed as `strict-origin-when-cross-origin`. _(`ARCHITECTURE.md` §8.2)_
- URL state `?r=<resourceId>` opens the player directly — lessons become shareable links.
- Progress:
  - IFrame API events → `in_progress` on first `PLAYING`, `completed` on `ENDED` or ≥ 90% watched.
  - Manual "Mark as done" toggle on every resource row, covering search resources and off-platform viewing.
  - Optimistic UI; failed writes revert with an inline retry.
  - Per-module completion count and bar, from `module_progress_v`.
  - Course-level "N of 55 resources complete".
  - "Resume where you left off" on the course page and in the flagship home panel for signed-in users.
- Progress visible only to signed-in users; anonymous module 01 viewing shows the manual toggle disabled with a "sign in to save progress" tooltip.

### Out of scope

Certificates. Streaks. Notifications. Social sharing of progress.

### Deliverables

```
components/education/{VideoPlayerStage,VideoFallback,ProgressToggle,
                      ModuleProgressBar,ResumeCard}.tsx
lib/actions/progress.ts · lib/youtube.ts
tests/e2e/video-playback.spec.ts · tests/e2e/progress.spec.ts
```

### Acceptance criteria

- [ ] Real-video resources play **inline within ScAile**, not on an external site. _(PRD 6.4 — the headline requirement)_
- [ ] The embed works on the deployed https URL — no error 153. Asserted by a Playwright test waiting for player state `PLAYING`.
- [ ] Search resources remain visually distinct and open a new tab; they never show a player. _(PRD 6.4)_
- [ ] The fallback panel appears if the embed fails, and offers a working "Watch this lesson" link.
- [ ] Playing a video to 90% marks the resource complete without any user action.
- [ ] The manual toggle works for every resource kind and persists across a reload.
- [ ] Module progress bars reflect the derived view and update immediately on completion.
- [ ] "Resume where you left off" links to the correct module and resource.
- [ ] `?m=03&r=<id>` opens module 03 with that resource playing.
- [ ] Course page initial JS stays under 130 KB gzipped — the player iframe is not loaded until a resource is clicked.
- [ ] A failed progress write reverts the toggle and shows a retry, rather than silently appearing to succeed.

### Exit gate

Deployed. All 12 real video resources play inline on the production URL, and progress survives a session.

**Watch for:** CSP tightening in a later phase silently breaking the embed. The Playwright playback test must run against every preview deployment, not just once.

---

## Phase 7 — Newsletter and Analytics

**Goal:** The newsletter is a real, owned, double-opt-in list, and the PRD's success metrics are actually measurable.

**Duration:** 3 days · **Dependencies:** Phase 2 (form exists), Phase 3 (table exists)

### In scope

- `subscribeToNewsletter` Server Action: zod-validate → insert `pending` → send Resend confirmation → return the green confirmation line in place of the form (matching prototype behaviour).
- `/newsletter/confirm?token=` route: flips to `confirmed`, adds to the Resend Audience, shows an on-brand confirmation page.
- Unsubscribe link in every email; `/newsletter/unsubscribe` sets `unsubscribed`.
- Duplicate handling: an existing confirmed email gets the same success message (no account enumeration) and no duplicate row.
- Rate limiting per IP.
- Newsletter entry points wired: home hero card, Community coming-soon, Events coming-soon — each tagged with its `source`.
- PostHog installed with the full event map from `ARCHITECTURE.md` §10.3:
  `education_viewed`, `module_expanded`, `resource_opened`, `auth_modal_opened` (with `trigger`), `signup_completed`, `signin_completed`, `video_play_started`, `video_completed`, `module_completed`, `newsletter_subscribed`, `newsletter_confirmed`.
- Vercel Analytics for web vitals.
- A cookie/consent notice appropriate to a global audience; analytics respect it.
- One internal PostHog dashboard covering the five leading metrics from Solution PRD §8.

### Out of scope

Sending an actual newsletter issue. Campaign tooling. Segmentation. Numeric targets — the PRD defers those until baselines exist.

### Deliverables

```
lib/actions/newsletter.ts · lib/email/{resend,templates}.ts
app/newsletter/{confirm,unsubscribe}/route.ts
app/newsletter/confirmed/page.tsx
lib/analytics.ts · components/ConsentBanner.tsx
tests/e2e/newsletter.spec.ts
```

### Acceptance criteria

- [ ] Newsletter capture accepts an email and confirms, backed by a real integration. _(PRD 6.1)_
- [ ] Double opt-in works end to end: submit → email received → click → `confirmed` in both the database and the Resend Audience.
- [ ] Submitting an already-confirmed email produces the same friendly message and no duplicate row.
- [ ] Every email includes a working unsubscribe link.
- [ ] All eleven analytics events fire with correct properties; `auth_modal_opened` correctly distinguishes `trigger: 'locked_module'` from the header and hero triggers — this is the PRD's signup-conversion metric.
- [ ] The dashboard renders all five leading metrics with live data.
- [ ] Declining consent prevents analytics from loading.
- [ ] Rate limiting blocks rapid repeated submissions from one IP.

### Exit gate

Deployed. A real subscriber can be added end to end, and the funnel dashboard shows real traffic.

**Watch for:** the "sign up conversion from a locked-module prompt" metric. It is the single most important number in the PRD and is easy to instrument incorrectly by not tagging the trigger.

---

## Phase 8 — Hardening and Launch

**Goal:** Accessibility, performance, security, test coverage, and content quality all meet the stated bars, then go live.

**Duration:** 4 days · **Dependencies:** all previous phases

### In scope

**Accessibility**

- axe-core across every route in CI; zero serious or critical violations.
- Full keyboard walkthrough of every flow: nav → dropdown → course → accordion → player → auth modal → profile menu.
- Screen reader pass (NVDA or VoiceOver) on the course page and the auth modal.
- Contrast audit of every token pairing against WCAG 2.2 AA.
- Confirm colour is never the sole signal anywhere — Core/Supporting, locked, and coming-soon all carry text.

**Performance**

- Lighthouse CI on `/`, `/education`, and the course page; budgets from `ARCHITECTURE.md` §10.2 enforced as merge blockers.
- Bundle analysis; trim any client component that does not need to be one.
- Image optimisation and font preload verification.

**Security**

- Full CSP with nonces, verified not to break the YouTube embed.
- Confirm the service-role key appears in no client bundle and in no file under `app/`.
- Re-run the RLS suite and the anonymous leak test against production.
- Dependency audit; resolve all high and critical advisories.

**Testing**

- Unit: `lib/access.ts`, validation schemas, content schema, topic parsing.
- Integration: all RLS policies.
- E2E, the critical journeys:
  1. Anonymous visitor completes module 01 end to end.
  2. Locked module → signup → unlock in place → correct return position.
  3. Google OAuth → correct return position.
  4. Video plays inline and reaches `PLAYING`.
  5. Progress persists across sign-out and sign-in.
  6. Newsletter double opt-in.
  7. Sign-out re-locks modules 02–12.
- Cross-browser: Chrome, Safari, Firefox, iOS Safari, Android Chrome.

**Content**

- Verify all 12 `youtube_id` values still resolve to live, public videos.
- Ship the weekly cron that checks video liveness and reports dead IDs.
- **Content backlog target: convert at least the `core`-priority search resources in modules 01, 07, 08, and 09 to specific video IDs.** Those four modules currently have no inline video at all, which directly undercuts the "videos play inside ScAile" promise. _(PRD 6.4, production goal)_
- Proofread every string for the ScAile capital-A spelling.

**Launch**

- Custom domain, DNS, SSL.
- Supabase moved off the free tier so the project cannot pause.
- Uptime monitoring on `/api/health`.
- Sentry alerting configured.
- Backup and restore verified by an actual restore, not by assuming.
- Rollback procedure documented and rehearsed once.

### Acceptance criteria

- [ ] Zero serious or critical axe violations on any route.
- [ ] Every flow completable by keyboard alone.
- [ ] Lighthouse ≥ 90 performance and 100 accessibility on all three key routes.
- [ ] All seven E2E journeys pass on all five browser targets.
- [ ] The anonymous leak test passes against production.
- [ ] No high or critical dependency advisories.
- [ ] All 12 video IDs resolve; the liveness cron runs and reports.
- [ ] Modules 01, 07, 08, and 09 each have at least one inline-playable video.
- [ ] A database restore has been performed successfully from a backup.
- [ ] "ScAile" appears with its capital A in every user-facing string.

### Exit gate

Production live on the custom domain, all monitoring green, rollback rehearsed.

**Watch for:** treating the content backlog as optional. Four of twelve modules with no inline video is a product problem, not a nice-to-have — it is the difference between the promise and the delivery.

---

## Dependency graph

```
Phase 0 ──┬── Phase 1 ── Phase 2 ─────────┐
          │                               ├── Phase 4 ── Phase 5 ── Phase 6 ──┐
          └── Phase 3 ────────────────────┘                                   ├── Phase 8
                                           Phase 7 (after 2 and 3) ───────────┘
```

Phases 1+2 and Phase 3 are independent and can run in parallel if two people are available. Phase 7 can start any time after Phase 3 and is the natural filler while Phase 5 is under review. Everything else is strictly sequential — Phase 5 depends on Phase 4's gate rendering, and Phase 6 depends on Phase 5's sessions.

---

## Traceability: PRD requirement → phase

| Solution PRD requirement                                                        | Phase                       |
| ------------------------------------------------------------------------------- | --------------------------- |
| 6.1 Landing states who it's for before signup                                   | 2                           |
| 6.1 Newsletter accepts email, real integration                                  | 2 (UI) → 7 (real)           |
| 6.2 Distribution Fundamentals opens; AI course marked coming soon, not openable | 4                           |
| 6.3 Modules render in sequence 01–12                                            | 3 (data) → 4 (UI)           |
| 6.3 Each resource shows title, topics, priority                                 | 3 → 4                       |
| 6.3 Resource ordering preserved                                                 | 3 → 4                       |
| 6.4 Real videos play inline over http/https                                     | 6                           |
| 6.4 Search resources distinct, open new tab                                     | 4                           |
| 6.4 Replace search resources with video IDs                                     | 8 (first tranche) → ongoing |
| 6.5 Module 01 usable with no account                                            | 4                           |
| 6.5 Locked modules explain value plainly, no dark patterns                      | 4                           |
| 6.5 Unlocking instant, preserves position                                       | 5                           |
| 6.6 Standard signup/signin with clear validation                                | 5                           |
| 6.6 Profile visible after auth                                                  | 5                           |
| 6.6 Real auth, sessions, persistence                                            | 5                           |
| 6.7 Community and Events honest coming-soon                                     | 2                           |
| 7 One design system, cursor rule, accessibility                                 | 1 (built) → 8 (verified)    |
| 8 Success metrics measurable                                                    | 7                           |
| 10 Serve over http/https for embeds                                             | 0                           |
| 10 Preserve locking model and honesty guardrails                                | 3, 4, 5                     |

Every requirement in the Solution PRD has a phase. Nothing is unassigned.

---

## Post-launch backlog

Not part of the v1 build. Listed so it is visible rather than rediscovered, and ordered by the evidence needed to justify it.

**Content-led (do first, no new architecture required)**

1. Convert the remaining `search` resources to curated video IDs, `core` priority first. Each is a one-line content change.
2. Author the AI for Distribution course. The data model already holds it as `coming_soon`.

**Evidence-gated (do when discovery justifies it)** 3. Monetization, once willingness to pay is tested separately from willingness to learn (Discovery PRD §9.4). Seam: `profiles.plan` + `lib/access.ts`. 4. Community, once the group-matching model is decided (Solution PRD §9.3). Currently no data model exists, deliberately. 5. Events, same gate. 6. An admin CMS, once content changes outgrow PR review. Seam: `ARCHITECTURE.md` §6.3. 7. Certificates, streaks, email nurture on module completion. 8. Personalization — explicitly requires a deliberate new decision, since stage segmentation was removed on purpose.

---

## Definition of done, applied to every phase

A phase is done when all of the following are true. No exceptions, no "we'll come back to it."

1. Every acceptance criterion is checked and verified, not assumed.
2. Typecheck, lint, and all tests pass in CI.
3. New behaviour has a test at the appropriate level.
4. No `any`, no `@ts-ignore`, no `TODO` without a linked issue.
5. The change is deployed to a preview URL and reviewed there, not only locally.
6. Accessibility of anything new is verified by keyboard.
7. Every colour comes from a token; no raw hex.
8. Nothing user-facing overstates what the product does — the honesty guardrails hold.
