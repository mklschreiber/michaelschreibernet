---
type: Architecture Concept
title: Styling Improvements — Floating Pill Header, Peek Lists and Smaller Type Scale
description: Applies the MS-24 design update to the onepage — a floating pill app bar (rounded panel on mobile) with the hero under it, a one-step smaller type scale and more section spacing, and a reusable PeekCollapse component that shows the first two projects / CV entries fully, lets the rest peek out faded and toggles them with an accessible, localized button; the expanded timeline shows the full CV and the expanded height is measured.
tags: [MS-24, components, views, styles, i18n messages, data modules, utils, tests]
timestamp: 2026-12-09T18:00:00+01:00
status: approved
---

## Story

As a visitor of michaelschreiber.net, I want the one-page site updated to the latest design
concept — a floating pill-shaped header, projects and CV timeline lists that show the first 2
entries fully and the 3rd only partly with an expand/collapse button, and adjusted font sizes —
so that I have a great user experience.

Jira: MS-24 — https://mklschreiber.atlassian.net/browse/MS-24

Acceptance criteria (verbatim from the ticket):

- AC-1 Updated styling of the header (Pill, bigger font)
- AC-2 Expand and collapse of the projects / CV only the last 2 elements are shown completely
  and the 3rd element is shown only partly
- AC-3 Font ist adjusted

AC-2 is read as in the design: the **first two** entries in display order are fully shown,
every entry from the 3rd on sits in one peeking, fading wrapper with a toggle button.

Design (source of truth for all values): [docs/design/MS-24/README.md](../design/MS-24/README.md)
with `screens/Main.dc.html` (desktop), `screens/Mobile.dc.html` (mobile) and
`ds/michaelschreiber-net/tokens.json`. The PNGs are for layout only. The README lists every
change against the MS-20 copy (`docs/design/MS-20-1/`); this concept maps them onto the app,
which was built by [MS-20](MS-20-redesign-onepager.md) (plus its user review rounds R1–R6).

## Current State

| Area | Today (app) | MS-24 design |
|---|---|---|
| Header | Full-width sticky bar, 70% surface + blur, bottom border; brand tile 48px, wordmark 24/32, nav links 48px high, `--font-label-md` 18/24 | Transparent sticky header; the bar is a floating **pill** (56px, radius full, translucent + blur, 1px outline-variant border); brand 40px, wordmark 20/28, nav links 44px, 16px |
| Mobile header / menu | 72px bar, opaque dropdown panel below (`top: 100%`), links 56px/18px, no radius | Rounded panel (`top: 8px; left/right: 16px`, radius 16) containing a 54px bar row and the dropdown nav; links 48px/16px, radius 12 |
| `scroll-margin-top` | `var(--nav-height)` (80/72) | `0` |
| Hero | `min-height: max(560px, calc(100svh - 80px))`, starts below the header | `margin-top: -80px` (mobile -72), `min-height: max(640px, 100svh)`, light-blue gradient, padding 144/120px |
| Type scale | `variables.css` = tokens.json scale (display 52/60 …) | One step smaller (display 44/52 …) — see D6 |
| Section padding | 64px 32px (mobile 48px 24px) | 112px 32px (mobile 96px 16px) |
| Content width | 1180px (MS-20 R1: design 1312 − 10%) | 1376px |
| Projects list | All 4 cards (`projects.json`, ids `[4, 1, 3, 2]`) | 2 cards + peek wrapper + "Alle Projekte anzeigen" |
| CV timeline | 3 entries (`latestTimelineEntries`, MS-20 AC-6) in one `<ol>`, dashed fade connector after it | 2 entries + peek wrapper (3rd entry + connector) + "Mehr anzeigen"; per user decision U2 the wrapper holds the **rest of the full CV** |

Real data counts: `projects.json` has **4** entries (so collapsed: 2 full, the 3rd peeks, the 4th
is fully hidden); `latestTimelineEntries` has **3** today, but the full CV `timelineEntries` has
**8** — after U2 the timeline shows all 8 (2 full, the 3rd peeks, entries 4–8 hidden until
expanded).

## User Decisions (2026-12-09)

- **U1 — Content width stays 1180px** (MS-20 R1), not the design's 1376px. See D7.
  *Superseded by RR2-1 (user review round 2): the user's updated design sets 1120px.*
- **U2 — The timeline shows the full CV.** Collapsed: the first 2 entries fully, the 3rd peeking,
  entries 4–8 hidden; expanded: all 8 entries of `timelineEntries`. This **supersedes MS-20 AC-6**
  ("only the newest 3 CV entries") and MS-20 D14's `latestTimelineEntries`. See D9a.
- **U3 — The expanded height is measured**, no fixed 1400px cap: the region animates to its real
  content height, follows later content/size changes and respects reduced motion. See D8.
- Header font sizes follow the design (D1).

## Architecture Decisions

### D1 — Header font sizes follow the design (user decision, 2026-12-09)

AC-1 says "bigger font", but the design makes the header **smaller**: nav link 18 → 16px,
wordmark 24/32 → 20/28 (desktop; mobile stays 20/28), brand tile 48 → 40px (mobile 40 → 32px),
mobile menu links 18 → 16px. The user decided on 2026-12-09 to **take the design values**. The
"bigger font" in the AC is therefore not implemented; the header follows
`docs/design/MS-24` exactly as specified in D2/D3.

### D2 — Desktop app bar: transparent sticky header with a floating pill

`AppNavigation.vue` keeps its behaviour (props, `useSectionNavigation`, `useBrandTitle`, menu
state, Escape handling, route-change close, ids and ARIA). Only the markup gets one wrapper
level more and the CSS changes:

```html
<header class="nav-header">                 <!-- sticky, transparent -->
  <div class="nav-container">               <!-- content-box width, padding 12px page-padding -->
    <div class="nav-pill">                  <!-- pill (desktop) / rounded panel (mobile) -->
      <div class="nav-bar">                 <!-- brand + menu button -->
        <a class="brand">…unchanged MS-18 markup…</a>
        <button class="menu-button" …>…</button>
      </div>
      <nav id="main-navigation" class="navigation" …>…</nav>
    </div>
  </div>
</header>
```

- `.nav-header`: `position: sticky; top: 0; z-index: var(--z-sticky); height: var(--nav-height)`;
  **no** background, **no** backdrop-filter, **no** border. (It must not get a filter or
  opacity, or it would become the backdrop root of the pill again — see MS-20 D10.)
- `.nav-container`: `max-width: calc(var(--container-max-width) + 2 * var(--page-padding-inline))`
  (unchanged R4 formula), `height: 100%`, `margin: 0 auto`,
  `padding: 12px var(--page-padding-inline)`. The pill's outer edge is thereby aligned with the
  section content box (the R4 alignment now applies to the pill edge, not to the brand icon;
  the design does the same with its 1440px wrapper and 32px padding).
- `.nav-pill` (desktop): `display: flex; align-items: center; justify-content: space-between;
  gap: var(--spacing-lg); height: 56px; padding: 0 8px 0 12px; border-radius: var(--radius-lg)
  (**R1**, was `var(--radius-full)` from the design);
  background: color-mix(in srgb, var(--color-surface) 70%, transparent);
  -webkit-backdrop-filter / backdrop-filter: blur(16px) saturate(1.4);
  border: 1px solid var(--color-outline-variant)`.
- `.nav-bar` (desktop): `display: flex; align-items: center` (holds the brand; the menu button
  stays `display: none`).
- Brand: R2 gradient tile kept (MS-20 user decision), `.brand__mark` 40×40px, `padding: 6px`,
  `border-radius: var(--radius-md)`; gap 12px; `.brand__name` `font-size: 20px; line-height:
  28px`, `letter-spacing: -0.01em` (MS-18 title markup, ghost, cursor and blink unchanged).
- Nav: gap 8px. `.nav-link`: `height: 44px; padding: 0 16px; border-radius: var(--radius-md)`
  (**R1**, was `var(--radius-full)`);
  font: var(--font-label-md)` (now 500 16px/22px, D6), colours/hover/active unchanged.

### D3 — Mobile app bar: rounded panel with the menu inside

At `max-width: 768px`:

- `.nav-header` height `var(--nav-height)` (72px), still transparent.
- `.nav-container`: `padding: 0` (the panel is positioned absolutely against the header;
  `.nav-header` gets `position: sticky`, which is a containing block for absolute children).
- `.nav-pill` becomes the panel: `position: absolute; top: 8px; left: 16px; right: 16px;
  display: block; height: auto; padding: 0; border-radius: var(--radius-lg)` (16px);
  `overflow: hidden`; same translucent background, blur and 1px border as on desktop.
- `.nav-bar`: `display: flex; justify-content: space-between; align-items: center; gap:
  var(--spacing-3); height: 54px; padding: 0 4px 0 16px`.
- Brand tile 32×32px, `padding: 4px`, `border-radius: var(--radius-sm)`; wordmark 20/28
  (unchanged).
- `.menu-button`: unchanged (48px round, 28px icon, `aria-expanded`, `aria-controls`).
- `.navigation`: `display: none` → `.navigation.is-open { display: flex }`, `flex-direction:
  column; align-items: stretch; gap: 0; padding: 8px; border-top: 1px solid
  var(--color-outline-variant)`; **no** `position: absolute`, no own background, no bottom
  border — it is part of the panel, so the panel grows downwards. The panel is absolutely
  positioned, so it overlays the page and the sticky header height stays 72px (no content jump).
- `.nav-link` (mobile): `display: flex; width: 100%; height: 48px; padding: 0 16px;
  border-radius: var(--radius-md)` (12px), `font: var(--font-label-md)` (16px).
- **Supersedes MS-20 D10's opaque panel.** The reason for the opaque panel (a blurred panel
  nested inside the blurred header only saw the header) no longer applies: the header has no
  filter, and the whole panel — bar row and menu — is one blurred element. The open menu is
  70% surface + blur as in the design.
- Closing behaviour (link click, brand click, Escape → focus to menu button, route change) is
  unchanged.

### D4 — Scroll offset, hero under the bar, active section

- `base.css` `.section`: `scroll-margin-top: 0` (design). The header now floats over the
  section's top padding (112px desktop / 96px mobile), which is larger than the pill's bottom
  edge (12 + 56 = 68px desktop; 8 + 54 + 2 = 64px mobile), so a section title scrolled to the
  top is never covered. The `scroll-margin-top` declaration is replaced by `0`, not deleted, so
  the contract stays explicit in one place.
- `--nav-height` stays (80px / 72px): it is still the header's in-flow height and the hero's
  negative margin. It is no longer used for `scroll-margin-top`.
- `HomeSection.vue`: `margin-top: calc(-1 * var(--nav-height)); min-height: max(640px, 100svh);
  padding: 144px var(--page-padding-inline)` (mobile `120px var(--page-padding-inline)`), so the
  hero starts at the page top behind the transparent header. The header paints on top because
  it is `position: sticky` with `z-index: var(--z-sticky)`. The negative margin collapses
  through `<main>` (no padding/border), which is intended.
- `scrollToSection('home')` keeps `window.scrollTo({ top: 0 })` — correct, because the hero now
  starts at 0. Other sections keep `scrollIntoView({ block: 'start' })`; with
  `scroll-margin-top: 0` the section top lands at the viewport top. `router/index.ts`,
  `useSectionNavigation`, `useSectionUrlSync` are **unchanged**.
- `useActiveSection` is **unchanged**: its band (`rootMargin: '-40% 0px -59% 0px'`) is relative
  to the viewport and independent of the header height. Expanding/collapsing a peek list
  changes section heights; the observer reacts to the new geometry on the next scroll, nothing
  to do.
- Legal pages (`ImpressumPage`, `DataProtectionPage`) render `<main class="section legal-page">`
  below the in-flow header; they do not need the hero overlap. To keep their spacing unchanged
  despite the larger `.section` padding (D7), `.legal-page` gets
  `padding-block: var(--spacing-3xl)` (mobile `48px`) in their scoped styles.

### D5 — Hero styling (`HomeSection.vue`)

- Background: `linear-gradient(180deg, color-mix(in srgb, var(--color-gradient-end) 24%,
  var(--color-surface)), color-mix(in srgb, var(--color-gradient-end) 10%, var(--color-surface))
  60%, var(--color-surface))`.
- `AnimatedLogo` width 360 → **300px** (mobile 240 → **200px**), margins unchanged (48 / 40px).
- `h1` `font: var(--font-display-lg)` (now 44/52, D6), mobile `var(--font-display-sm)` (now
  38/46). Lead `font: var(--font-body-lg)` (now 19/28). Scroll button unchanged.

### D6 — Font scale: change the type-style variables in one place (AC-3)

The design shrinks every text style by one step; tokens.json is unchanged (it still describes the
MS-20 scale). The app uses the type-style variables of `variables.css` everywhere (MS-20 D8), and
every element using a variable changes to the same new value. So the **values** of the
variables change; component CSS keeps referencing the same names:

| Variable | MS-20 | MS-24 | Used by (examples) |
|---|---|---|---|
| `--font-display-lg` | 700 52/60 | **700 44px/52px** | section titles, hero h1, legal page title |
| `--font-display-sm` | 700 44/52 | **700 38px/46px** | the same on mobile |
| `--font-headline-lg` | 700 32/40 | **700 28px/36px** | profile name |
| `--font-headline-md` | 700 28/36 | **700 24px/32px** | project card title, legal h2 |
| `--font-title-lg` | 600 22/28 | **600 19px/26px** | timeline employer, legal h3 |
| `--font-title-md` | 500 20/28 | **500 18px/26px** | profile role, legal |
| `--font-body-lg` | 400 22/32 | **400 19px/28px** | hero lead |
| `--font-body-md` | 400 20/28 | **400 18px/26px** | section subtitle |
| `--font-body-sm` | 400 18/28 | **400 16px/26px** | project description, timeline role, form message, legal body |
| `--font-label-lg` | 600 18/24 | **600 16px/22px** | project link buttons, footer links |
| `--font-label-md` | 500 18/24 | **500 16px/22px** | nav links, contact chips, form labels |
| `--font-label-sm` | 500 16/24 | **500 15px/22px** | timeline date, footer copyright |
| `--font-label-xs` | 500 14/20 | **500 13px/18px** | project tech chips |

Two elements keep their size in the design and get new dedicated variables instead of the
shrunk ones:

- `--font-field: 400 18px/28px var(--font-family-base)` — `ContactForm` `.form-field`
  (design `.field` is still 18/28).
- `--font-button: 600 18px/24px var(--font-family-base)` — `ContactForm` `.submit-btn` (design
  `.btn` is still 600 18/24).

Rationale: one edit point, every consumer (including imprint/privacy, which share the
section/heading styles) follows the "font is adjusted" AC consistently; no per-component
literals. A comment above the type styles in `variables.css` states that they are the MS-24
scale, one step below tokens.json. Mobile sizes in `Mobile.dc.html` equal the desktop ones for
every element except the display styles (handled by `--font-display-sm`). The `--md-*`
Material Web button label sizes are not used by any rendered element and stay untouched.

### D7 — Section spacing and width

- `base.css` `.section`: `padding: 112px var(--page-padding-inline)`; mobile
  `padding: 96px var(--page-padding-inline)`.
- `variables.css` mobile `--page-padding-inline: 24px → 16px` (design mobile sections, hero and
  header panel all use 16px). The footer keeps its own fixed `padding: var(--spacing-lg)` on
  mobile (design footer is unchanged at 24px).
- `ContactSection`: padding-bottom stays 96px desktop / 64px mobile (already as designed).
- **Content width stays 1180px** *(superseded by RR2-1: 1120px)* (`--container-max-width`). The design grows the content box
  from 1312 to 1376px, but 1180px is the user's explicit MS-20 R1 decision ("10% narrower than
  the design"), confirmed by the user on 2026-12-09 (U1). **Superseded by RR2-1: 1120px.**
- `ProjectCard` `IMAGE_SIZES` mobile term changes with the page padding:
  `calc((100vw - 82px) * 0.86)` (82 = 2×16 section + 2×24 card padding + 2×1 border; the mobile
  card padding stays 24px in the design). The desktop terms are unchanged (width unchanged).
  The comment above the constant is updated.

### D8 — Reusable `PeekCollapse` component for both lists (AC-2)

Both lists need the same thing: a wrapper that clips and fades the hidden entries, an accessible
toggle button, state, and the same a11y and scroll handling. A component (not only a composable)
is chosen because the reusable part is **markup + CSS + ARIA wiring**, and the state is a single
boolean. New file `app/src/components/PeekCollapse.vue`:

```html
<div :class="['peek-collapse', `peek-collapse--${variant}`,
              { 'peek-collapse--expanded': expanded, 'peek-collapse--settled': settled }]"
     :style="contentHeight > 0 ? { '--peek-content-height': `${contentHeight}px` } : undefined">
  <div :id="regionId" ref="region" class="peek-collapse__region" :inert="!expanded"
       @transitionend.self="onTransitionEnd">
    <div ref="content" class="peek-collapse__content"><slot /></div>
  </div>
  <div class="peek-collapse__toggle-row">
    <button type="button" class="peek-collapse__toggle"
            :aria-expanded="expanded" :aria-controls="regionId" @click="toggle">
      <span class="peek-collapse__icon" aria-hidden="true">
        <IconExpandLess v-if="expanded" /><IconExpandMore v-else />
      </span>
      {{ expanded ? collapseLabel : expandLabel }}
    </button>
  </div>
</div>
```

- Starts **collapsed** on every mount; each instance has its own state (the two lists toggle
  independently, as in the design). The state is not persisted and not reflected in the URL.
- The parent renders the first two entries itself and passes only the hidden entries in the
  default slot (D9). The component does not know about projects or timeline entries.
- Labels are passed already translated (the parent owns its i18n keys, D11).
- CSS (scoped), values from the design, made configurable by custom properties that the parent
  sets on the component root (the root element carries the parent's scope id, so the parent's
  scoped CSS can target it):

| Custom property | Default | Projects | Timeline |
|---|---|---|---|
| `--peek-collapsed-height` | `150px` | 150px, mobile **120px** | **130px**, mobile **110px** |
| `--peek-toggle-offset` | `-42px` | -42px | **-10px** |
| `--peek-toggle-offset-expanded` | `0px` | **`var(--spacing-xl)` (32px), R2** (design: 0px) | **-10px** |

  - `.peek-collapse__region`: `max-height: var(--peek-collapsed-height); overflow: hidden;
    -webkit-mask-image / mask-image: linear-gradient(#000 35%, transparent); transition:
    max-height 0.45s ease; scroll-margin-top: var(--nav-height)`.
  - `.peek-collapse__content`: `display: flow-root` (contains child margins, so its measured
    height is the full content height).
  - `.peek-collapse--expanded .peek-collapse__region`: `max-height: var(--peek-content-height,
    none); mask-image: none` (+ `-webkit-`); `overflow` stays `hidden` while the height animates.
  - `.peek-collapse--expanded.peek-collapse--settled .peek-collapse__region`: `overflow: visible`
    (card shadows and hover shadows are no longer clipped once fully open).
  - `.peek-collapse__toggle-row`: `position: relative; z-index: 1; display: flex;
    justify-content: center; margin-top: var(--peek-toggle-offset); transition: margin-top 0.45s
    ease`; expanded: `margin-top: var(--peek-toggle-offset-expanded)`.
  - `.peek-collapse__toggle`: `display: inline-flex; align-items: center; justify-content:
    center; gap: var(--spacing-sm); height: 48px; padding: 0 24px; border-radius:
    var(--radius-full); font: 600 16px/22px var(--font-family-base); cursor: pointer`; icon 20px.
  - Variant `inverse` (projects, on the dark gradient): `border: 1px solid rgba(255,255,255,.8);
    background: rgba(255,255,255,.14); backdrop-filter: blur(12px)` (+ `-webkit-`), `color:
    var(--color-on-footer)`; hover `background: rgba(255,255,255,.26)`; `:focus-visible`
    `outline-color: var(--color-on-footer)` (the global primary ring is invisible on the dark
    gradient).
  - Variant `tonal` (timeline, on the light surface): `border: 1px solid var(--color-primary);
    background: var(--color-primary-container); color: var(--color-on-primary-container)`; no
    backdrop filter; hover `background: var(--color-surface-container)`.
- **Measured open height (U3), replacing the design's fixed 1400px.** The expanded hidden CV
  (6 entries) can exceed 1400px, so the region animates to its real content height:
  - `contentHeight = ref(0)`. The inner `.peek-collapse__content` has its natural height in both
    states (only the outer region is clipped), so it can always be measured.
  - On mount, if `typeof ResizeObserver !== 'undefined'`, one `ResizeObserver` observes the
    content element and sets `contentHeight = Math.ceil(entry.contentRect.height)` on every
    callback (initial callback after observe, viewport resize, font load, image load, language
    switch). It is disconnected on unmount. This keeps `--peek-content-height` correct while
    expanded, so later changes never clip or leave a gap.
  - `toggle()` on **expand** first measures synchronously
    (`contentHeight = Math.ceil(content.getBoundingClientRect().height)`), then sets
    `expanded = true` and `settled = false`. `max-height` transitions from
    `--peek-collapsed-height` to the measured px value (`0.45s ease`, design timing).
  - `toggle()` on **collapse** sets `settled = false` and `expanded = false`; `max-height`
    transitions from the px value back to the collapsed height (a px → px transition, so no
    reflow trick is needed; that is why the measured value is used instead of switching to
    `none` after the transition).
  - `onTransitionEnd(event)`: when `event.propertyName === 'max-height'` and `expanded` is true,
    `settled = true` (→ `overflow: visible`).
  - Fallback: without `ResizeObserver` or with a 0 measurement (jsdom, no layout) the custom
    property is not set, and the expanded `max-height` falls back to `none` (no animation, but
    nothing is clipped).
  - Reduced motion: the global `base.css` rule shortens the transition to 0.01ms, so the region
    jumps open/closed and `transitionend` still fires (non-zero duration), setting `settled`.
    No extra code path.
  - Resize lag: while expanded, a size change updates the target and `max-height` follows with
    the 0.45s transition; content may be briefly clipped during that time (overflow is still
    visible once settled, so in practice nothing is cut). Accepted.
- Icons: new `app/src/components/icons/IconExpandMore.vue` (`expand_more`, path
  `M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z`) and `IconExpandLess.vue` (`expand_less`, path
  `M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z`) — Material Icons (Apache-2.0), following the
  existing icon contract (one flat `currentColor` path, `viewBox="0 0 24 24"`,
  `aria-hidden="true"`). No icon font.

### D9 — Split rule: first two visible, rest hidden, no button for short lists

New pure helper `app/src/utils/peekSplit.ts`:

```ts
export const PEEK_VISIBLE_COUNT = 2
export function splitForPeek<T>(items: readonly T[], visibleCount = PEEK_VISIBLE_COUNT): { visible: T[]; hidden: T[] }
```

- `visible = items.slice(0, visibleCount)`, `hidden = items.slice(visibleCount)`.
- `hidden.length === 0` (lists with ≤ 2 entries): the parent renders **no** `PeekCollapse` (no
  wrapper, no fade, no button) — a button that reveals nothing would be misleading.
- Exactly 3 entries: one entry in the wrapper, peeking — exactly the design's case. The button is shown even though it reveals only one entry: the AC asks for the partial
  3rd entry, and a partially visible entry without a way to read it would be worse.
- 4+ entries (today's projects: 4; today's timeline after U2: 8): the 3rd peeks, the following
  ones are fully clipped until expanded.

**`ProjectsSection.vue`**: `const { visible, hidden } = splitForPeek(projects)`. The list
(`.projects-section__list`, flex column, gap 32px) renders the `visible` cards, then — if
`hidden.length` — `<PeekCollapse class="projects-section__more" region-id="projects-more"
variant="inverse" :expand-label="t('projects.showAll')" :collapse-label="t('projects.showLess')">`
with a `<div class="projects-section__hidden-list">` (flex column, gap 32px) of the hidden cards.
`.projects-section__more` sets the custom properties (mobile `--peek-collapsed-height: 120px`).

### D9a — Timeline data: the full CV (U2, supersedes MS-20 AC-6 / D14)

The 3-entry limit lives only in `app/src/data/timeline.ts`
(`LATEST_TIMELINE_ENTRY_COUNT = 3`, `latestTimelineEntries = timelineEntries.slice(0, 3)`) and
is consumed only by `AboutSection.vue` (plus `timeline.spec.ts` and `AboutSection.spec.ts`).

- `AboutSection.vue` imports and renders **`timelineEntries`** (all 8, newest first: Mercedes-Benz,
  Daimler TSS Senior, Daimler TSS Consultant, Uni Ulm, Daimler Werkstudent, HS Ulm, TO Ulm,
  ASYS — array order is the display order, unchanged).
- `LATEST_TIMELINE_ENTRY_COUNT` and `latestTimelineEntries` are **removed** from
  `timeline.ts` (no other consumer; keeping a dead selector would suggest the limit still
  applies). The doc comment of `timelineEntries` stays.
- i18n: all 8 entries already have de/en `date`/`company`/`role` messages (`about.timeline.entries.*`,
  kept by MS-20 D14), so no new CV messages are needed. The developer checks that each of the
  five older entries renders a non-empty text in both locales.
- No SEO/JSON-LD change: the structured data does not list the CV.

**`AboutSection.vue`**:

- `timelineWithSides` maps `timelineEntries` with the global index (side alternation stays
  global: left/right/left …), then `splitForPeek(timelineWithSides)` → 2 visible, 6 hidden.
- ~~Fly-in delay: `--delay: ${Math.min(index, 2) * 0.15}s` instead of `index * 0.15s`. The
  stagger only matters for the first three entries that enter the viewport together; entries
  4–8 only become visible after expanding and would otherwise wait up to 1.05s.~~
  **Superseded by RR4-1** (user review round 4): no fly-in animation, no `--delay`.
- First list: `<ol class="timeline__list" :aria-label="t('about.timeline.title')">` with the
  visible entries.
- If `hidden.length`: `<PeekCollapse class="timeline__more" region-id="timeline-more"
  variant="tonal" :expand-label="t('about.timeline.showMore')"
  :collapse-label="t('about.timeline.showLess')">` containing a second
  `<ol class="timeline__list" :start="visible.length + 1" :aria-label="t('about.timeline.title')">`
  with the hidden entries, followed by the `aria-hidden` dashed fade connector
  (`.timeline__fade`, as in the design it lives inside the peek wrapper).
- Otherwise the fade connector follows the first list (today's behaviour).
- Two `<ol>` elements are needed because the wrapper cannot be a child of `<ol>`. `start`
  continues the numbering; both lists carry the same label. While collapsed, the second list is
  inert (D10) and not announced.
- ~~`setEntryRef` / `useTimelineAnimation` use the **global** index, so all entries (visible and
  hidden) are observed; the hidden 3rd entry flies in when its peeking part enters the viewport
  (intersection respects the region's clipping; threshold 0.2 is reached by the peek). Entries
  4–8 are fully clipped while collapsed, so they do not intersect; after expanding they fly in
  as they enter the viewport.~~ **Superseded by RR4-1**: `setEntryRef` and
  `useTimelineAnimation` are removed; all entries render statically.
- Timeline axis continuity: each `<li>` draws its own full-height axis line (R6), and the two
  lists touch without margin, so the line stays continuous across the wrapper.

**`TimelineEntry.vue`**: the `:first-child` rules (dot `margin-top: 60px`, cell `padding-top:
32px`) would also match the first entry of the second list. They are replaced by a new optional
prop `first?: boolean` (default `false`) → class `timeline-entry--first`;
`AboutSection` passes `:first="index === 0"` (global index). Font tokens in `TimelineEntry`
stay as variable references (D6).

### D10 — Accessibility of the collapsed part

- Toggle button: native `<button type="button">`, `aria-expanded` (`true`/`false`),
  `aria-controls` = the region id; the accessible name is the visible label (it changes between
  "Alle Projekte anzeigen"/"Mehr anzeigen" and "Weniger anzeigen", as designed).
- Collapsed region: `inert` (Vue 3.5 renders `:inert="!expanded"` as a boolean attribute and
  removes it when `false`). Everything inside — the peeking card's links, carousel images
  (`tabindex="0"`), and texts — is not focusable, not clickable and not exposed to assistive
  technology. The visible peek is a visual teaser only; screen-reader users get the collapsed
  state from the button. No extra `aria-hidden` (inert already covers it).
- Expanded: `inert` removed, everything reachable. Focus stays on the toggle button (standard
  disclosure behaviour). DOM order = visual order (revealed content above the button), so the
  revealed entries are reached by reading/Shift+Tab backwards from the button, matching what is
  seen. No programmatic focus move.
- Collapse while scrolled down: when the user collapses a long expanded list from below, the
  region shrinks above the button and the button could end up above the viewport. On collapse,
  if `region.getBoundingClientRect().top < 0`, `PeekCollapse` calls
  `region.scrollIntoView({ block: 'start', behavior: 'auto' })` (the region top does not move
  while it shrinks, so the target is stable). `scroll-margin-top: var(--nav-height)` keeps it
  clear of the floating header; `'auto'` follows the CSS `scroll-behavior` (smooth, or instant
  under reduced motion — same rule as MS-20 D2/D11). On expand there is no scrolling.
- Reduced motion: the `max-height` and `margin-top` transitions are neutralised by the existing
  global `prefers-reduced-motion` rule in `base.css` (`transition-duration: 0.01ms !important`).
  No extra rule needed; the toggle then jumps open/closed.

### D11 — i18n

New keys in `i18n/types.ts`, `de.ts`, `en.ts`:

| Key | de | en |
|---|---|---|
| `projects.showAll` | Alle Projekte anzeigen | Show all projects |
| `projects.showLess` | Weniger anzeigen | Show less |
| `about.timeline.showMore` | Mehr anzeigen | Show more |
| `about.timeline.showLess` | Weniger anzeigen | Show less |

The collapse label is duplicated per section instead of adding a shared namespace: each section
stays self-contained, which matches the existing message structure.

### D12 — Smaller details from the design diff

- Contact chips (`AboutSection`), form labels (`ContactForm`), footer links/copyright
  (`AppFooter`): sizes follow automatically from D6 (16, 16/22, 16/22, 15/22).
- Profile card, timeline card, project card layout values (paddings, gaps, radii, chip heights)
  are unchanged in the design and stay.
- The design's header/footer wrapper `max-width: 1440px` is not adopted: header, content and
  footer stay aligned to the 1180px content box (R1/R4, D7) *(superseded by RR2-1: 1120px)*.
- Not adopted (unchanged from MS-20): the design's X chip, the dark theme, the design's
  `aria-label` "… – zum Anfang" on the brand link.

## User Review Round 1 (2026-12-09)

Open points from the user's review (Jira comment). Both deliberately deviate from the design copy
in `docs/design/MS-24/` (its files stay unchanged); they are user decisions.

> **Round 2 note:** the refreshed design (version `1796800619-c5c0`) now contains R1 itself
> (header bar `border-radius: 16px`, nav links `12px`), so R1 is no longer a deviation. R2
> (32px expanded toggle offset) is still a deviation: the refreshed design keeps
> `.peek.open + .xwrap { margin-top: 0 }`. R2 stays.

### R1 — Header: rounded rectangle instead of a full pill (desktop)

User: "Die Pille ist im Desktop zu rund im Design ist sie wie bei Mobile nur abgerundet das gilt
auch für die Button im Header."

- `.nav-pill` (desktop): `border-radius: var(--radius-lg)` (16px) instead of
  `var(--radius-full)` — the same radius as the mobile panel (D3), so desktop and mobile share one
  shape. Height (56px), padding, background, blur and border are unchanged. The class name
  `.nav-pill` stays (renaming adds churn for no behaviour change).
- `.nav-link` (desktop): `border-radius: var(--radius-md)` (12px) instead of
  `var(--radius-full)` — the same radius as the mobile menu links (D3). The hover background
  (`primary-container`) and the active background (`.is-active`) are the link's own background,
  so they follow this radius automatically; the global focus outline follows it too. No
  separate rule is needed. With the link 44px high inside the 56px bar (6px inset) the 12px link
  radius sits visually concentric with the 16px container radius.
- Mobile is already as requested (panel 16px, menu links 12px) and does not change.
- Not affected: the brand link (no background; its gradient tile already uses
  `var(--radius-md)`), and the mobile menu button (`.menu-button`, mobile only, transparent
  icon button without a hover background — its `var(--radius-full)` is not visible as a shape
  and the user's point is about the desktop bar). The peek toggle buttons are not in the header
  and stay pill-shaped as designed.

### R2 — "Weniger anzeigen" sits on the last project card

User: "Der Abstand von Weniger Projekte anzeigen passt nicht er überlappt den Inhalt leicht".

Cause (analysis of `PeekCollapse.vue` / `ProjectsSection.vue`):

- The implementation matches the concept: there is no `.peek.open + .xwrap` sibling selector
  issue (the component uses `.peek-collapse--expanded .peek-collapse__toggle-row`, which
  matches), and the expanded offset is reset to `--peek-toggle-offset-expanded: 0px`; the
  `margin-top` transition (-42px → 0, 0.45s) ends at the same time as the `max-height`
  transition, so the end state is not stuck in the collapsed offset.
- The problem is the **target value itself**: with offset 0 the toggle row starts exactly at
  the region's bottom edge, i.e. directly at the bottom border of the last glass card (the
  region's height is the measured content height, which ends with that card). There is no gap
  at all, and the glass card's `--shadow-glass` (`0 8px 24px …`) extends below its border under
  the translucent, blurred button (`rgba(255,255,255,.14)` + `backdrop-filter`). Visually the
  button sits on the card and reads as overlapping. The design has the same 0px, but its
  placeholder content did not show it.
- Timeline (`tonal`, offset -10px in both states): not affected. The last element in the
  timeline region is the `aria-hidden` dashed fade connector (120px desktop / 96px mobile, masked
  to transparent at the bottom), preceded by the last entry's 32px (mobile 24px) cell padding.
  The -10px overlap only covers the already transparent end of the connector, so the button is
  ≥ 130px (mobile ≥ 110px) below the last timeline card. No change.

Fix:

- `ProjectsSection.vue` `.projects-section__more`: `--peek-toggle-offset-expanded:
  var(--spacing-xl)` (32px) instead of `0px`. In the expanded state the button is 32px below the
  last card — the same rhythm as the 32px `gap` between the cards — and clear of the card
  shadow. Collapsed stays `-42px` (the button intentionally overlaps the faded peek). The
  `margin-top` transition now runs -42px → 32px on expand and back on collapse, in sync with
  `max-height` (0.45s); reduced motion is still covered by the global rule.
- `PeekCollapse.vue`: unchanged (the default `0px` remains a neutral default; the spacing is
  owned by the parent, like the other custom properties).
- Expected spacing in the expanded, settled state: projects — 32px between the last card's
  bottom border and the button's top border (desktop and mobile); timeline — unchanged, button
  overlaps the transparent end of the fade connector by 10px.

### Tests for round 1

- `AppNavigation.spec.ts`: the desktop source assertion for `.nav-pill` (today
  `border-radius: var(--radius-full)`, ~line 1295) becomes `var(--radius-lg)`; add an assertion
  that the desktop `.nav-link` rule uses `border-radius: var(--radius-md)` and no longer
  `--radius-full`. The mobile panel/menu link assertions stay.
- `ProjectsSection.spec.ts`: next to the existing `--peek-toggle-offset: -42px` check (~line
  224), assert `--peek-toggle-offset-expanded: var(--spacing-xl);` on `.projects-section__more`.
- `AboutSection.spec.ts`: if not present, assert `.timeline__more` keeps
  `--peek-toggle-offset-expanded: -10px;` (guards that R2 did not change the timeline).
- `PeekCollapse.spec.ts`: unchanged (default `0px` stays).
- Manual browser check: desktop header shape (bar and link hover/active at 16/12px), expanded
  projects list at 1440px and 390px — 32px gap between the last card and "Weniger anzeigen", no
  overlap with the card or its shadow; timeline expanded button position unchanged.

## User Review Round 2 (2026-12-09)

User: "Ich hab noch etwas die Abstände verbessern lassen. Gleich nochmal deine Änderungen mit dem
neuen Konzept ab. Insbesondere Eingabefelder sind vom Padding her reduziert, Kartenabstände sind
reduziert und die Vorschaubilder auf Desktop sind etwas kleiner geworden."

The design copy was refreshed to artifact version `1796800619-c5c0`; see the section "Refresh after
user review round 2" in [docs/design/MS-24/README.md](../design/MS-24/README.md) and the line
diffs `screens/Main.round2.diff` / `screens/Mobile.round2.diff`. The new `screens/*.dc.html` are
the source of truth. Fonts, colours, hero, section padding and the peek behaviour are unchanged.
The values below **supersede** the corresponding values in D6–D8 and U1.

### RR2-1 — Content width 1120px (supersedes U1)

- `variables.css`: `--container-max-width: 1180px → 1120px`. U1 (keep 1180px) was decided before
  the user updated the design; the user's own newer design narrows the content to 1120px, so the
  design wins.
- Header and footer: the design's inner wrappers are `max-width: 1184px` with `padding: … 32px`,
  i.e. a 1120px content box. The app's existing R4 formula
  `max-width: calc(var(--container-max-width) + 2 * var(--page-padding-inline))` with
  `padding-inline: var(--page-padding-inline)` (32px desktop) gives exactly 1120 + 64 = 1184px.
  So `.nav-container` (AppNavigation) and `.footer-container` (AppFooter) need **no change**; the
  header bar and the footer content stay aligned with the section content.
- Mobile is unaffected (the width is a cap).

### RR2-2 — Card paddings

| Card | Desktop | Mobile | Implementation |
|---|---|---|---|
| Project card (`ProjectCard`) | 36 → **24px** | 24 → **20px** | `padding: var(--spacing-lg)` / mobile `var(--spacing-card-compact)` |
| Profile card (`AboutSection` `.profile-card`) | 36 → **28px** | 24 → **20px** | `var(--spacing-card)` / mobile `var(--spacing-card-compact)` |
| Timeline card (`TimelineEntry` `.timeline-entry__card`) | 24 → **20px** | 24 → **20px** | `var(--spacing-card-compact)` (both) |
| Contact form card (`ContactForm` `.contact-form`) | 36 → **28px** | 24 → **20px** | `var(--spacing-card)` / mobile `var(--spacing-card-compact)` |

- `variables.css`: `--spacing-card: 36px → 28px`; new `--spacing-card-compact: 20px`. The
  variable names say the role ("card padding", "compact card padding"), so the next spacing change
  is again one edit. `--spacing-card` is used only by the three cards above (project card switches
  to `--spacing-lg`), so no other element changes.
- Gaps inside the cards (profile 48px, form 24px, mobile project card 24px) are unchanged.

### RR2-3 — Contact form fields

| | Old | New (desktop + mobile) |
|---|---|---|
| `.form-field` | height 56px, padding `0 16px`, `400 18px/28px` | height **48px**, padding **`0 12px`**, **`400 16px/24px`** |
| `.form-field--textarea` | height 176px, padding `14px 16px` | height **144px**, padding **`10px 12px`** |

- `--font-field` keeps its name and becomes `400 16px/24px var(--font-family-base)` (D6's reason
  for a separate variable still holds: the value differs from `--font-body-sm` 16/26).
- The submit button (`.submit-btn`, 56px, `--font-button` 600 18/24) and the labels are unchanged
  in the design and stay.

### RR2-4 — Desktop project card layout (`ProjectCard.vue`)

Markup: description, chips and links move into one new wrapper (the carousel/placeholder and the
lightbox stay where they are):

```html
<article class="project-card">
  <h3 class="project-card__title">…</h3>
  <div class="project-carousel">…</div> | <div class="project-image-placeholder">…</div>
  <VueEasyLightbox … />
  <div class="project-card__body">
    <p class="project-card__description">…</p>
    <div class="technologies">…</div>
    <div v-if="…" class="project-links">…</div>
  </div>
</article>
```

Desktop CSS:

- `.project-card`: `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows:
  auto auto; column-gap: 40px; row-gap: 20px; padding: var(--spacing-lg)` (24px); rest unchanged.
- `.project-card__title`: `font: var(--font-headline-sm)` — new variable
  `--font-headline-sm: 700 22px/30px var(--font-family-base)` (desktop title 22/30). On mobile the
  title keeps `var(--font-headline-md)` (24/32, unchanged in `Mobile.dc.html`).
  `--font-headline-md` itself stays 24/32 (also used by the legal pages).
- `.project-carousel`, `.project-image-placeholder`: `grid-column: 1; grid-row: 2` (no longer
  `span 3`).
- `.project-card__body`: `grid-column: 2; grid-row: 2; align-self: start; min-width: 0; display:
  flex; flex-direction: column; gap: var(--spacing-md)` (16px). The `grid-column`/`grid-row`
  declarations are removed from `.project-card__description`, `.technologies`, `.project-links`.
- `.project-card__description`: `max-width: 60ch` added.
- `.project-image` and `.project-image-placeholder`: `aspect-ratio: 40 / 27` (was 16/10); widths
  unchanged (84% per carousel slide, 100% placeholder).
- `.project-link`: `height: 44px` (was 48px).

Mobile CSS (`max-width: 768px`; `Mobile.dc.html` only changes the padding):

- `.project-card`: `padding: var(--spacing-card-compact)` (20px), flex column, gap 24px as before.
- `.project-card__body`: `gap: var(--spacing-lg)` (24px), so description, chips and links keep the
  24px mobile rhythm they had as direct children of the card.
- `.project-image`, `.project-image-placeholder`: `aspect-ratio: 16 / 10` (mobile keeps 16/10).
- `.project-link`: `height: 48px` (mobile keeps 48px), full width as before.
- `.project-card__title`: `font: var(--font-headline-md)`.

Responsive image `sizes` (`IMAGE_SIZES`, keep the comment in sync):

```
(max-width: 768px) calc((100vw - 74px) * 0.86), (max-width: 1184px) calc((100vw - 154px) * 0.42), 433px
```

- Mobile: 74 = 2×16 section padding + 2×20 card padding + 2×1 border; slide 86%.
- Desktop up to 1184px (= 1120 + 2×32): column = (100vw − 64 − 48 − 2 − 40) / 2 =
  (100vw − 154px) / 2; slide 84% → × 0.42.
- Above 1184px: (1120 − 48 − 2 − 40) / 2 × 0.84 = 432.6 → **433px**.
- The `srcset` widths (320…1920) are unchanged; the browser still picks a suitable variant.

Image assets and cropping: the files are not changed or re-cropped. `object-fit: cover` (default
`object-position: center`) stays. The desktop box gets taller (40:27 ≈ 1.48:1 instead of 1.6:1),
so wide images lose more width on desktop:

| Images | File ratio | Crop per side at 16:10 (old) | at 40:27 (new) |
|---|---|---|---|
| `ahg_kompass_*`, `mystandby_{1,2,3}_phone`, `mystandby_landing_phone` | 960×523 ≈ 1.84:1 | ~6.5% | **~9.6%** |
| `mystandby_{bedroom,desk,kitchen}` | 960×536 ≈ 1.79:1 | ~5.4% | **~8.6%** |
| `mystandby_landing_macbook`, `page_{macbook,phone}` | 960×640 = 1.5:1 | ~3.1% top/bottom | ~0.6% per side (almost exact fit) |

Accepted as designed (the design uses `object-fit: cover` with 40:27 too). The lightbox keeps
showing the uncropped 1920px original. Manual check: the devices at the outer edges of the AHG
Kompass and myStandby phone pictures must still be recognisable; if one is cut badly, that is
reported back to the user rather than solved with per-image `object-position` (not in the design).

### RR2-5 — Unchanged by round 2

- R1 radii are now part of the design (see the note in User Review Round 1).
- R2 (32px expanded toggle offset in Projects) stays: the refreshed design still uses `0`.
- Peek heights (150/120, 130/110px), toggle button (48px, pill), fonts (D6), section padding,
  hero, header heights, timeline layout values other than the card padding.

### Tests for round 2

- `baseStyles.spec.ts`: `--container-max-width: 1120px` (was 1180px); `--spacing-card: 28px`;
  new `--spacing-card-compact: 20px`; `--font-field: 400 16px/24px …` (was 18/28; the test name
  "at the MS-20 field size" changes); new `--font-headline-sm: 700 22px/30px …`;
  `--font-headline-md` stays 24/32.
- `ProjectCard.spec.ts`: `IMAGE_SIZES` constant (~line 239) becomes the new string above;
  description, chips and links are inside `.project-card__body` (in that order); source-level
  checks for the desktop grid (`1fr`/`1fr`, column-gap 40px, row-gap 20px, padding
  `--spacing-lg`), carousel/placeholder `grid-row: 2`, `aspect-ratio: 40 / 27` desktop and
  `16 / 10` mobile, link height 44px desktop / 48px mobile, title `--font-headline-sm` desktop /
  `--font-headline-md` mobile, mobile card padding `--spacing-card-compact`, description
  `max-width: 60ch`.
- `ContactSection.spec.ts` (form source checks): field height 48px and padding `0 12px`, textarea
  144px and `10px 12px`, card padding `--spacing-card` / mobile `--spacing-card-compact`; the
  `--font-field` reference stays.
- `AboutSection.spec.ts`: profile card padding `--spacing-card` / mobile `--spacing-card-compact`.
- `TimelineEntry.spec.ts`: card padding `--spacing-card-compact`.
- `AppFooter.spec.ts`: only the doc comment ("1180px content width" → 1120px); the formula
  assertions stay.
- `AppNavigation.spec.ts`: no change (formula unchanged; R1 radii already asserted).
- Manual browser checks: 1440px, 1184px, 1024px and 390px — header bar, content and footer edges
  aligned at 1120px; desktop project cards with the 1:1 grid, 40:27 images and no clipped devices;
  contact form fields; card paddings.

## User Review Round 3 (2026-12-09)

User: "reduziere noch den radius von den karten das er 1:1 mit der Pille identisch ist. Ich hab
das gerade im Konzept auch noch geändert".

Design copy refreshed to `1796801299-d210` (section "Refresh after user review round 3" in
[docs/design/MS-24/README.md](../design/MS-24/README.md), diff `screens/Main.round3.diff`): on
**desktop** the project cards, the profile card and the contact form card go from 28px to
**16px**, identical to the header bar. Mobile is unchanged (all cards already 16px); timeline
cards were already 16px.

### RR3-1 — Cards use `--radius-lg`, the same token as `.nav-pill`

Current state: the 28px card radius is `--radius-xl`, used in exactly two rules — the shared
`.card` class in `base.css` and `.project-card` in `ProjectCard.vue`. Both already switch to
`var(--radius-lg)` (16px) on mobile. `.nav-pill` (desktop, R1) and the mobile panel use
`var(--radius-lg)`.

Changes:

- `base.css` `.card`: `border-radius: var(--radius-lg)` (was `var(--radius-xl)`); the mobile
  override `border-radius: var(--radius-lg)` in the `max-width: 768px` block is removed (now
  redundant).
- `ProjectCard.vue` `.project-card`: `border-radius: var(--radius-lg)`; the redundant mobile
  `border-radius: var(--radius-lg)` is removed.
- `variables.css`: `--radius-xl: 28px` is removed — it has no other use in `app/src` (checked:
  only the two rules above), and MS-20 D8 removes tokens that become unused. The developer
  greps `app/src` for `--radius-xl` once more before deleting it.
- Cards and header bar now share one token: a future radius change of `--radius-lg` changes the
  bar, the mobile panel, all cards and the timeline cards together (that is the user's intent
  "1:1 identisch"). `--radius-lg` is also used by the timeline cards (`TimelineEntry`), already
  16px — no visual change there.

Side effect (intended): the imprint and privacy pages use the same `.card` class
(`.legal-card`), so their cards also become 16px on desktop. They are not part of the design,
and keeping one card shape across the site matches the request; no override is added.

Not affected: project images and placeholders (`--radius-md`), form fields (`--radius-sm`),
chips, peek toggle buttons and project link buttons (`--radius-full`), brand tile and nav links
(`--radius-md`).

### Tests for round 3

- `baseStyles.spec.ts`: assert `.card` uses `border-radius: var(--radius-lg)` and that the
  mobile block no longer sets a card radius; assert `--radius-xl` is not defined anymore; the
  existing `--radius-lg: 16px` / `--radius-md: 12px` checks stay (rename the describe from
  "used by the header" to "header and cards").
- `ProjectCard.spec.ts`: source check that `.project-card` uses `border-radius:
  var(--radius-lg)` and has no mobile radius override.
- Optional guard (tester decides): a source scan that no file under `app/src` references
  `--radius-xl`.
- Manual browser check at 1440px: project, profile and contact cards have the same corner radius
  as the header bar; imprint/privacy cards 16px.

## User Review Round 4 (2026-12-09)

User: "Lass uns noch die Animation der einzelnen Meilensteine (CV) entfernen weil die Effekte sich
beißen."

The per-entry fly-in of the CV timeline (cards and dots fading/sliding in on scroll, staggered by
`--delay`; MS-20 R3, MS-24 D9a) clashes with the PeekCollapse expand/collapse animation. It is
removed; the timeline renders statically. PeekCollapse (height and toggle-offset transitions,
mask, measured height) is unchanged. The design has no such animation, so this also aligns the
app with the design.

### RR4-1 — Remove the timeline entry animation

Usage check: `useTimelineAnimation` is used only by `AboutSection.vue`; `isVisible`,
`timeline-entry--visible` and `--delay` exist only in `AboutSection.vue` and `TimelineEntry.vue`
(plus their specs and `useTimelineAnimation.spec.ts`).

- **Delete** `app/src/composables/useTimelineAnimation.ts` and
  `app/src/__tests__/useTimelineAnimation.spec.ts`.
- `AboutSection.vue`: remove the `useTimelineAnimation` import and call (`entryRefs`,
  `visibilityMap`), `setEntryRef`, `entryDelay`, and the `:ref`, `:is-visible` and
  `:style="{ '--delay': … }"` bindings on both `TimelineEntry` lists; drop the then unused
  `ComponentPublicInstance` type import. The global index stays (it still drives `side` and
  `first`). `splitForPeek`, the two `<ol>`s, `PeekCollapse` and the fade connector are unchanged.
- `TimelineEntry.vue`:
  - remove the `isVisible` prop and the `timeline-entry--visible` class binding;
  - remove the initial-hidden rule (`.timeline-entry__dot, .timeline-entry__card { opacity: 0;
    transform: translateY(30px); transition: opacity/transform 0.6s ease-out var(--delay, 0s) }`),
    the `.timeline-entry--visible …` rule and the `prefers-reduced-motion` block that only reset
    them. Dot and card are simply always visible (no opacity/transform/transition declarations).
  - keep `data-entry-id` (stable hook used by the specs; costs nothing), the `first` prop, the
    axis line, the dot and all layout/spacing rules (incl. RR2-2 card padding).
- Not affected (checked): the hero `hero-rise` entry animation (`HomeSection`), the MS-17
  `AnimatedLogo` drawing, the MS-18 brand typewriter and cursor blink, the PeekCollapse
  transitions, card hover shadows, `useActiveSection` / `useSectionUrlSync` (their own
  `IntersectionObserver`/scroll logic is independent). The global reduced-motion rule in
  `base.css` stays.

### Tests for round 4

- Delete `useTimelineAnimation.spec.ts`.
- `AboutSection.spec.ts`: remove the stagger test (`--delay` min(index, 2) × 0.15s, ~line 365)
  and the visibility tests (`.timeline-entry--visible`, ~lines 375–390 and 463) together with
  any `IntersectionObserver` stub that only served them; add that no entry has a `--delay`
  style or a `timeline-entry--visible` class, and that all 8 entries are rendered (unchanged).
  Update the header comment (R3 / D9a mention).
- `TimelineEntry.spec.ts`: remove the `isVisible` prop from the mount helper and the visible-class
  tests (~lines 76–83); replace the transition/visible-rule source checks (~lines 150–180) and
  the reduced-motion check with: the style has no `timeline-entry--visible` selector, no
  `var(--delay` and no `opacity: 0` / `translateY` on dot or card. Keep the side, `first`,
  axis and layout tests.
- Manual browser check: scrolling to "Über mich" shows all timeline cards and dots immediately;
  expanding/collapsing animates only the PeekCollapse height.

## Affected Components

| File | Change |
|---|---|
| `app/src/components/AppNavigation.vue` | Markup: `.nav-pill` and `.nav-bar` wrappers (D2); CSS for transparent header, bar, mobile rounded panel with in-panel menu (D2, D3); desktop bar radius `--radius-lg` and nav link radius `--radius-md` (R1). Script unchanged. |
| `app/src/components/sections/HomeSection.vue` | Hero under the bar: negative margin, min-height, padding, new gradient, logo 300/200px (D4, D5). |
| `app/src/components/sections/ProjectsSection.vue` | `splitForPeek`, `PeekCollapse` (inverse), custom properties (D9); expanded toggle offset `var(--spacing-xl)` (R2). |
| `app/src/components/sections/AboutSection.vue` | Renders all 8 `timelineEntries` (D9a); `splitForPeek`, second `<ol start>`, `PeekCollapse` (tonal), fade connector placement, `:first` prop, ~~capped `--delay` (D9)~~ (superseded by RR4-1). |
| `app/src/data/timeline.ts` | Remove `LATEST_TIMELINE_ENTRY_COUNT` and `latestTimelineEntries` (D9a). |
| `app/src/components/TimelineEntry.vue` | New `first` prop / `timeline-entry--first` class replaces `:first-child` rules (D9). |
| `app/src/components/PeekCollapse.vue` | **New** (D8, D10): toggle state, measured content height via `ResizeObserver`, `settled` flag on `transitionend`, collapse scroll. |
| `app/src/components/icons/IconExpandMore.vue`, `IconExpandLess.vue` | **New** (D8). |
| `app/src/utils/peekSplit.ts` | **New** pure helper (D9). |
| `app/src/components/ProjectCard.vue` | `IMAGE_SIZES` and its comment (D7, RR2-4); `.project-card__body` wrapper, 1fr/1fr grid, 40:27 desktop images, 44px links, 22/30 title, paddings (RR2-2, RR2-4); radius `--radius-lg` (RR3-1). |
| `app/src/components/ContactForm.vue` | `.form-field` → `var(--font-field)`, `.submit-btn` → `var(--font-button)` (D6); field 48px / `0 12px`, textarea 144px / `10px 12px`, card padding (RR2-2, RR2-3). |
| `app/src/components/TimelineEntry.vue` (round 2) | Card padding `var(--spacing-card-compact)` (RR2-2). |
| `app/src/components/TimelineEntry.vue`, `AboutSection.vue` (round 4) | Fly-in animation removed: `isVisible`, `--delay`, `setEntryRef`, visibility CSS (RR4-1). |
| `app/src/composables/useTimelineAnimation.ts` + spec | **Deleted** (RR4-1). |
| `app/src/views/ImpressumPage.vue`, `DataProtectionPage.vue` | `.legal-page { padding-block }` keeps their spacing (D4). |
| `app/src/assets/styles/variables.css` | Type-style values, new `--font-field` / `--font-button`, mobile `--page-padding-inline: 16px` (D6, D7); `--container-max-width: 1120px`, `--spacing-card: 28px`, new `--spacing-card-compact: 20px`, new `--font-headline-sm`, `--font-field` 16/24 (RR2). |
| `app/src/assets/styles/base.css` | `.section` padding 112/96px, `scroll-margin-top: 0` (D4, D7); `.card` radius `--radius-lg`, mobile override removed (RR3-1). |
| `app/src/i18n/types.ts`, `locales/de.ts`, `locales/en.ts` | Four new keys (D11). |
| Tests in `app/src/__tests__/` | See Testing Notes. |

Unchanged: router, `useSectionNavigation`, `useActiveSection`, `useSectionUrlSync`,
`useBrandTitle`, `projects.json`, the CV i18n messages, SEO/static pages, `AppFooter.vue` markup and
CSS (only the variable values it uses change).

## Data Flow

```
projects.json ──► ProjectsSection ──splitForPeek──► visible[0..1] ─► ProjectCard ×2
                                                └─► hidden[2..]  ─► PeekCollapse(inverse, slot)
                                                                     ├─ region (#projects-more, inert while collapsed)
                                                                     │    └─ ProjectCard ×n
                                                                     └─ button[aria-expanded, aria-controls]

timeline.ts (timelineEntries, 8) ──► AboutSection (global index → side, first; delay/ref superseded by RR4-1)
   ──splitForPeek──► <ol> TimelineEntry ×2
               └──► PeekCollapse(tonal) ─ region (#timeline-more) ─ <ol start=3> TimelineEntry ×6 + fade connector
                                       └─ button

ResizeObserver(content) ─► contentHeight ─► --peek-content-height (root style)

click toggle ─► (expand: measure content height first) ─► expanded = !expanded, settled = false
            ├─► classes/inert/aria-expanded/label update; max-height animates collapsed ⇄ measured px
            ├─► transitionend(max-height) while expanded ─► settled = true ─► overflow: visible
            └─ (on collapse, region top < 0) ─► region.scrollIntoView({ block: 'start', behavior: 'auto' })
```

Scrolling (unchanged pipeline): nav click → `goToSection` → router → `scrollBehavior` →
`scrollToSection` → `scrollIntoView` with `scroll-margin-top: 0`; the transparent header floats
over the section's top padding.

## Interfaces

```ts
// app/src/utils/peekSplit.ts
export const PEEK_VISIBLE_COUNT = 2
export function splitForPeek<T>(
  items: readonly T[],
  visibleCount: number = PEEK_VISIBLE_COUNT,
): { visible: T[]; hidden: T[] }

// app/src/components/PeekCollapse.vue
interface Props {
  /** id of the clipped region; target of aria-controls. Must be unique on the page. */
  regionId: string
  /** Already translated label while collapsed. */
  expandLabel: string
  /** Already translated label while expanded. */
  collapseLabel: string
  /** 'inverse' on the dark projects gradient, 'tonal' on light surfaces. */
  variant: 'inverse' | 'tonal'
}
// default slot: the hidden entries. No emits, nothing exposed.
// CSS custom properties set by the parent on the root: --peek-collapsed-height,
// --peek-toggle-offset, --peek-toggle-offset-expanded.
// Set by the component itself (inline on the root): --peek-content-height (measured px).
// Internal state: expanded: Ref<boolean>, settled: Ref<boolean>, contentHeight: Ref<number>.

// app/src/components/TimelineEntry.vue
interface Props {
  entry: TimelineEntry
  side: 'left' | 'right'
  isVisible: boolean
  first?: boolean // new, default false
}

// app/src/i18n/types.ts (additions)
projects: { …; showAll: string; showLess: string }
about: { …; timeline: { title: string; showMore: string; showLess: string; entries: … } }
```

Region ids: `projects-more`, `timeline-more`.

## Testing Notes

For the tester's test concept (details there):

- `peekSplit.spec.ts`: 0, 1, 2, 3, 4 items; custom `visibleCount`; input not mutated.
- `PeekCollapse.spec.ts`: starts collapsed; `aria-expanded` false/true; `aria-controls` equals the
  region id; region has `inert` only while collapsed; label/icon switch; variant class; on
  collapse `scrollIntoView` is called only when the region top is negative (stub
  `getBoundingClientRect` and `scrollIntoView`), never on expand. Height: with a stubbed
  `ResizeObserver` (jsdom has none) the callback's height appears as `--peek-content-height` on
  the root; on expand the synchronous measurement (stubbed `getBoundingClientRect` of the
  content) sets it; a 0 height or missing `ResizeObserver` leaves it unset (fallback `none`);
  the observer is disconnected on unmount; `settled` class only after a `transitionend` with
  `propertyName: 'max-height'` while expanded and removed again on collapse.
- `ProjectsSection.spec.ts`: 2 cards outside, 2 inside `#projects-more`; toggle labels de/en;
  total card count still equals `projectsData.length`.
- `AboutSection.spec.ts`: all 8 CV entries rendered in `timelineEntries` order (replaces the
  `latestTimelineEntries` import and the "3 entries" assertion); two `ol` lists (2 + 6 entries,
  second `start="3"`); fade connector inside the region; `timeline-entry--first` only on the
  first entry; ~~`--delay` 0 / 0.15 / 0.3s and 0.3s for entries 4–8~~ (superseded by RR4-1); labels de/en. Selectors such
  as `find('ol[aria-label]')` (now two matches) need adapting.
- `timeline.spec.ts`: the `latest timeline entries (MS-20, AC-6)` block is removed together with
  `LATEST_TIMELINE_ENTRY_COUNT` / `latestTimelineEntries`; add that every entry has non-empty
  de and en `date`/`company`/`role` messages (they are now all visible).
- `TimelineEntry.spec.ts`: the `:first-child` source assertion becomes `.timeline-entry--first`.
- `AppNavigation.spec.ts`: the MS-20 D10 source assertions (opaque panel, `top: 100%`, no
  blur, bottom border) are replaced by D3 (panel absolute `top: 8px`, radius, blur, menu inside
  the panel). Behavioural tests (menu, Escape, active state) stay.
- `baseStyles.spec.ts`: `scroll-margin-top: 0`, section padding, mobile page padding 16px, new
  type-style values, `--font-field` / `--font-button`; `--nav-height` 80/72 and
  `--container-max-width: 1180px` stay *(superseded by RR2-1: 1120px)*.
- `icons.spec.ts`: add `IconExpandMore`, `IconExpandLess`.
- `ProjectCard.spec.ts` asserts `IMAGE_SIZES` (line ~239): update the mobile term to
  `calc((100vw - 82px) * 0.86)`.
- Manual browser checks: pill/panel look over every section, hero behind the bar, section titles
  not covered after nav clicks (desktop + 390px), peek fade and button overlap, expand/collapse
  animation to the real height (no clipping, no gap, full 8-entry timeline on 390px), resizing
  the window while expanded, collapse-from-below scroll, reduced motion, keyboard (inert part not
  focusable, revealed part reachable), VoiceOver announcement of the button state.

## Open Questions

None. The three questions of the first draft were answered by the user on 2026-12-09
(U1–U3); the header font question was decided before (D1).
