# ScAile — Technical Architecture

Product: ScAile (capital A intentional, reads as "scale")
Document type: Technical Architecture
Status: Pre-build. Authoritative technical reference for the production build.
Companion documents: `discovery_prd.md`, `solution_prd.md`, `scaile_prototype_functional_spec.md`, `IMPLEMENTATION_PLAN.md`

This document defines how ScAile is built for production. It translates the Solution PRD and the prototype functional specification into concrete technical decisions: stack, data model, access control, rendering strategy, and the seams that keep the deferred decisions (monetization, community, events, the AI course) cheap to add later.

Where the prototype simulates something, this document specifies the real implementation. Where the PRD leaves a decision open, this document specifies the seam rather than the feature.

---

## 1. Architectural Goals

Ordered by priority. When two goals conflict, the higher one wins.

1. **The gate is correct and server-enforced.** Module 01 is free to everyone; modules 02–12 require an account. Locked resource data must never reach a logged-out client. This is the product's only conversion mechanism and its only real access-control surface.
2. **Content-led pages are fast and indexable.** ScAile is a learning product competing with free content. Marketing and course pages must be statically rendered, crawlable, and quick on a mid-range phone on a slow network — the persona is global.
3. **Inline video actually plays inline.** The prototype's known blocker (YouTube error 153 on `file://`) disappears the moment the app is served over https. The architecture must not reintroduce an equivalent problem (sandboxed iframes, over-aggressive CSP, missing referrer).
4. **One design system, enforced in code.** The tokens in the functional spec become the only source of color, type, radius, and motion. No component invents its own.
5. **Boring and obviously correct.** Small surface area, few vendors, no speculative abstraction. The deferred decisions get a named seam, not a built feature.
6. **Honest by construction.** Coming-soon states, non-embeddable resources, and the signup gate are modelled explicitly in data so honesty is a property of the schema, not of someone remembering to write the right copy.

### 1.1 Explicit non-goals

- No payments, plans, or billing logic. Everything is `Free`. (Seam: `profiles.plan`.)
- No community or events backend. Both are static coming-soon routes.
- No CMS or admin UI in v1. Content is version-controlled TypeScript seeded into Postgres. (Seam: Section 6.3.)
- No native apps, no offline mode, no i18n beyond English.
- No revenue-stage segmentation anywhere. Removed from the product by decision; must not reappear in nav, data, or UI.

---

## 2. Stack

| Layer              | Choice                                                                        | Why                                                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework          | **Next.js 16, App Router, TypeScript (strict)**                               | Server Components let the gate be enforced on the server without shipping locked data. Static/ISR rendering for the content pages. One repo for app and API. |
| Runtime            | React 19, Node.js runtime on Vercel Functions                                 | Server Actions for mutations; Node runtime for Supabase server clients.                                                                                      |
| Styling            | **Tailwind CSS v4** with `@theme` tokens + CSS custom properties              | The prototype is already token-driven CSS variables; Tailwind v4's `@theme` maps onto it 1:1 with no translation loss.                                       |
| Components         | **shadcn/ui**, restyled to ScAile tokens                                      | Accessible primitives (dialog, accordion, dropdown) that we own the source of. Prevents hand-rolling a11y for the auth modal and module accordion.           |
| Fonts              | `next/font/google` — Fraunces, Manrope, IBM Plex Mono                         | Self-hosted, no layout shift, no third-party font request.                                                                                                   |
| Auth               | **Supabase Auth** — email/password + Google OAuth, via `@supabase/ssr`        | Matches the prototype's exact flows (signup with name, signin, "Continue with Google"). Cookie-based sessions that Server Components can read.               |
| Database           | **Supabase Postgres** with Row Level Security                                 | The gate is expressed as an RLS policy, so it holds even if application code is wrong.                                                                       |
| DB access          | `@supabase/supabase-js` with generated types; SQL migrations via Supabase CLI | One source of schema truth. No ORM — the query surface is small (3 content tables, 1 progress table).                                                        |
| Email / newsletter | **Resend** (transactional + Audiences), double opt-in                         | Own the subscriber list in our DB _and_ mirror to Resend, so the list survives a vendor change.                                                              |
| Analytics          | **Vercel Analytics** (web vitals) + **PostHog** (product funnel)              | The Solution PRD's success metrics are funnel metrics; PostHog captures them without building a reporting stack.                                             |
| Error tracking     | **Sentry**                                                                    | Client + server.                                                                                                                                             |
| Hosting            | **Vercel**                                                                    | Serves over https (satisfies the embed constraint), preview deployments per PR.                                                                              |
| Testing            | **Vitest** (unit), **Playwright** (E2E), **axe-core** (a11y)                  | The gate and the access rules get E2E coverage; nothing else needs it.                                                                                       |
| Package manager    | **pnpm**                                                                      |                                                                                                                                                              |

### 2.1 Version pinning

Pin exact versions in `package.json` (no `^`). Renovate or Dependabot proposes upgrades; nothing floats.

---

## 3. System Overview

```
                        ┌──────────────────────────────────────────┐
   Browser              │              Vercel Edge                 │
   ───────              │  ┌────────────────────────────────────┐  │
   React 19             │  │  Routing Middleware                 │  │
   Client Components:   │  │  • refresh Supabase session cookie  │  │
   • auth modal         │  │  • security headers / CSP           │  │
   • module accordion   │  └───────────────┬────────────────────┘  │
   • YouTube player     │                  │                       │
   • progress toggles   │  ┌───────────────▼────────────────────┐  │
                        │  │  Next.js App Router                 │  │
   ┌──────────────┐     │  │  ┌──────────────┬────────────────┐  │  │
   │ YouTube      │◄────┼──┼──┤ Static/ISR   │ Dynamic (RSC)  │  │  │
   │ nocookie     │     │  │  │ / /community │ /education/... │  │  │
   │ iframe       │     │  │  │ /events      │ (session-aware)│  │  │
   └──────────────┘     │  │  └──────────────┴────────┬───────┘  │  │
                        │  │  Server Actions ─────────┤          │  │
                        │  └──────────────────────────┼──────────┘  │
                        └─────────────────────────────┼─────────────┘
                                                      │
                          ┌───────────────────────────┼──────────────┐
                          │                           ▼              │
                    ┌─────────────┐          ┌─────────────────┐     │
                    │  Supabase   │          │    Supabase     │     │
                    │  Auth (GoTrue)◄────────►│  Postgres + RLS │     │
                    │  email+pw,  │          │  courses        │     │
                    │  Google     │          │  modules        │     │
                    └─────────────┘          │  resources      │     │
                                             │  profiles       │     │
                    ┌─────────────┐          │  resource_progress   │
                    │   Resend    │◄─────────│  newsletter_subs│     │
                    │ (newsletter)│          └─────────────────┘     │
                    └─────────────┘                                  │
                          │  PostHog · Sentry · Vercel Analytics     │
                          └──────────────────────────────────────────┘
```

**Request path for the critical page** (`/education/distribution-fundamentals`):

1. Middleware refreshes the Supabase session cookie and attaches security headers.
2. The route's Server Component creates a request-scoped Supabase client bound to that cookie.
3. It selects `courses → modules` (public read) and `resources` (RLS-filtered).
4. Postgres returns resources only for module 01 to an anonymous request; all resources to an authenticated one.
5. The rendered HTML for a logged-out visitor **physically does not contain** locked module resources — no CSS hiding, no client-side filtering.

---

## 4. Data Model

Schema `public`. All tables have `id uuid default gen_random_uuid()`, `created_at timestamptz default now()`.

### 4.1 Content tables

```sql
-- courses ---------------------------------------------------------------
create table courses (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,          -- 'distribution-fundamentals'
  title       text not null,                 -- 'Distribution fundamentals'
  description text not null,
  status      course_status not null,        -- 'live' | 'coming_soon'
  sort_order  int  not null,
  created_at  timestamptz not null default now()
);
create type course_status as enum ('live', 'coming_soon');

-- modules ---------------------------------------------------------------
create table modules (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references courses(id) on delete cascade,
  seq         text not null,                 -- '01' … '12', display-exact
  sort_order  int  not null,                 -- 1 … 12, ordering truth
  name        text not null,                 -- 'What Is Distribution?'
  summary     text,
  is_free     boolean not null default false,-- true ONLY for module 01
  created_at  timestamptz not null default now(),
  unique (course_id, sort_order),
  unique (course_id, seq)
);

-- resources -------------------------------------------------------------
create type resource_kind     as enum ('video', 'search');
create type resource_priority as enum ('core', 'supporting');

create table resources (
  id           uuid primary key default gen_random_uuid(),
  module_id    uuid not null references modules(id) on delete cascade,
  sort_order   int  not null,
  kind         resource_kind not null,
  title        text not null,
  topics       text[] not null default '{}', -- split from the prototype's ';' string
  priority     resource_priority not null,
  youtube_id   text,                         -- required when kind='video'
  search_query text,                         -- required when kind='search'
  created_at   timestamptz not null default now(),
  unique (module_id, sort_order),
  constraint resource_kind_payload check (
    (kind = 'video'  and youtube_id  is not null and search_query is null) or
    (kind = 'search' and search_query is not null and youtube_id   is null)
  )
);
```

The `resource_kind_payload` constraint is the schema-level expression of the honesty guardrail: a resource is either an embeddable video or an external search, never ambiguously both. Converting a search resource to a video (the PRD's stated production goal) is a single row update; the UI switches behaviour automatically with no code change.

### 4.2 Identity and progress

```sql
-- profiles: 1:1 with auth.users, created by trigger ----------------------
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  email        text not null,
  plan         text not null default 'free',  -- SEAM: monetization
  created_at   timestamptz not null default now()
);

-- resource_progress: the only user-generated content in v1 ---------------
create table resource_progress (
  user_id     uuid not null references profiles(id) on delete cascade,
  resource_id uuid not null references resources(id) on delete cascade,
  status      progress_status not null default 'in_progress',
  started_at  timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, resource_id)
);
create type progress_status as enum ('in_progress', 'completed');
create index on resource_progress (user_id);
```

Module and course completion percentages are **derived**, never stored — a view (`module_progress_v`) computes completed/total per module for the current user. This removes an entire class of drift bugs and costs nothing at this data volume.

```sql
create view module_progress_v with (security_invoker = true) as
select
  m.id as module_id,
  auth.uid() as user_id,
  count(r.id)                                            as total_resources,
  count(rp.resource_id) filter (where rp.status='completed') as completed_resources
from modules m
left join resources r  on r.module_id = m.id
left join resource_progress rp
       on rp.resource_id = r.id and rp.user_id = auth.uid()
group by m.id;
```

### 4.3 Newsletter

```sql
create table newsletter_subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         citext not null unique,
  status        text not null default 'pending', -- pending|confirmed|unsubscribed
  source        text not null,                   -- 'home_hero'|'community'|'events'
  confirm_token uuid not null default gen_random_uuid(),
  confirmed_at  timestamptz,
  created_at    timestamptz not null default now()
);
```

Double opt-in: insert as `pending`, send a Resend confirmation email, `/newsletter/confirm?token=` flips to `confirmed` and adds to the Resend Audience. Owning the row means the list survives changing email vendors.

### 4.4 Entity relationship

```
auth.users ──1:1── profiles ──1:N── resource_progress ──N:1── resources
                                                                  │
courses ──1:N── modules ──1:N───────────────────────────────────┘
   │                │
   │                └── is_free  ← the gate pivot
   └── status: live | coming_soon  ← the honesty pivot

newsletter_subscribers  (standalone, no FK to users — anonymous capture)
```

---

## 5. Access Control

This is the section to get right. Everything else is presentation.

### 5.1 The rule

| Actor         | Course list | Module titles & sequence | Module 01 resources | Modules 02–12 resources | Progress      |
| ------------- | ----------- | ------------------------ | ------------------- | ----------------------- | ------------- |
| Anonymous     | read        | read                     | read                | **denied**              | n/a           |
| Authenticated | read        | read                     | read                | read                    | own rows only |

Module _titles_ stay public deliberately. The PRD forbids dark patterns: the curriculum is visible, the contents are gated. A logged-out visitor sees all twelve module names and can judge whether an account is worth creating.

### 5.2 RLS policies

```sql
alter table courses   enable row level security;
alter table modules   enable row level security;
alter table resources enable row level security;
alter table profiles  enable row level security;
alter table resource_progress enable row level security;
alter table newsletter_subscribers enable row level security;

-- Catalog is public
create policy courses_public_read on courses
  for select using (true);

create policy modules_public_read on modules
  for select using (true);

-- THE GATE. Free module resources are public; everything else needs a session.
create policy resources_gated_read on resources
  for select using (
    exists (
      select 1 from modules m
      where m.id = resources.module_id
        and (m.is_free = true or auth.uid() is not null)
    )
  );

-- Users see and edit only themselves
create policy profiles_self_read   on profiles for select using (auth.uid() = id);
create policy profiles_self_update on profiles for update using (auth.uid() = id);

create policy progress_self_all on resource_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Newsletter: insert-only for anon; no read path from the client at all
create policy newsletter_anon_insert on newsletter_subscribers
  for insert to anon, authenticated with check (true);
```

Content writes (seeding) use the service-role key from a script that never runs in the request path. **The service-role key is never imported into any file under `app/`.** A lint rule enforces this.

### 5.3 Defence in depth

The gate is enforced at three layers, in this order:

1. **Postgres RLS** — authoritative. Even a compromised or buggy server component cannot leak locked resources.
2. **Server Component query** — asks for what it needs; receives only what RLS allows. Renders a `<LockedModulePanel>` for any module with `is_free = false` and no session.
3. **UI** — padlock icon replaces the chevron, panel shows the signup prompt, clicking anywhere on the bar opens the signup modal.

Layer 3 is presentation only and is assumed hostile-editable. The E2E suite asserts that the raw HTML response for an anonymous request contains zero locked-module resource titles.

### 5.4 Session handling

- `@supabase/ssr` cookie-based sessions, `httpOnly`, `secure`, `sameSite=lax`.
- Routing middleware calls `supabase.auth.getUser()` on each request to refresh the token and rewrite the cookie.
- Server Components create a **request-scoped** client. No module-level singleton — that would leak sessions between users.
- Google OAuth returns to `/auth/callback`, which exchanges the code and redirects to the `next` param (this is how "unlocking preserves the learner's position" is satisfied across a full OAuth round trip).

---

## 6. Content Architecture

### 6.1 Source of truth

Course content lives in **version-controlled TypeScript** under `content/`, and is seeded into Postgres:

```
content/
  courses/
    distribution-fundamentals.ts   # 12 modules, ~55 resources
    ai-for-distribution.ts         # coming_soon, modules: []
  schema.ts                        # zod schemas; the seed script validates against these
```

Why both a file and a database:

- **The file** gives content review-in-PR, diffable history, and a trivial path to swap a `search` resource for a `video` one (the PRD's stated goal) — it's a one-line change with a visible diff.
- **The database** lets progress rows join to stable resource IDs and lets RLS enforce the gate.

Resource identity is stable across reseeds: the seed upserts on `(module_id, sort_order)`, so re-running it never orphans a user's progress.

### 6.2 Seeding

`pnpm seed` runs `scripts/seed.ts`:

1. Parse every file in `content/courses/` through the zod schema. Fail loudly on any violation — e.g. a `video` resource missing `youtubeId`, a duplicate `sortOrder`, more than one `isFree` module.
2. Upsert courses → modules → resources inside one transaction.
3. Soft-delete (do not hard-delete) resources absent from the file, so progress rows survive content edits.

Runs in CI on every PR against an ephemeral Supabase branch, so bad content fails the build rather than production.

### 6.3 Seam: admin CMS

Deliberately not built. When it is needed, the path is: an `/admin` route group gated on `profiles.role = 'admin'`, writing to the same tables, with the `content/` files becoming an export target rather than the source. Nothing in the v1 design blocks that.

### 6.4 Topics normalisation

The prototype stores topics as a semicolon-delimited string (`"MRR; ARR; ARPU"`). Production stores `text[]`. The seed splits on `;` and trims. Display rejoins with `" · "`. This makes topics filterable later without a migration.

---

## 7. Rendering and Routing

### 7.1 Route map

| Route                     | Rendering                   | Notes                                                                           |
| ------------------------- | --------------------------- | ------------------------------------------------------------------------------- |
| `/`                       | Static + ISR                | Home: hero, newsletter, flagship course, reality check, offerings, testimonials |
| `/community`              | Static                      | Coming-soon screen                                                              |
| `/events`                 | Static                      | Coming-soon screen                                                              |
| `/education`              | Static + ISR                | Course catalog; two tiles, one `coming_soon` and not clickable                  |
| `/education/[courseSlug]` | **Dynamic (session-aware)** | Course detail, module accordion, player stage                                   |
| `/account`                | Dynamic                     | Profile detail; the header chip menu links here                                 |
| `/auth/callback`          | Route handler               | OAuth code exchange, honours `?next=`                                           |
| `/newsletter/confirm`     | Route handler               | Double opt-in confirmation                                                      |
| `/api/health`             | Route handler               | Uptime check                                                                    |

`/education/[courseSlug]` is the only page whose output depends on the session, so it is the only one excluded from full static generation. With Cache Components, the static shell (header, course title, module titles) is prerendered and the gated resource lists stream in per request — the marketing-quality first paint is preserved without weakening the gate.

### 7.2 Deep-linkable course state

The prototype's accordion state is ephemeral. Production encodes it in the URL:

```
/education/distribution-fundamentals?m=03&r=<resourceId>
```

- `m` — expanded module sequence. Defaults to `01`.
- `r` — resource playing in the player stage. Absent means the stage is hidden.

This makes lessons shareable and linkable from emails, and it is how "signing up returns the learner exactly where they were" works: the auth modal captures `pathname + search` and passes it through as `next`.

### 7.3 Client/server split

Server Components (default) — page shells, course/module/resource fetching, all gating decisions.

Client Components (explicitly marked) — and only these:

| Component              | Why it must be client                  |
| ---------------------- | -------------------------------------- |
| `AuthModal`            | Form state, validation, mode switching |
| `ModuleAccordion`      | Expand/collapse, URL sync              |
| `VideoPlayerStage`     | YouTube IFrame API, playback events    |
| `ProgressToggle`       | Optimistic update                      |
| `NewsletterForm`       | Inline success state                   |
| `ProfileMenu`          | Dropdown open state                    |
| `EducationNavDropdown` | Hover + focus behaviour                |

### 7.4 Mutations

All writes are **Server Actions**, not API routes. Each action:

1. Reads the session server-side (never trusts a client-supplied user ID).
2. Validates input with zod.
3. Writes through the RLS-bound client.
4. Calls `revalidatePath` where cached output changed.

Actions: `signUp`, `signIn`, `signOut`, `subscribeToNewsletter`, `markResourceComplete`, `markResourceIncomplete`.

---

## 8. Video Playback

### 8.1 The two resource kinds

**`kind = 'video'`** — embeds `https://www.youtube-nocookie.com/embed/{youtubeId}?enablejsapi=1&rel=0&modestbranding=1` in the player stage at the top of the course view. Metadata (module label, title, topics), an "Open on YouTube" link, and a Close button sit alongside. A fallback panel with a "Watch this lesson" button sits behind the iframe and is revealed if `onError` fires or the player never reaches `READY` within 5 seconds.

**`kind = 'search'`** — cannot embed (YouTube blocks search pages in frames). Renders with the outward-arrow icon and the pink "Find on YT" badge, and opens `https://www.youtube.com/results?search_query=…` in a new tab with `rel="noopener noreferrer"`. Never shows a player. This is a deliberate honesty guardrail, not a limitation to paper over.

### 8.2 Why the prototype's error 153 does not recur

YouTube rejects embeds without a valid HTTP `Origin`. `file://` sends none. Vercel serves over https, so the origin is valid. Two things must be kept true:

- The CSP must permit `frame-src https://www.youtube-nocookie.com https://www.youtube.com`.
- `Referrer-Policy` must be `strict-origin-when-cross-origin` (the default), **not** `no-referrer`, which would strip the origin YouTube checks.

Both are asserted by a Playwright test that loads a real video resource and waits for the player to reach `PLAYING`.

### 8.3 Performance: facade first

The player iframe (~1.2 MB of YouTube JS) is not loaded on page load. The player stage is empty until a resource is clicked, at which point the iframe mounts. Since the stage is hidden by default this is the natural behaviour, and it keeps the course page's initial payload small.

### 8.4 Progress detection

The IFrame Player API drives progress automatically:

- `PLAYING` → fire `markResourceComplete(resourceId, 'in_progress')` once per session.
- `ENDED`, or `currentTime / duration ≥ 0.9` → `markResourceComplete(resourceId, 'completed')`.
- A manual "Mark as done" checkbox on every resource row covers `search` resources and anyone who watches on YouTube directly.

Progress is optimistic in the UI and reconciled from the server response. A failed write reverts the toggle and shows an inline retry — it never silently swallows.

---

## 9. Design System

### 9.1 Tokens

The prototype's `:root` block becomes `app/globals.css`'s `@theme`. Verbatim values, no reinterpretation:

```css
@theme {
  --color-void: #0b0a14;
  --color-granite: #15121f;
  --color-granite-2: #1d1930;
  --color-line: #2c2743;
  --color-line-soft: #221e38;
  --color-ink: #f2effa;
  --color-ink-dim: #a79fc2;
  --color-ink-faint: #6e6690;
  --color-violet: #9b7bf0;
  --color-violet-deep: #7a57d6;
  --color-green: #4fd8a6;
  --color-green-deep: #2fae84;
  --color-pink: #e97fc0;
  --color-onaccent: #1b1030;

  --radius-card: 14px;
  --radius-control: 10px;
  --font-display: var(--font-fraunces);
  --font-body: var(--font-manrope);
  --font-mono: var(--font-plex-mono);
}
```

Raw hex codes in component files are a lint error (`no-restricted-syntax` on hex literals in `.tsx`). Tokens or nothing.

ScAile is a single dark-theme product. There is no light mode and no theme toggle; the palette is committed to deliberately.

### 9.2 Component inventory

Shared primitives (`components/ui/`): `Button` (primary / outline / block / disabled), `Card`, `Eyebrow`, `Swoosh`, `Badge` (core / supporting / find-on-yt / coming-soon), `Avatar`, `Dialog`, `Accordion`, `DropdownMenu`, `Input`, `FormField`.

Product components (`components/`): `SiteHeader`, `EducationNavDropdown`, `ProfileMenu`, `SiteFooter`, `Hero`, `NewsletterForm`, `FlagshipCourse`, `RealityCheck`, `Offerings`, `Testimonials`, `ComingSoonScreen`, `CourseTile`, `ModuleAccordion`, `ModuleRow`, `LockedModulePanel`, `ResourceRow`, `VideoPlayerStage`, `ProgressToggle`, `AuthModal`.

### 9.3 Global guardrails, enforced in `globals.css`

```css
button,
a,
[role='button'],
summary,
select,
label[for],
.clickable {
  cursor: pointer;
}
button:disabled,
[aria-disabled='true'],
.is-disabled {
  cursor: not-allowed;
}
:focus-visible {
  outline: 2px solid var(--color-green);
  outline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}
```

The cursor rule is global by design, exactly as in the prototype — nothing clickable can be left with a default arrow, because no component opts in.

### 9.4 The swoosh

An inline SVG component, not an image, so it inherits `currentColor` and scales with the text. Two variants (violet, pink), used exactly twice on the home page: under "be found" in the hero and under "running a real bootstrapped business" in the reality-check heading. `aria-hidden="true"` — it is decoration.

### 9.5 Accessibility commitments

- Colour is never the sole signal. Core/Supporting carry text labels; locked modules carry a padlock _and_ the word "Locked"; coming-soon carries a text badge.
- The Education nav dropdown opens on hover **and** on keyboard focus, and closes on `Escape`.
- The auth modal traps focus, restores it on close, closes on `Escape` and on backdrop click.
- The accordion uses proper `aria-expanded` / `aria-controls`; locked module bars are `<button>`s labelled "Locked — sign up to unlock module 04".
- Target: WCAG 2.2 AA. Axe runs in CI on every route and fails the build on serious/critical violations.

---

## 10. Cross-cutting Concerns

### 10.1 Security

| Concern       | Handling                                                                                                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Secrets       | `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY` are server-only; lint rule forbids importing them under `app/**` client boundaries.                                          |
| CSP           | `default-src 'self'`; `frame-src` allows YouTube domains; `script-src 'self'` + nonce; `connect-src` allows Supabase and PostHog. Set in middleware.                       |
| Headers       | HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying camera/mic/geo.         |
| Rate limiting | Newsletter subscribe and auth actions rate-limited per IP (Upstash Redis, sliding window). Auth also relies on Supabase's built-in throttling.                             |
| Passwords     | Handled entirely by Supabase Auth (bcrypt). We never see, log, or store a password. Minimum 8 characters — raised from the prototype's 6, which is below current guidance. |
| Input         | Every Server Action validates with zod before touching the database.                                                                                                       |
| PII           | Email and display name only. No tracking of individuals in PostHog beyond an anonymised distinct ID.                                                                       |

### 10.2 Performance budget

Measured on the course detail page, mobile, 4× CPU throttle:

| Metric                   | Budget           |
| ------------------------ | ---------------- |
| LCP                      | < 2.0 s          |
| INP                      | < 200 ms         |
| CLS                      | < 0.05           |
| Initial JS (course page) | < 130 KB gzipped |
| Lighthouse Performance   | ≥ 90             |
| Lighthouse Accessibility | 100              |

Enforced by Lighthouse CI on every PR. Regressions block merge.

### 10.3 Observability

- **Sentry** for exceptions, with release tagging and source maps.
- **PostHog** for the funnel events that map directly onto the Solution PRD's success metrics:

| PRD metric                           | Event                                                                 |
| ------------------------------------ | --------------------------------------------------------------------- |
| Landing → Education rate             | `education_viewed` (with `referrer_section`)                          |
| Free module 01 engagement            | `module_expanded`, `resource_opened` (module 01)                      |
| Signup conversion from locked prompt | `auth_modal_opened` (`trigger: 'locked_module'`) → `signup_completed` |
| Inline video play rate               | `video_play_started` / `video_completed`                              |
| Module completion over time          | `module_completed`                                                    |
| Newsletter growth                    | `newsletter_subscribed`, `newsletter_confirmed`                       |

No numeric targets are set — the PRD deliberately defers them until first-cohort baselines exist. The instrumentation exists so those baselines can be read.

### 10.4 Environments

| Environment      | Purpose     | Data                                 |
| ---------------- | ----------- | ------------------------------------ |
| Local            | Development | Supabase local stack via CLI, seeded |
| Preview (per PR) | Review      | Supabase branch, seeded, isolated    |
| Production       | Live        | Supabase production project          |

Every environment is served over http(s), never `file://` — the prototype's embed failure mode is structurally impossible.

### 10.5 CI/CD

On every PR: typecheck → lint → unit tests → content-schema validation → build → Playwright E2E against the preview deployment → Lighthouse CI → axe. Merge to `main` deploys to production. Database migrations run via the Supabase CLI in a deploy step that precedes the app deploy.

Rollback: Vercel instant rollback for app code. Migrations are written forward-only and additively, so an app rollback never strands the schema.

---

## 11. Repository Structure

```
scaile/
├─ app/
│  ├─ (marketing)/
│  │  ├─ page.tsx                    # home
│  │  ├─ community/page.tsx
│  │  └─ events/page.tsx
│  ├─ education/
│  │  ├─ page.tsx                    # catalog
│  │  └─ [courseSlug]/page.tsx       # course detail + accordion
│  ├─ account/page.tsx
│  ├─ auth/callback/route.ts
│  ├─ newsletter/confirm/route.ts
│  ├─ api/health/route.ts
│  ├─ layout.tsx                     # fonts, header, footer, providers
│  └─ globals.css                    # @theme tokens + global guardrails
├─ components/
│  ├─ ui/                            # shared primitives
│  ├─ marketing/
│  ├─ education/
│  └─ auth/
├─ lib/
│  ├─ supabase/{client,server,middleware}.ts
│  ├─ actions/{auth,newsletter,progress}.ts
│  ├─ analytics.ts
│  ├─ access.ts                      # single source of gating logic
│  └─ types/database.ts              # generated from Supabase
├─ content/
│  ├─ schema.ts
│  └─ courses/*.ts
├─ supabase/migrations/*.sql
├─ scripts/seed.ts
├─ tests/{unit,e2e}/
├─ middleware.ts
└─ ARCHITECTURE.md · IMPLEMENTATION_PLAN.md · *_prd.md
```

`lib/access.ts` is the only place that decides whether something is locked. Every component asks it; none reimplements it.

---

## 12. Key Decisions and Their Alternatives

| #   | Decision                                        | Alternative considered                 | Why this one                                                                                                                                |
| --- | ----------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | RLS as the authoritative gate                   | Application-layer checks only          | The gate is the product's whole conversion mechanism. A DB-level policy survives an application bug; a code-level check does not.           |
| 2   | Content in TypeScript files, seeded to Postgres | Content in the DB only, or in MDX only | Files give PR review and easy `search → video` swaps; the DB gives stable IDs for progress joins and RLS. The hybrid costs one seed script. |
| 3   | Derived module progress (a view)                | A stored `module_progress` table       | Removes drift bugs entirely at negligible cost for ~55 resources per user.                                                                  |
| 4   | Supabase for both auth and DB                   | Clerk + Neon; Auth.js + Neon           | One vendor, RLS ties auth directly to the gate, and Supabase Auth's flows map onto the prototype's signup/signin/Google exactly.            |
| 5   | Server Actions, not REST routes                 | `/api/*` handlers                      | Fewer moving parts, session read server-side by construction, no client-supplied user IDs to validate.                                      |
| 6   | URL-encoded accordion state                     | Client-only state, as in the prototype | Makes lessons shareable and makes "return the learner where they were" work across an OAuth redirect.                                       |
| 7   | No admin CMS in v1                              | Build the CMS now                      | Content changes are rare and the seam is cheap. Building it now roughly doubles v1 for a need that has not appeared.                        |
| 8   | Password minimum 8, not 6                       | Match the prototype's 6                | 6 is below current guidance. This is a deliberate, stated deviation from the prototype spec.                                                |
| 9   | Double opt-in newsletter                        | Single opt-in                          | Deliverability and consent hygiene for a global list. Costs one route handler.                                                              |
| 10  | Own the subscriber table, mirror to Resend      | Resend Audiences only                  | The list is an asset; it must survive a vendor change.                                                                                      |

---

## 13. Risks

| Risk                                             | Impact                                                               | Mitigation                                                                                                                                                                            |
| ------------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Curated YouTube videos are deleted or go private | Dead lessons; the core content experience breaks                     | Weekly cron checks each `youtube_id` via the YouTube Data API; flags dead IDs to an internal report. Resource rows carry a `status` seam for hiding a broken lesson without a deploy. |
| Most resources are still `search` type           | Undermines "videos play inline," the product's stated differentiator | Tracked explicitly as a content backlog with a per-phase target (see the implementation plan). The data model makes each conversion a one-line change.                                |
| YouTube changes embed policy                     | Inline playback breaks                                               | The fallback panel already handles embed failure gracefully. Player integration is isolated in one component.                                                                         |
| Gate leaks locked content                        | Direct revenue/conversion risk and a credibility hit                 | Three enforcement layers plus an E2E test asserting the anonymous HTML response contains no locked resource titles.                                                                   |
| Supabase free-tier project pauses on inactivity  | Site down                                                            | Uptime monitor against `/api/health`; move to the paid tier before launch.                                                                                                            |
| Design drift as components multiply              | Loses the "one design system" requirement, a hard PRD requirement    | Hex literals banned by lint; every colour comes from a token.                                                                                                                         |
| Monetization arrives and the schema resists it   | Rework                                                               | `profiles.plan` and a resource-level access check already exist as the seam. Adding an entitlement check is a change in `lib/access.ts` only.                                         |

---

## 14. Traceability

Every requirement in the Solution PRD maps to a mechanism here.

| PRD requirement                                         | Where it lives                                            |
| ------------------------------------------------------- | --------------------------------------------------------- |
| 6.1 Landing states who it's for before signup           | `/` static route, §7.1                                    |
| 6.1 Newsletter accepts email, real integration          | §4.3, §10.1 rate limiting, Resend double opt-in           |
| 6.2 Two courses, one coming soon and not openable       | `courses.status` enum, §4.1                               |
| 6.3 Modules render in sequence 01–12                    | `modules.sort_order` unique constraint, §4.1              |
| 6.3 Resource title, topics, priority preserved in order | `resources` table + `unique (module_id, sort_order)`      |
| 6.4 Real videos play inline over http/https             | §8.1, §8.2                                                |
| 6.4 Search resources visually distinct, open externally | `resource_kind` enum + `resource_kind_payload` constraint |
| 6.4 Progressively replace search with video IDs         | §6.1, one-line content change                             |
| 6.5 Module 01 free for everyone                         | `modules.is_free`, §5.2                                   |
| 6.5 Modules 02–12 locked, honest prompt                 | §5.1, `LockedModulePanel`                                 |
| 6.5 Unlock is instant and preserves position            | §7.2 URL state + `?next=`                                 |
| 6.6 Real auth, sessions, persistence                    | §2 Supabase Auth, §5.4                                    |
| 6.6 Profile chip with plan and access                   | `profiles`, `ProfileMenu`                                 |
| 6.7 Community and Events coming soon, honest            | Static routes, §7.1                                       |
| 7 One design system, tokens, cursor rule, a11y          | §9                                                        |
| 8 Success metrics measurable                            | §10.3                                                     |

---

## 15. Open Decisions Deferred by Design

Carried forward from the Solution PRD §9. Each has a named seam and none blocks the v1 build.

1. **Monetization** — seam: `profiles.plan` + `lib/access.ts`. Everything ships labelled Free.
2. **AI for Distribution content** — seam: a second row in `courses` with `status = 'coming_soon'`. Adding content is a content-file change, not a code change.
3. **Community and Events going live** — seam: static routes replaced by real ones. No data model exists yet, deliberately.
4. **Which search resources to convert first** — seam: content backlog, prioritised by the `core` priority flag.
5. **Whether personalization returns** — nothing in the schema encodes stage or segment. Reintroducing it would be a deliberate new decision, as intended.
