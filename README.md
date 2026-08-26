# ScAile

A learning and community platform teaching micro SaaS founders the full skill of
distribution, with AI applied throughout.

> The name is always written **ScAile**, with the capital A. The AI inside the
> word is intentional.

## Documents

Read these before changing anything. They are the source of truth, and the code
is downstream of them.

| Document                              | What it is                                            |
| ------------------------------------- | ----------------------------------------------------- |
| `discovery_prd.md`                    | Persona, jobs to be done, problem statement           |
| `solution_prd.md`                     | What the product is and its requirements              |
| `scaile_prototype_functional_spec.md` | Screen-by-screen behaviour of the reference prototype |
| `ARCHITECTURE.md`                     | How it is built, and why                              |
| `IMPLEMENTATION_PLAN.md`              | The phased build, with acceptance criteria            |
| `scaile_prototype.html`               | The clickable reference prototype                     |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript 6 (strict) · Tailwind CSS v4 ·
Supabase (Auth + Postgres + RLS) · Resend · Vercel

Full rationale in `ARCHITECTURE.md` §2.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in the values you have
pnpm dev
```

The app runs at http://localhost:3000.

> **Serve over http, never `file://`.** YouTube rejects embeds without a valid
> HTTP origin (error 153), which is exactly why the prototype could not play
> video inline. See `ARCHITECTURE.md` §8.2.

### With the local database

Requires Docker.

```bash
pnpm db:start     # boots the local Supabase stack
pnpm db:reset     # applies migrations and reseeds
pnpm db:types     # regenerates lib/types/database.ts
```

## Scripts

| Script              | What it does                           |
| ------------------- | -------------------------------------- |
| `pnpm dev`          | Development server                     |
| `pnpm build`        | Production build                       |
| `pnpm typecheck`    | `tsc --noEmit`                         |
| `pnpm lint`         | ESLint                                 |
| `pnpm format`       | Prettier, writing changes              |
| `pnpm format:check` | Prettier, checking only (what CI runs) |
| `pnpm verify`       | Everything CI runs, in one command     |

Run `pnpm verify` before opening a PR.

## Conventions

**Versions are pinned exactly.** No `^`, no `~`. Upgrades are deliberate,
reviewed changes.

**Secrets never carry a `NEXT_PUBLIC_` prefix.** That prefix inlines a value
into the browser bundle. Server-only values are read through `serverEnv()` in
`lib/env.ts`, which is `server-only` and cannot be imported into a Client
Component. A lint rule blocks direct `process.env` access under `app/` and
`components/`, and CI greps the built client bundle for leaked secret names.

**The gate is enforced in Postgres, not in React.** Module 01 is free; modules
02–12 require an account. That rule lives in a Row Level Security policy so it
holds even when application code is wrong. Never filter locked content in the
client. See `ARCHITECTURE.md` §5.

## Project status

Phase 0 (Foundations) complete. See `IMPLEMENTATION_PLAN.md` for what is next.
