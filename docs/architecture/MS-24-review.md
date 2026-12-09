---
type: AI Review
title: Review for Styling Improvements
description: Round 5 positive — the CV timeline fly-in (useTimelineAnimation) is fully removed per RR4-1; timeline renders statically, only PeekCollapse animates; checks pass.
tags: [MS-24, review]
timestamp: 2026-12-09T12:25:00+01:00
verdict: positive
---

## Round 1 — 2026-12-09T08:05:00+01:00

### Scope

- Concept `MS-24-styling-improvements.md` (status approved, user decisions U1–U3, D1–D12),
  test concept `MS-24-tests.md`, design copy `docs/design/MS-24/` (README, `Main.dc.html` /
  `Mobile.dc.html` values for header, hero, sections, `.peek` / `.peek2`, `.xbtn` / `.xbtn2`,
  font sizes).
- Code (uncommitted on `feature/MS-24-styling-improvements` vs. `main`): new
  `PeekCollapse.vue`, `IconExpandMore.vue`, `IconExpandLess.vue`, `utils/peekSplit.ts`;
  changed `AppNavigation.vue`, `HomeSection.vue`, `ProjectsSection.vue`, `AboutSection.vue`,
  `TimelineEntry.vue`, `ProjectCard.vue`, `ContactForm.vue`, `ImpressumPage.vue`,
  `DataProtectionPage.vue`, `variables.css`, `base.css`, `data/timeline.ts`, i18n types/de/en.
- Tests: new `PeekCollapse.spec.ts` (44), `peekSplit.spec.ts` (9); changed About/Projects/
  Contact/Home sections, AppNavigation, TimelineEntry, ProjectCard, legal pages, baseStyles,
  icons, timeline specs.
- Docs: index (concept + tests entries), log rows, MS-20 superseded note.
- Checks in `app/`: `npm run test:unit -- --run` (28 files, 1629/1629 passed),
  `npm run lint:check` (clean), `npm run build` (type-check + vite build OK).

Verified against concept and design:

- **Header (D1–D3):** transparent sticky header without background/blur/border; pill 56px,
  `0 8px 0 12px`, full radius, 70% surface + blur + outline-variant border; container padding
  12px; brand 40px/6px, wordmark 20/28, nav links 44px, gap 8px. Mobile: absolute panel
  `8/16/16px`, radius 16, overflow hidden, 54px bar row `0 4px 0 16px`, brand 32px/4px,
  in-panel menu with top border and 8px padding, links 48px radius 12. Script, ids and ARIA
  unchanged. Matches the design HTML.
- **Hero / scroll (D4, D5):** `margin-top: -var(--nav-height)`, `max(640px, 100svh)`,
  padding 144/120px, gradient-end tinted background, monogram 300/200px.
  `scroll-margin-top: 0`; section top padding (112/96px) exceeds the pill bottom edge
  (68/64px). The negative margin collapses through `<main>` inside `.app-content` as intended.
  Legal pages keep 64/48px via scoped `padding-block` (higher specificity than `.section`).
- **Type scale (D6):** all 13 variables at the MS-24 values; `--font-field` /
  `--font-button` used by the contact field and submit button. Cross-checked the inline sizes
  of `Main.dc.html` and `Mobile.dc.html`: identical except display 44 → 38 on mobile.
- **Spacing (D7):** section 112/96px, mobile page padding 16px, Contact bottom 96/64px kept,
  1180px content width kept (U1), `IMAGE_SIZES` mobile term 82px.
- **PeekCollapse (D8, D10, U3):** markup, props, classes, custom properties and CSS values
  match the concept and design (`max-height` 150/120 and 130/110, mask `#000 35%`, 0.45s,
  toggle offsets -42/0 and -10/-10, 48px button, inverse/tonal variants incl. focus ring on
  the dark gradient). Measured height: `ResizeObserver` on the `flow-root` content, synchronous
  measurement on expand, px ⇄ px transition, `settled` only on `transitionend.self` of
  `max-height` while expanded, fallback `none`, observer disconnected on unmount. Collapse
  scrolls the region into view only when its top is above the viewport; never on expand.
- **Split and lists (D9, D9a, D11):** `splitForPeek` is pure; no wrapper for ≤ 2 entries.
  Projects: 2 cards + 2 in `#projects-more`. Timeline: all 8 `timelineEntries`, global index
  for side / ref / `first` / capped `--delay`, second `<ol start="3">`, fade connector inside
  the region (outside only without hidden entries); `latestTimelineEntries` and
  `LATEST_TIMELINE_ENTRY_COUNT` removed with no remaining consumer. `:first-child` replaced by
  `timeline-entry--first`. Four i18n keys in types/de/en.
- **Tests:** the test concept's cases are present and exercise the behaviour, not only the
  happy path (e.g. `transitionend` from other properties / bubbled from the slot / while
  collapsed, scroll at top 0 vs. negative, 0 height, missing `ResizeObserver`, ≤ 2 entries via
  `vi.doMock`).

### Findings

None.

Non-blocking notes (no action required for this story):

1. **`inert` fallback (tester note 1)** — `PeekCollapse.vue` `:inert="!expanded"`. Vue 3.5
   (`shouldSetAsProp` → `key in el`) sets the `inert` **property** in every browser that
   supports inert, so the attribute is added/removed correctly in production. Only where the
   property does not exist (jsdom, browsers without inert support) Vue falls back to
   `setAttribute('inert', false)`, i.e. `inert="false"`; those environments ignore inert anyway,
   so there is no user-visible effect. The suggested `:inert="!expanded || undefined"` would make
   the DOM output environment-independent and would let `PeekCollapse.spec.ts` drop its
   `HTMLElement.prototype.inert` shim — optional hardening (developer, plus tester for the
   shim). Note that D10's wording ("renders as a boolean attribute") describes the result,
   not the mechanism.
2. **Identical `aria-label` on both timeline `<ol>` (tester note 2)** — `AboutSection.vue`.
   This is the explicit concept decision (D9: "both lists carry the same label"). While
   collapsed the second list is inert and not announced; when expanded a screen reader reads
   two lists named "Beruflicher Werdegang" with 2 and 6 items, which is understandable. If the
   manual VoiceOver check (test concept item 10) finds it confusing, the second list could drop
   its label (it is the continuation inside the labelled disclosure) — architect decision, not
   a defect.
3. **`settled` depends on a real `max-height` change** — `PeekCollapse.vue`. If the hidden
   content were ever shorter than or equal to `--peek-collapsed-height`, or no height could be
   measured (fallback `none`, not animatable), no `transitionend` fires and the expanded region
   keeps `overflow: hidden` (only card shadows would be clipped; content is not, because
   `max-height` is then ≥ content). Not reachable with today's data (hidden projects and CV
   entries are far taller than 150/130px) and covered by the concept's accepted fallback.

### Verdict

positive

## Round 2 — 2026-12-09T08:15:00+01:00

### Scope

- Concept section "User Review Round 1 (2026-12-09)" (R1, R2) in
  `MS-24-styling-improvements.md`; updated `MS-24-tests.md` (R1/R2 cases, manual checks 12–13).
- Code: `AppNavigation.vue` (desktop `.nav-pill` and `.nav-link` radii),
  `ProjectsSection.vue` (`.projects-section__more`).
- Tests: `AppNavigation.spec.ts`, `ProjectsSection.spec.ts`, `AboutSection.spec.ts`,
  `PeekCollapse.spec.ts`, `baseStyles.spec.ts` (R1/R2 assertions).
- Checks in `app/`: `npm run test:unit -- --run` (28 files, 1640/1640 passed),
  `npm run lint:check` (clean), `npm run build` (type-check + vite build OK).

Verified:

- **R1 (deliberate user deviation from the design's 9999px):** desktop `.nav-pill` uses
  `border-radius: var(--radius-lg)` (16px), desktop `.nav-link` `var(--radius-md)` (12px); the
  hover / `.is-active` rules set no own radius, so they follow the link shape. Mobile panel (16px)
  and menu links (12px) unchanged. The only remaining `--radius-full` is the mobile-only
  `.menu-button`, which the concept leaves out of scope on purpose. Tests assert both radii and
  the absence of `--radius-full` on the desktop link.
- **R2:** `.projects-section__more` sets `--peek-toggle-offset-expanded: var(--spacing-xl)`
  (32px); collapsed offset stays -42px, no mobile override, so 32px on both breakpoints.
  `PeekCollapse.vue` unchanged (neutral `0px` default). The concept's cause analysis
  (offset 0 put the translucent button directly on the last card's border and shadow) fits the
  code. Timeline stays at -10px in both states, guarded by a new `AboutSection` assertion.
- Round 1 results and non-blocking notes still hold; nothing else changed.

### Findings

None.

### Verdict

positive

## Round 3 — 2026-12-09T08:35:00+01:00

### Scope

- Design refresh to artifact version `1796800619-c5c0`: README section "Refresh after user
  review round 2", `screens/Main.round2.diff` and `screens/Mobile.round2.diff` (every changed
  line checked), new `screens/*.dc.html` (mobile `aspect-ratio` values re-checked: all 16 / 10).
- Concept section "User Review Round 2 (2026-12-09)" RR2-1 … RR2-5; updated `MS-24-tests.md`
  (manual checks 14–18).
- Code: `variables.css`, `ContactForm.vue`, `AboutSection.vue`, `TimelineEntry.vue`,
  `ProjectCard.vue`; unchanged `AppNavigation.vue` / `AppFooter.vue` width formula.
- Tests: `baseStyles`, `ProjectCard`, `ContactSection`, `AboutSection`, `TimelineEntry` specs.
- Checks in `app/`: `npm run test:unit -- --run` (28 files, 1683/1683 passed),
  `npm run lint:check` (clean), `npm run build` (type-check + vite build OK).

Verified against the new design values:

- **RR2-1 width:** `--container-max-width: 1120px`. Header and footer keep
  `calc(var(--container-max-width) + 2 * var(--page-padding-inline))` with 32px inline padding
  = 1184px, exactly the design's new header/footer wrapper; sections use the 1120px cap.
- **RR2-2 card paddings:** `--spacing-card: 28px`, new `--spacing-card-compact: 20px`. Project
  card 24px (`--spacing-lg`) / mobile 20px; profile card 28 / 20px; timeline card 20px on both
  breakpoints (no mobile override left); contact form card 28 / 20px. `--spacing-card` has no
  other consumers. Inner gaps unchanged, as in the design.
- **RR2-3 contact fields:** `.form-field` 48px, `0 12px`, `--font-field` 400 16/24; textarea
  144px, `10px 12px`; submit button (56px, 600 18/24) and labels unchanged — matches both
  screens.
- **RR2-4 project card (desktop):** grid `minmax(0, 1fr) minmax(0, 1fr)`, rows `auto auto`,
  column-gap 40px, row-gap 20px, padding 24px; title `--font-headline-sm` 22/30 (mobile keeps
  `--font-headline-md` 24/32, which the legal pages still use); carousel / placeholder in
  `grid-column: 1; grid-row: 2`; new `.project-card__body` (column 2, row 2, `align-self:
  start`, `min-width: 0`, flex column, gap 16px) wrapping description (`max-width: 60ch`), chips
  and links in that order, the lightbox outside it; images and placeholder `40 / 27`; links 44px.
  Mobile: padding 20px, body gap 24px, 16 / 10 images and placeholder, 48px full-width links —
  matches `Mobile.dc.html`.
- **`IMAGE_SIZES`:** recomputed independently — mobile `100vw − 2×16 − 2×20 − 2×1 = 100vw − 74px`,
  × 0.86 (86% slide); desktop column `(100vw − 64 − 48 − 2 − 40) / 2`, × 0.84 = `(100vw − 154px)
  × 0.42` up to 1184px; cap `(1120 − 90) / 2 × 0.84 = 432.6 → 433px`. The constant and its comment
  agree.
- **RR2-5:** R1 radii now equal the design (`16px` bar, `12px` links); R2 32px expanded offset
  kept; peek values, fonts, hero and section padding unchanged.
- **Tests:** every RR2 value above is asserted (source level for CSS, DOM level for the
  `.project-card__body` order and placement, the `IMAGE_SIZES` string on every image).

### Findings

None.

Non-blocking note: D7 / D12 of the concept still say "content width stays 1180px"; the
"User Review Round 2" section explicitly supersedes them (RR2-1), so the concept is consistent,
but a short "(superseded by RR2-1)" marker at those two places would help later readers
(architect, optional).

### Verdict

positive

## Round 4 — 2026-12-09T08:45:00+01:00

### Scope

- Design refresh `1796801299-d210`: README "Refresh after user review round 3",
  `screens/Main.round3.diff` (5 lines: three project `article`s, profile `.card`, contact
  `form.card` 28px → 16px); `Main.dc.html` now contains no `border-radius: 28px`. Mobile unchanged.
- Concept section "User Review Round 3 (2026-12-09)" RR3-1; `MS-24-tests.md` check 19.
- Code: `base.css` (`.card`), `ProjectCard.vue` (`.project-card`), `variables.css`.
- Tests: `baseStyles.spec.ts`, `ProjectCard.spec.ts`.
- Checks in `app/`: `npm run test:unit -- --run` (28 files, 1690/1690 passed),
  `npm run lint:check` (clean), `npm run build` (type-check + vite build OK).

Verified:

- `.card` and `.project-card` use `border-radius: var(--radius-lg)` (16px) — the same token as
  `.nav-pill` and the mobile panel — and the now redundant mobile radius overrides are gone.
- `--radius-xl` is removed from `variables.css` and referenced nowhere in `app/src` (grep);
  a test scans all sources for it.
- No `.card` consumer overrides the radius in its scoped styles (profile card, contact form,
  legal cards); the legal cards becoming 16px is the concept's stated intended side effect.
  Images, fields, chips, buttons and timeline cards keep their tokens.
- Tests assert the `.card` / `.project-card` radius, the absence of a mobile override and of
  `--radius-xl`, and `--radius-lg: 16px`.
- Rounds 1–3 still hold.

### Findings

None.

### Verdict

positive

## Round 5 — 2026-12-09T12:25:00+01:00

### Scope

- Concept section "User Review Round 4 (2026-12-09)" RR4-1 and its superseded markers in D9 /
  D9a; `MS-24-tests.md` rows for RR4-1, test doubles note, manual check 20; `index.md`,
  `log.md`, MS-20 concept note.
- Code: `AboutSection.vue`, `TimelineEntry.vue`; deleted `composables/useTimelineAnimation.ts`
  and `__tests__/useTimelineAnimation.spec.ts`.
- Tests: `AboutSection.spec.ts` ("static timeline (MS-24 RR4-1)"), `TimelineEntry.spec.ts`
  ("static entry (source level, MS-24 RR4-1)").
- Checks in `app/`: `npm run test:unit -- --run` (27 files, 1684/1684 passed),
  `npm run lint:check` (clean), `npm run build` (type-check + vite build OK).

Verified:

- No leftovers in `app/src`: grep for `useTimelineAnimation`, `visibilityMap`, `entryRefs`,
  `setEntryRef`, `isVisible` / `is-visible`, `timeline-entry--visible` and `--delay` only hits
  the spec files that assert their absence. The only remaining `IntersectionObserver` user is
  `useActiveSection` (independent, unchanged).
- `AboutSection.vue`: no `:ref`, `:is-visible` or `--delay` style bindings on either list; the
  `ComponentPublicInstance` import is gone; the global `index` still drives `side` and `first`;
  `splitForPeek`, the two `<ol>`s, `PeekCollapse` and the fade connector are unchanged.
- `TimelineEntry.vue`: `isVisible` prop, visible class binding, initial-hidden rule, visible
  rule and the reduced-motion block that only reset them are removed; no dead CSS remains
  (every rule targets an element/class that is rendered). `data-entry-id`, `first`, axis line,
  dot and RR2-2 card padding are kept.
- Other animations unaffected: `AnimatedLogo.vue` and `composables/` (apart from the deletion)
  have no diff against `main`; the HomeSection diff does not touch `hero-rise`; the brand
  cursor blink in `AppNavigation.vue` and the PeekCollapse `max-height` / `margin-top`
  transitions are intact; the global reduced-motion rule in `base.css` is untouched.
- Tests are meaningful: the DOM tests would fail if a `--delay` style, the visible class or an
  `IntersectionObserver` (stubbed spy) came back; the source checks scope to dot/card rules and
  guard against vacuous passes ("finds the dot and card rules it checks"); the stale fly-in
  tests were removed rather than inverted. Test count in `MS-24-tests.md` (27 files, 1684)
  matches the run.
- Rounds 1–4 still hold (pill header and R1 radii, peek lists and R2 offset, type scale,
  1120px width, card paddings, project card grid / `IMAGE_SIZES`, 16px card radius); no file
  outside the RR4-1 scope changed since round 4 apart from docs.

### Findings

None.

Non-blocking note (architect, optional): three places in
`MS-24-styling-improvements.md` still describe the removed fly-in without a "superseded by
RR4-1" marker — the Affected Components row for `AboutSection.vue` ("capped `--delay` (D9)";
a separate round-4 row below it does record the removal), the data-flow diagram
("global index → side, delay, ref, first") and the original test plan for
`AboutSection.spec.ts` ("`--delay` 0 / 0.15 / 0.3s and 0.3s for entries 4–8"). The RR4-1
section is unambiguous, so this does not affect the implementation.

### Verdict

positive
