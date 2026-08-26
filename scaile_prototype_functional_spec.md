# ScAile Prototype, Functional and Design Specification

Document type: Build specification for the ScAile prototype
Product: ScAile (spelled with a capital A on purpose, reads as Sc-AI-le / "scale")
Status: Current as of the latest prototype build
Audience: Whoever builds the real product, including future work in Claude Code

This document describes exactly what the prototype does, screen by screen and interaction by interaction, so the production build can reproduce the intended experience without guesswork. Everything here reflects the prototype as built. Where the prototype only simulates something that needs real engineering (authentication, video embedding on a real domain), that is called out explicitly.

---

## 1. What ScAile Is

ScAile is a learning and community platform for micro SaaS founders. Its core belief, stated in the product's own mission line, is that founders who can build a product often do not know how to get it in front of anyone, and that distribution is a learnable skill. The platform teaches distribution through structured courses, backed by curated third party video resources, and is intended to also offer a founder community and events. Community and events are deliberately not built yet and are shown as coming soon.

The product name is always written ScAile, with the A capitalized, because the AI inside the word is intentional.

---

## 2. Global Design System

Consistency across the whole prototype is a hard requirement. Every screen draws from one shared set of tokens and component styles. The production build should preserve these as design tokens.

### 2.1 Color tokens

- Background base (void): very dark near black with a violet tint, #0B0A14
- Surface (granite): #15121F
- Raised surface (granite 2): #1D1930, used for cards and panels
- Border line: #2C2743; softer border: #221E38
- Primary text (ink): #F2EFFA
- Dimmed text (ink dim): #A79FC2
- Faint text (ink faint): #6E6690
- Primary accent (violet): #9B7BF0, deep violet #7A57D6
- Secondary accent (green): #4FD8A6, deep green #2FAE84
- Tertiary accent (pink): #E97FC0
- Text on accent surfaces (onaccent): dark indigo #1B1030, used for text sitting on violet or green fills so it stays legible

The palette is an "aurora on dark" scheme: violet leads, green marks positive or cleared states, pink is used sparingly as a third highlight. Color must never be the only signal for meaning, since some viewers cannot rely on it.

### 2.2 Typography

- Display font (headings): Fraunces, a serif, weights 500 to 700, with occasional italic for pull quotes
- Body and UI font: Manrope, weights 400 to 800
- Monospace (labels, stats, eyebrows, sequence numbers): IBM Plex Mono

### 2.3 Recurring components

- Eyebrow: a small uppercase monospace label with a short leading dash, used above section headings
- Swoosh underline: a hand drawn SVG stroke placed under one key phrase in a headline, alternating violet and pink. Used on the hero headline and the "running a real bootstrapped business" heading. This is a signature brand detail, not a straight underline.
- Buttons: one shared button system. Primary is a violet gradient with dark text. Outline is transparent with a border that turns green on hover. A block modifier makes a button full width. Disabled buttons go flat gray with a not-allowed cursor.
- Cards: raised granite-2 surface, soft border, rounded 14px corners, border turns violet on hover for interactive cards.
- Avatars: circular, monospace initials, violet gradient for the user, green gradient for others.
- Radius standard: 14px for large surfaces, 8 to 12px for smaller controls.

### 2.4 Cursor rule (explicit guardrail)

Every interactive element shows the pointer (finger) cursor: buttons, links, role=button elements, cards that act as buttons, select menus, and clickable labels. Anything disabled shows the not-allowed cursor. This is enforced as a global rule, not per element, so nothing clickable is ever left with a default arrow.

### 2.5 Motion and accessibility

- Smooth scrolling between pages and to the video player.
- Hover transitions are short (about 0.15s).
- A reduced-motion media query removes animation for users who ask their system to minimize motion.
- Visible focus outlines (green) on keyboard focus.

---

## 3. Global Layout

### 3.1 Header (persistent, sticky)

The header stays fixed to the top on every page and has three zones:

Left, the brand: the ScAile wordmark with the AI picked out in a violet-to-pink gradient, and a small monospace tagline beneath it reading "Scale what you already built." Clicking the brand returns to the home page. The tagline hides on narrow screens.

Center, the navigation: three items, Community, Events, and Education. Education has a hover dropdown (see 3.2). Stage-based navigation was intentionally removed and must not appear.

Right, the account zone: this swaps based on login state.

- Logged out: a text "Sign in" link and a violet "Start learning" button.
- Logged in: a profile chip showing the user's avatar initials and name (see Section 8).

### 3.2 Education dropdown (hover)

Hovering the Education nav item reveals a dropdown listing both courses, each with a title and a one-line description:

- Distribution fundamentals, "The full beginner path, twelve modules in sequence"
- AI for distribution, "Applying AI to distribution work, coming soon"

Clicking Distribution fundamentals opens that course directly. Clicking AI for distribution navigates to the Education page (the course itself is coming soon, see Section 7). The dropdown appears on hover and animates in; it must be reachable and usable, and in production should also open on keyboard focus for accessibility.

### 3.3 Footer

A single line noting this is a prototype not connected to real accounts, payments, or third party services.

### 3.4 Page model

The app is a single page with several "pages" (home, community, events, education) that show and hide. Only one is visible at a time. Navigating always scrolls to top. Leaving Education always closes any open course and clears any playing video.

---

## 4. Home Page

The home page is a scrolling sequence of sections, in this order:

1. Hero: eyebrow "Our mission," a large headline stating the mission ("Every founder who can build deserves to know how to be found," with "be found" underlined by the violet swoosh), a supporting line describing ScAile as a learning and community platform, and two buttons: "Start learning" (opens the signup modal) and "Browse education" (goes to the Education page).

2. Newsletter: a centered card inviting a newsletter signup, with a single email field and a Subscribe button, plus three credibility stats (founders on the list, emails per week, countries reached). On submit with a non-empty value, the form is replaced by a green confirmation line. This is a simulated capture, no email is stored.

3. Flagship course: a highlighted panel for Distribution fundamentals describing the three-phase arc, showing three stats (12 modules, 3 phases, first module free), and a "See the full course" button that opens the course directly.

4. Reality check: eyebrow "No hype," a heading with the pink swoosh under "running a real bootstrapped business," and three numbered honest statements about what bootstrapping actually looks like.

5. Offerings: "Three ways in," three cards linking to Education, Community, and Events. (Reduced from an earlier five to three when stage and other sections were removed.)

6. Testimonials: three founder quotes with avatar, name, and product descriptor. These are fictional and clearly illustrative.

---

## 5. Community Page

Not a functional feature yet, shown as a friendly coming-soon screen. It has a construction emoji, a dashed-border card, a "Coming soon" badge, a heading ("The community is being built, brick by brick"), a short explanation that small stage-matched founder groups are planned but not open, and a note steering the visitor to the newsletter to hear when it opens. The tone is warm and deliberate, not an error.

The community concept behind this (small matched groups of founders) is documented in the Solution PRD and should be preserved as intent, even though it is not implemented here.

---

## 6. Events Page

Same coming-soon treatment as Community, with a calendar emoji. Heading "Events are on the way," copy promising live workshops, teardowns, and founder sessions rather than recycled webinars, and a note pointing to the newsletter for first event dates.

---

## 7. Education Page

The Education page has two states that swap in place: the course list, and a single course's detail view.

### 7.1 Course list

A heading explains there are two courses and that the first module of Distribution fundamentals is free with no signup. Below it, two course tiles:

- Distribution fundamentals: clickable, shows "12 modules, first one free." Clicking opens its detail view.
- AI for distribution: shown at reduced opacity with a not-allowed cursor and a pink "Coming soon" label. It is not clickable and opens nothing.

### 7.2 Course detail view (Distribution fundamentals)

Opening the course hides the list and shows:

- A "Back to courses" link that returns to the list and clears any playing video.
- The course title and description, centered.
- A video player stage (hidden until a video is played, see 7.4).
- The module accordion: all 12 modules in fixed sequence, 01 through 12, each a collapsible block.

The 12 modules, in order, are: What Is Distribution?; SaaS Business and Growth Economics; Customer Research and ICP; Positioning and Messaging; Distribution Strategy; Founder Led Distribution; Social Distribution; Content Distribution; Community Distribution; SEO Fundamentals; Landing Pages and Conversion; Basic Outbound. The sequence is meaningful and must be preserved.

### 7.3 Module locking (core guardrail)

This is the access model and must be reproduced exactly:

- Module 01 is always unlocked, for everyone, logged in or not. It opens expanded by default.
- Modules 02 through 12 are locked for logged-out visitors. A locked module shows a padlock icon instead of the expand chevron. It still displays a panel, but that panel contains only a "Sign up free to unlock this module and the rest of the course" message with a "Sign up to unlock" button.
- Clicking anywhere on a locked module bar, or its unlock button, opens the signup modal.
- Once the user authenticates, every module unlocks immediately. If they are inside the course when they sign in, the module list re-renders in place so the padlocks turn into real content without a page reload.
- Signing out re-locks modules 02 through 12 again.

### 7.4 Resources and video playback

Each unlocked module expands to a list of resource rows in sequence. Every resource row has:

- A play control on the left. Real videos get a violet play triangle. Search-type resources get a bordered outward-arrow icon.
- A title and a semicolon-separated list of topics covered.
- Priority badges: "Core" (violet) or "Supporting" (muted). Search resources also get a pink "Find on YT" badge.

There are two resource types, and they behave differently on purpose:

Video resources (12 of them across the course) have a real YouTube video ID. Clicking play shows the inline player stage at the top of the course: an embedded YouTube player that plays inside the application, with the module label, resource title, and topics beside it, plus an "Open on YouTube" link and a "Close" button. Behind the embed sits a fallback message with a "Watch this lesson" button, in case the embed cannot load.

Search resources (the majority) are YouTube search queries, not specific videos. YouTube does not allow search pages to be embedded, so these cannot play inline. Clicking them opens the YouTube search in a new browser tab. They are visually marked distinctly ("Find on YT" badge, arrow icon) so the difference is honest and visible rather than a broken player.

### 7.5 Inline video, important technical guardrail

The requirement is that videos play inside the application, not on YouTube's site. The prototype does this with a standard YouTube iframe embed. Two real-world constraints must be understood by the production team:

1. Embeds are rejected when the page is opened as a bare file (file://). YouTube returns a configuration error (error 153). The page must be served over http or https. On localhost or a real domain, inline playback works.
2. Some sandboxed preview frames block iframes entirely; that is a property of the viewer, not the code.
3. Only real video IDs can embed. Search queries never can. To make every resource play inline in production, each search entry must be replaced with one chosen video ID. The data structure already supports this: switching a resource from a search to a video makes it embed automatically. This also matches the course design intent of curating one high-quality resource per competency rather than sending people to a search page.

---

## 8. Authentication and Profile (simulated)

Authentication in the prototype is a faithful simulation of the intended flow. It has real form behavior and validation but no backend; no account is actually created or persisted. Production must implement this for real.

### 8.1 What triggers auth

The signup or signin modal opens from: the header "Start learning" button (signup), the header "Sign in" link (signin), the hero "Start learning" button (signup), and any locked module or its unlock button (signup).

### 8.2 The auth modal

A centered modal with a close control. It adapts to two modes:

- Signup mode: title "Create your account," fields for Name, Email, and Password, a "Create account" button, and a link to switch to signin.
- Signin mode: title "Welcome back," fields for Email and Password only (no name), a "Sign in" button, and a link to switch to signup.

Both modes offer a "Continue with Google" social button above a divider. The social path completes auth immediately with a placeholder founder identity.

The modal always shows a small note that this is a prototype and no real account is created. It closes on the X or by clicking the backdrop outside the modal.

### 8.3 Validation

- Name is required in signup mode.
- Email must match a standard email pattern.
- Password must be at least 6 characters.
- Invalid fields highlight in pink with an inline error message. Submission is blocked until all validations pass.

### 8.4 On success

- The user is marked logged in and their display name is derived (the entered name for signup, or the part of the email before the @ for signin).
- The modal closes and the form fields reset.
- The header account zone swaps to the profile chip.
- Every course module unlocks. If the user is inside the course, the module list re-renders in place.

### 8.5 Profile chip and menu

Once logged in, the header right shows a profile chip: a circular avatar of the user's initials plus their name. Clicking it opens a dropdown menu showing:

- Avatar, name, and email at the top.
- Plan: Free.
- Course access: All modules.
- Member since: Today.
- A "Sign out" button.

Signing out returns the header to the logged-out state and re-locks the modules.

Note on placement: the profile chip sits in the top right of the header, alongside where sign in previously was, with the brand remaining top left. This is the conventional pattern.

---

## 9. Guardrails and Principles (summary)

Behavioral and content guardrails baked into the prototype, to preserve in production:

1. Honesty over illusion: search-type resources are clearly marked as non-embeddable and open externally, rather than pretending to be inline videos. The video fallback communicates gracefully rather than showing a dead frame.
2. Free first taste: module 01 is always open, so a visitor can experience real value before being asked to sign up. The gate comes after value is shown, not before.
3. No dark patterns in the gate: locked modules explain plainly what signing up unlocks; they do not hide the module list or mislead.
4. Coming-soon honesty: Community and Events are openly marked as not ready rather than filled with fake activity.
5. Prototype transparency: the auth modal and footer both state plainly that nothing is real or stored.
6. Accessibility: pointer cursors on everything clickable, visible focus states, reduced-motion support, and color never used as the sole signal.
7. Brand consistency: one design system throughout, the ScAile spelling preserved with its capital A, and the swoosh underline used as a deliberate signature.
8. Stage feature fully removed: no revenue-tier segmentation, stage picker, or related personalization appears anywhere. This was a deliberate scope decision.

---

## 10. What Is Simulated vs Real (for the production team)

Real and functional in the prototype:

- All navigation, page switching, and the Education dropdown.
- Module locking and unlocking logic.
- Inline YouTube embedding for real video IDs (works when served over http/https).
- Auth form validation and the full signup/signin/profile/signout flow as a client-side simulation.
- Newsletter capture as a simulated confirmation.

Needs real engineering in production:

- Actual authentication, accounts, sessions, and persistence.
- A real newsletter integration.
- Replacing search-type resources with chosen video IDs for full inline playback.
- Real community and events features.
- Any payment or plan logic (currently everything is labeled Free).

---

## 11. Known Deferred Decisions

- Monetization is undecided. Everything is currently labeled Free.
- The AI for distribution course has no content yet.
- Community group matching, cadence, and events programming are intent, not implementation.
- The earlier stage/revenue-tier personalization concept has been removed from the product for now and would need a deliberate decision to reintroduce.
