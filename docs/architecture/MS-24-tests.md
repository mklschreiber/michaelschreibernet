---
type: Test Concept
title: Tests for Styling Improvements
description: Covers the PeekCollapse expand/collapse component and the splitForPeek helper, the 2-visible + peek split of projects and the full 8-entry CV timeline, the floating pill header, the hero under the bar, the one-step smaller type scale, section spacing, the new i18n labels and the new expand icons, plus user review round 1 (R1 rounded-rectangle header bar and links, R2 32px gap below the expanded projects) and user review round 2 (1120px content width, reduced card paddings and form fields, 1:1 desktop project card with 40:27 images) and user review round 3 (cards use the header bar's 16px radius) and user review round 4 (static CV timeline, fly-in removed).
tags: [MS-24, tests]
timestamp: 2026-12-09T09:00:00+01:00
---

## Scope

Tested with Vitest, Vue Test Utils and jsdom. All files are in `app/src/__tests__/`.
Concept: [MS-24-styling-improvements.md](MS-24-styling-improvements.md) (Testing Notes,
user decisions U1–U3, User Review Round 1 R1/R2, User Review Round 2 RR2-1 to RR2-5,
User Review Round 3 RR3-1, User Review Round 4 RR4-1; RR2-1 supersedes U1). Design: [../design/MS-24/README.md](../design/MS-24/README.md).

Levels:

- **Utility level** — `splitForPeek` / `PEEK_VISIBLE_COUNT` (pure function).
- **Component level** — `PeekCollapse` in isolation (props + slot marker) and integrated in
  `ProjectsSection` / `AboutSection` with the real de/en locales and real data. Behaviour is
  checked through the DOM: `aria-expanded`, `aria-controls`, `inert`, labels, icons, classes,
  the inline `--peek-content-height`.
- **Data level** — `timelineEntries` (full CV order, older entries kept, removed
  `latestTimelineEntries` / `LATEST_TIMELINE_ENTRY_COUNT` exports) and non-empty de/en
  `date` / `company` / `role` messages for all 8 entries (now all reachable on the page).
- **Source level** — jsdom applies no scoped CSS and Vitest does not process CSS, so layout
  and type values are asserted on the `?raw` SFC sources and on `variables.css` / `base.css`
  read from disk, as in the MS-20 specs.

Test doubles:

- `ResizeObserver` (missing in jsdom) is stubbed with a class that keeps its callback, records
  the observed targets and has a `disconnect` spy; one test stubs it as `undefined`.
- `getBoundingClientRect` of the content / region and `scrollIntoView` (missing in jsdom) are
  stubbed per element.
- jsdom does not implement the reflecting `HTMLElement.inert` property, so Vue would fall back
  to an `inert="false"` attribute. `PeekCollapse.spec.ts` defines the property as the HTML
  standard does (reflects the boolean content attribute) for its duration.
- The "≤ 2 entries" cases mock `@/data/projects.json` / `@/data/timeline` with `vi.doMock`
  and import the section freshly after `vi.resetModules()`.
- `IntersectionObserver`: no longer stubbed for the timeline. RR4-1 removed the fly-in
  (`useTimelineAnimation` and its spec are deleted); one AboutSection test stubs it with a spy
  only to assert that it is never constructed.

Not tested automatically: real animation, real layout and measured heights, the visual pill,
focus behaviour of `inert` in a browser, screen reader output (see Manual Browser Checks).

## Test Cases

| Class / Module | Test Case | Level | Status |
|--------|----------|-------|--------|
| peekSplit | `PEEK_VISIBLE_COUNT` is 2 | Unit | ✅ |
| peekSplit | 0 items → two empty lists | Unit | ✅ |
| peekSplit | 1 item → visible only, nothing hidden | Unit | ✅ |
| peekSplit | 2 items → both visible, nothing hidden | Unit | ✅ |
| peekSplit | 3 items → 3rd hidden | Unit | ✅ |
| peekSplit | 4 items → 3rd and 4th hidden, in order | Unit | ✅ |
| peekSplit | custom `visibleCount` | Unit | ✅ |
| peekSplit | input (frozen) not mutated; new arrays returned | Unit | ✅ |
| PeekCollapse | slot content rendered inside the region | Component | ✅ |
| PeekCollapse | starts collapsed, `aria-expanded="false"`, `type="button"` | Component | ✅ |
| PeekCollapse | `aria-controls` equals the region id (= `regionId` prop) | Component | ✅ |
| PeekCollapse | region `inert` while collapsed, not while expanded, again after collapse | Component | ✅ |
| PeekCollapse | expand / collapse label switch | Component | ✅ |
| PeekCollapse | IconExpandMore collapsed, IconExpandLess expanded; icon `aria-hidden` | Component | ✅ |
| PeekCollapse | `--expanded`, `--tonal`, `--inverse` modifier classes | Component | ✅ |
| PeekCollapse | second click collapses (`aria-expanded="false"`) | Component | ✅ |
| PeekCollapse | observes the content wrapper with `ResizeObserver` | Component | ✅ |
| PeekCollapse | observed height (rounded up) appears as `--peek-content-height` on the root | Component | ✅ |
| PeekCollapse | follows later size changes | Component | ✅ |
| PeekCollapse | 0 height leaves `--peek-content-height` unset | Component | ✅ |
| PeekCollapse | synchronous measurement of the content on expand | Component | ✅ |
| PeekCollapse | without `ResizeObserver`: variable unset, toggling still works | Component | ✅ |
| PeekCollapse | observer disconnected on unmount | Component | ✅ |
| PeekCollapse | not settled right after expand | Component | ✅ |
| PeekCollapse | settled after `transitionend` (`max-height`) on the region while expanded | Component | ✅ |
| PeekCollapse | ignores other properties, bubbled events from the slot, and transitionend while collapsed | Component | ✅ |
| PeekCollapse | settled class removed on collapse | Component | ✅ |
| PeekCollapse | no `scrollIntoView` on expand | Component | ✅ |
| PeekCollapse | `scrollIntoView({ block: 'start', behavior: 'auto' })` on collapse when region top < 0 | Component | ✅ |
| PeekCollapse | no scroll on collapse when region top ≥ 0 (120 and exactly 0) | Component | ✅ |
| PeekCollapse | CSS: collapsed `max-height: var(--peek-collapsed-height, 150px)` + `overflow: hidden`, mask fade, 0.45s transition | Source | ✅ |
| PeekCollapse | CSS: expanded `max-height: var(--peek-content-height, none)`, no mask; `overflow: visible` only when settled | Source | ✅ |
| PeekCollapse | CSS: toggle offset variable, 48px button with full radius | Source | ✅ |
| PeekCollapse | CSS: expanded toggle row uses `var(--peek-toggle-offset-expanded, 0px)` (neutral default kept, R2); `margin-top` transition 0.45s in sync with `max-height` | Source | ✅ |
| ProjectsSection | first 2 cards outside the region (AHG Kompass, myStandby) | Component | ✅ |
| ProjectsSection | cards 3+ inside `#projects-more`, in data order | Component | ✅ |
| ProjectsSection | one PeekCollapse, `inverse` variant, `aria-controls="projects-more"`, starts collapsed | Component | ✅ |
| ProjectsSection | labels "Alle Projekte anzeigen" / "Show all projects", expanded "Weniger anzeigen" / "Show less" | Component | ✅ |
| ProjectsSection | total card count still equals `projects.json` (existing test) | Component | ✅ |
| ProjectsSection | 2 projects: no toggle, no region, both cards rendered; 1 project: no toggle | Component | ✅ |
| ProjectsSection | CSS: collapsed 150px / 120px mobile, toggle offset -42px, 32px gap in the hidden list | Source | ✅ |
| ProjectsSection | R2: expanded toggle offset `var(--spacing-xl)` (32px below the last card); no mobile override, so 32px on mobile too | Source | ✅ |
| AboutSection | all 8 CV entries in `timelineEntries` order (updated MS-20 tests) | Component | ✅ |
| AboutSection | two labelled `ol.timeline__list` (2 + 6 entries), second `start="3"` | Component | ✅ |
| AboutSection | 2 newest entries outside, the other 6 inside `#timeline-more` | Component | ✅ |
| AboutSection | single fade connector, inside the region | Component | ✅ |
| AboutSection | `timeline-entry--first` only on the first entry | Component | ✅ |
| AboutSection | sides alternate across both lists | Component | ✅ |
| AboutSection | ~~`--delay` 0 / 0.15 / 0.3s, 0.3s for entries 4–8~~ — removed by RR4-1 (fly-in gone) | Component | removed |
| AboutSection | ~~fly-in observer watches all 8 entries; a collapsed entry turns visible on intersection~~ — removed by RR4-1 | Component | removed |
| AboutSection | RR4-1: all 8 entries render; no entry has a `--delay` style; none has `timeline-entry--visible` | Component | ✅ |
| AboutSection | RR4-1: no `IntersectionObserver` is constructed; the source no longer references `useTimelineAnimation`, `--delay` or `visibilityMap` | Component / Source | ✅ |
| AboutSection | `tonal` variant, `aria-controls="timeline-more"` | Component | ✅ |
| AboutSection | labels "Mehr anzeigen" / "Show more", expanded "Weniger anzeigen" / "Show less" | Component | ✅ |
| AboutSection | 2 entries: no toggle, one list, fade connector after the list | Component | ✅ |
| AboutSection | CSS: collapsed 130px / 110px mobile, toggle offset -10px | Source | ✅ |
| AboutSection | R2: expanded timeline toggle offset stays -10px (unchanged) | Source | ✅ |
| TimelineEntry | not first by default; `first` prop adds `timeline-entry--first` | Component | ✅ |
| TimelineEntry | 60px dot offset and top cell padding keyed on `.timeline-entry--first`; no `:first-child` left | Source | ✅ |
| timeline data | full CV in newest-first order; older 5 entries kept (re-added MS-20 check) | Data | ✅ |
| timeline data | `latestTimelineEntries` and `LATEST_TIMELINE_ENTRY_COUNT` no longer exported | Data | ✅ |
| timeline i18n | every entry has non-empty de and en `date`, `company`, `role` | Data | ✅ |
| icons | IconExpandMore / IconExpandLess: single solid 24×24 path, `currentColor`, `aria-hidden` | Component | ✅ |
| AppNavigation | brand link and menu button in `.nav-bar`; `.nav-pill` contains bar row then `nav` | Component | ✅ |
| AppNavigation | CSS: header transparent (no background / blur / border), sticky, `--nav-height` | Source | ✅ |
| AppNavigation | CSS: bar 56px, `0 8px 0 12px`, 70% surface, blur, outline-variant border | Source | ✅ |
| AppNavigation | R1: desktop bar `--radius-lg` (no `--radius-full`), same as the mobile panel | Source | ✅ |
| AppNavigation | R1: desktop nav links `--radius-md` (no `--radius-full`); hover and active rules paint the primary-container background but set no own radius, so they follow the link shape | Source | ✅ |
| AppNavigation | CSS: wordmark 20/28, brand mark 40px/6px (mobile 32px/4px), nav links 44px, container padding 12px | Source | ✅ |
| AppNavigation | CSS mobile: panel absolute 8/16/16px, `--radius-lg`, overflow hidden; bar row 54px; menu inside panel with top border, 8px padding; menu links 48px `--radius-md` | Source | ✅ |
| HomeSection | CSS: negative `--nav-height` margin, `max(640px, 100svh)`, padding 144px / 120px mobile | Source | ✅ |
| HomeSection | CSS: gradient-end tinted background; monogram 300px / 200px | Source | ✅ |
| baseStyles | `scroll-margin-top: 0`; section padding 112px / 96px mobile; top padding larger than the pill bottom edge (68 / 64px) | Source | ✅ |
| baseStyles | mobile page padding 16px; `--nav-height` 80/72px kept | Source | ✅ |
| baseStyles | RR2-1: content width `--container-max-width: 1120px` (supersedes U1's 1180px) | Source | ✅ |
| baseStyles | RR2-2: `--spacing-card` 28px, new `--spacing-card-compact` 20px | Source | ✅ |
| baseStyles | R1: `--radius-lg` is 16px, `--radius-md` is 12px (describe now "header and cards") | Source | ✅ |
| baseStyles | RR3-1: `.card` uses `--radius-lg`; the mobile block sets no card radius | Source | ✅ |
| baseStyles | RR3-1: `--radius-xl` no longer defined; no `.vue` / `.ts` / `.css` file under `app/src` (tests excluded) references `--radius-xl` (scan guarded by a > 20 files check) | Source | ✅ |
| baseStyles | type-style variables at the MS-24 values, incl. new `--font-headline-sm` 700 22/30 (RR2-4) and `--font-headline-md` kept at 24/32; `--font-field` 400 16/24 (RR2-3), `--font-button` 600 18/24 | Source | ✅ |
| ContactForm | `.form-field` uses `--font-field`, `.submit-btn` uses `--font-button` | Source | ✅ |
| ContactForm | RR2-3: fields 48px high, padding `0 12px`; textarea 144px, padding `10px 12px`; no mobile override; submit button stays 56px | Source | ✅ |
| ContactForm | RR2-2: form card padding `--spacing-card` / mobile `--spacing-card-compact` | Source | ✅ |
| AboutSection | RR2-2: profile card padding `--spacing-card` / mobile `--spacing-card-compact` | Source | ✅ |
| TimelineEntry | RR2-2: card padding `--spacing-card-compact` (own `.timeline-entry__card` rule), no mobile override | Source | ✅ |
| TimelineEntry | RR4-1: the entry itself has no opacity / transform / transition (developer test) | Source | ✅ |
| TimelineEntry | RR4-1: no `timeline-entry--visible` selector, no `var(--delay`, no `opacity: 0` and no `translateY` in any dot or card rule (the rule set is checked to be non-empty) | Source | ✅ |
| TimelineEntry | RR4-1: the rendered entry never carries `timeline-entry--visible` (no `isVisible` prop) | Component | ✅ |
| ImpressumPage / DataProtectionPage | `.legal-page` keeps `padding-block` 64px / 48px mobile | Source | ✅ |
| ProjectCard | `IMAGE_SIZES` = `(max-width: 768px) calc((100vw - 74px) * 0.86), (max-width: 1184px) calc((100vw - 154px) * 0.42), 433px` (RR2-4, updated by the developer) | Component | ✅ |
| ProjectCard | RR2-4: description, chips, links are the children of `.project-card__body` in that order; without links only description and chips | Component | ✅ |
| ProjectCard | RR2-4: carousel and placeholder stay outside the body; body follows the carousel | Component | ✅ |
| ProjectCard | RR2-4 desktop grid: two `minmax(0, 1fr)` columns, rows `auto auto`, column-gap 40px, row-gap 20px, padding `--spacing-lg` (RR2-2) | Source | ✅ |
| ProjectCard | RR2-4 desktop: title spans `1 / -1` in row 1 with `--font-headline-sm`; carousel / placeholder in column 1 row 2 only; body in column 2 row 2, `align-self: start`, `min-width: 0`, flex column with 16px gap; description / chips / links have no grid placement left | Source | ✅ |
| ProjectCard | RR2-4 desktop: description `max-width: 60ch`; images (`object-fit: cover`) and placeholder `aspect-ratio: 40 / 27`; links 44px | Source | ✅ |
| ProjectCard | RR3-1: `.project-card` uses `--radius-lg`; no mobile radius override | Source | ✅ |
| ProjectCard | RR2-4 mobile: padding `--spacing-card-compact`, flex column with 24px gap, title `--font-headline-md`, body gap 24px, images and placeholder `16 / 10`, links 48px | Source | ✅ |

Counts: 2 new spec files (`peekSplit.spec.ts` 9 tests, `PeekCollapse.spec.ts` 46 tests);
extended `AboutSection`, `AppNavigation`, `ContactSection`, `DataProtectionPage`,
`HomeSection`, `ImpressumPage`, `ProjectCard`, `ProjectsSection`, `TimelineEntry`,
`baseStyles`, `icons`, `timeline`. Suite: 27 files, 1684 tests (1429 before the tester changes; user review
round 1 added R1/R2 assertions by the developer in `AppNavigation`, `ProjectsSection`,
`AboutSection` and by the tester in `AppNavigation`, `ProjectsSection`, `PeekCollapse`,
`baseStyles`; user review round 2: developer fixed `baseStyles`, `ProjectCard` `IMAGE_SIZES`
and the `AppFooter` comment, tester added `ProjectCard`, `ContactSection`, `AboutSection`,
`TimelineEntry` round-2 checks; user review round 3: tester added the radius checks in
`baseStyles` and `ProjectCard`; user review round 4: developer deleted
`useTimelineAnimation.spec.ts` (hence 27 files) and the fly-in tests, tester added the
static-timeline checks in `AboutSection` and `TimelineEntry`).

The four new i18n keys are covered with their exact de/en values through the
ProjectsSection / AboutSection label tests; key presence in both locales is enforced by
`MessageSchema` in the type check (`npm run build`).

## Manual Browser Checks

To be done in Chrome and Safari, desktop (1440px) and mobile (390px), light and dark theme:

1. Pill / mobile panel look over every section (hero, projects gradient, about, contact,
   footer): translucent, blurred, 1px border, no header background behind it.
2. Hero starts at the page top behind the bar; no gap between bar and hero.
3. Nav clicks to Projekte / Über mich / Kontakt: section titles are not covered by the
   pill (desktop and 390px).
4. Peek: 2 items fully visible, 3rd fades out, button overlaps the faded card (projects) /
   sits just below the fade (timeline).
5. Expand animates to the real height without clipping or gap at the end; full 8-entry
   timeline on 390px. (The former "hidden timeline entries fly in after expanding" no longer
   applies — RR4-1 removed the fly-in; see check 20.)
6. Resize the window while expanded: no clipping (height follows the content).
7. Collapse after scrolling far below the region start: page jumps back to the region.
8. `prefers-reduced-motion: reduce`: no animation, state switches immediately.
9. Keyboard: while collapsed, the links inside the faded part are not focusable (inert);
   after expanding they are reachable in order; focus ring on the toggle visible on both
   variants.
10. VoiceOver: the toggle announces "collapsed / expanded" and its label; the two
    "Beruflicher Werdegang" lists are announced sensibly.
11. Imprint / privacy spacing below the header is unchanged (contact form sizes: see 16).
12. R1 — desktop header shape (1440px): the bar is a rounded rectangle (16px corners, same
    look as the mobile panel), not a full pill; the nav links' hover background and the
    active section highlight are rounded rectangles (12px) sitting concentric inside the bar;
    the keyboard focus ring follows the same shape. Mobile panel and menu links unchanged.
13. R2 — expanded projects (1440px and 390px): after "Alle Projekte anzeigen", the
    "Weniger anzeigen" button sits 32px below the last project card (clear of its shadow,
    no overlap); the button moves smoothly from the overlapping collapsed position to that
    gap and back on collapse. Timeline button position unchanged.

User review round 2 (RR2) — at **1440px, 1184px, 1024px and 390px**:

14. Width alignment: at 1440px and 1184px the left / right edges of the header bar, the
    section content and the footer content line up on the 1120px content box; at 1184px
    exactly 32px remain on each side; at 1024px and 390px everything follows the page padding
    (32px / 16px) without horizontal scrolling.
15. Desktop project cards (1440, 1184, 1024px): title across the full card width, below it
    image (left) and description / chips / links (right) in two equal columns, 40px apart;
    card padding 24px; description lines not wider than about 60 characters; link buttons
    44px. At 390px: single column, 20px padding, 16:10 images, full-width 48px links.
16. Image cropping at 40:27 (desktop): in the AHG Kompass and myStandby phone pictures
    (`ahg_kompass_*`, `mystandby_{1,2,3}_phone`, `mystandby_landing_phone`, ~9.6% cut per
    side) and the myStandby room pictures (~8.6%), the devices at the outer edges must still
    be recognisable; the lightbox still shows the uncropped original. A badly cut picture is
    reported to the user (no per-image `object-position` fix, not in the design). Check that
    the browser loads a sharp enough `srcset` variant (433px slot on desktop).
17. Contact form: inputs 48px high with 12px inner padding and 16px text, textarea 144px;
    submit button unchanged (56px); form card padding 28px (390px: 20px).
18. Card paddings: profile card 28px (390px: 20px), timeline cards 20px on all widths.

User review round 3 (RR3-1):

19. At 1440px: project, profile and contact form cards have the same 16px corner radius as
    the header bar (compare side by side while scrolling past the bar); imprint and privacy
    cards are 16px as well. At 390px the cards keep 16px (unchanged).

User review round 4 (RR4-1):

20. Scrolling to "Über mich" (1440px and 390px, also with a fresh page load directly on
    `/about`): all visible timeline cards and dots appear immediately, without fade or slide;
    the axis line is continuous. Expanding / collapsing animates only the PeekCollapse height
    (and the toggle position); the revealed entries 3–8 do not fade or fly in.

## Untested Areas

- Visual rendering, real CSS cascade, mask/blur effects, animation timing and the real
  measured heights: jsdom does not lay out or apply scoped CSS; covered by source-level
  assertions plus the manual checks above.
- `inert` focus blocking: jsdom does not implement inert semantics; only the attribute is
  asserted.
- `useActiveSection` / router scrolling: unchanged by MS-24 (existing specs still pass).
