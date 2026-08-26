# ScAile, Solution PRD

Product: ScAile (capital A intentional, reads as "scale")
Document type: Solution PRD
Stage: Solution design, realized in a working prototype, pre production build
Companion documents: Discovery PRD, and the prototype functional and design specification

This Solution PRD describes the product ScAile as currently designed and prototyped, and the requirements for building it for real. It supersedes earlier solution thinking that centered on revenue-stage segmentation; that approach has been removed.

---

## 1. Problem Statement

Micro SaaS founders, globally, can increasingly build a product on their own but lack a structured way to distribute it, and no single resource teaches distribution together with the AI application needed to execute it. Full detail is in the Discovery PRD.

---

## 2. Solution Overview

ScAile is a learning and community platform. The realized first version centers on Education: a structured, sequenced Distribution Fundamentals course built from curated video resources that play inside the application. A second course, AI for Distribution, is planned. Community and events are part of the vision but are shown as coming soon. Access uses a "free first module, then sign up" model.

---

## 3. Goals

1. A founder can start learning distribution immediately, experiencing real value (a full free first module) before being asked to sign up.
2. The full distribution curriculum is presented in a clear, fixed, sensible sequence rather than as a pile of links.
3. Curated video lessons play inside the application, keeping the learner in ScAile's context.
4. Signing up unlocks the entire curriculum in one step, and returns the learner exactly where they were.
5. The product communicates honestly about what is ready (Education) and what is not (Community, Events).

## 4. Non Goals (current version)

1. Revenue-stage segmentation or personalized stage-based roadmaps. Removed.
2. A general standalone AI course. AI is taught in service of distribution.
3. Executing distribution work on the founder's behalf (no outreach senders, no automation tools). This is a learning platform.
4. Finalized monetization. Everything is currently Free.
5. A live community or events system. These are coming soon.

---

## 5. Personas

Serves the two primary personas from the Discovery PRD (first time founder with a product, and aspiring founder pre build) through one shared experience, not separate products. A founder's AI knowledge level is treated as variable and met wherever it is.

---

## 6. Core Features and Requirements

### 6.1 Landing experience

- A mission-led hero, newsletter capture, a flagship course highlight, an honest "reality of bootstrapping" section, an offerings overview, and testimonials.
- Primary calls to action are "Start learning" (opens signup) and "Browse education."

Requirements:

- [ ] Landing clearly states who the product is for and what it offers before any signup.
- [ ] Newsletter capture accepts an email and confirms (real integration required in production).

### 6.2 Education, course catalog

- Two courses listed: Distribution Fundamentals (live) and AI for Distribution (coming soon, not clickable).

Requirements:

- [ ] Distribution Fundamentals opens into its detail view.
- [ ] AI for Distribution is visibly present but clearly marked coming soon and not openable.

### 6.3 Distribution Fundamentals course

- Twelve modules in a fixed, meaningful sequence (from "What Is Distribution?" through "Basic Outbound").
- Each module contains an ordered list of curated resources, each tagged Core or Supporting, each showing the topics it covers.

Requirements:

- [ ] Modules always render in sequence 01 to 12.
- [ ] Each resource shows title, topics, and priority.
- [ ] Resource ordering within a module is preserved.

### 6.4 Inline video playback

- Resources with a real video ID play embedded inside the application, with lesson metadata alongside and a graceful fallback if the embed cannot load.
- Resources that are search queries (not specific videos) cannot embed; they are clearly marked and open externally on click.

Requirements:

- [ ] Real-video resources play inline within ScAile, not on an external site (works when served over http/https).
- [ ] Search resources are visually distinct and open a new tab rather than showing a broken player.
- [ ] Production goal: replace search resources with chosen video IDs over time so all lessons play inline, consistent with the course design rule of one curated resource per competency.

### 6.5 Access model, free first module then gate

- Module 01 is always open to everyone.
- Modules 02 to 12 are locked for logged-out visitors, showing a lock and a "sign up to unlock" prompt.
- Signing up or in unlocks all modules immediately and in place.
- Signing out re-locks them.

Requirements:

- [ ] Module 01 is fully usable with no account.
- [ ] Locked modules explain the value of signing up plainly, without hiding the curriculum or using dark patterns.
- [ ] Unlocking is instant and preserves the learner's position.

### 6.6 Authentication and profile

- Standard signup (name, email, password) and signin (email, password) flows, with a social option, real validation, and mode switching.
- On success, a profile chip appears in the header with a menu showing name, email, plan (Free), course access (All modules), and member-since, plus sign out.

Requirements:

- [ ] Signup and signin follow a standard, familiar journey with clear validation.
- [ ] After auth, the user is treated as logged in and their profile is visible and viewable.
- [ ] Production must implement real authentication, sessions, and persistence (the prototype simulates these).

### 6.7 Community and Events (coming soon)

- Both present friendly, on-brand coming-soon screens that set expectations and steer to the newsletter.

Requirements:

- [ ] Neither pretends to offer functionality that does not exist.
- [ ] The intended community concept (small stage-agnostic founder groups) is retained as documented intent for a later release.

---

## 7. Design Requirements

- One consistent design system across every screen: shared color tokens, typography (Fraunces, Manrope, IBM Plex Mono), shared button and card components, and the signature swoosh underline used deliberately.
- Every interactive element uses a pointer cursor; disabled elements use not-allowed.
- Accessibility: visible focus states, reduced-motion support, and color never as the sole signal.
- The ScAile name always keeps its capital A.

Full visual and interaction detail is in the prototype functional and design specification.

---

## 8. Success Metrics

Leading: landing-to-Education rate; free module 01 engagement; signup conversion from a locked-module prompt; inline video play rate.
Lagging: course module completion over time; return usage; newsletter growth; eventually, willingness to pay once monetization is decided.

Numeric targets are intentionally not set yet, since no baseline exists. They should be defined against first-cohort data.

---

## 9. Open Decisions

1. Monetization model (currently all Free).
2. Content for the AI for Distribution course.
3. When and how Community and Events move from coming-soon to live, including the group-matching model.
4. Which search resources to replace with specific curated videos first.
5. Whether any personalization returns later (revenue-stage segmentation was removed).

---

## 10. Build Notes for Production (Claude Code)

The prototype is a faithful clickable model, not a production codebase. When building for real:

- Implement genuine auth, accounts, sessions, and persistence in place of the simulated flow.
- Wire a real newsletter service.
- Serve over http/https so inline YouTube embedding works; note bare-file hosting triggers a YouTube configuration error.
- Progressively replace search resources with curated video IDs.
- Preserve the module locking model, the free-first-module principle, the design system, and the honesty guardrails (clear coming-soon states, honest handling of non-embeddable resources, no dark patterns at the signup gate).
