# Architecture Documentation

This directory holds current, durable architecture concepts for the web
application in `app/`. It is not a history of the removed legacy mobile-project
material.

## Baseline

- [Technology Stack and Tooling](stack.md) — verified Vue 3, TypeScript, Vite,
  test, lint, and deployment baseline.

## Current Concepts

- [Trello-Backed Delivery Workflow](msnet-wf-0001-trello-delivery-workflow.md) —
  makes Trello the authoritative ticket, dependency, and delivery-progress
  system, replacing local ticket files. *(superseded by MYS-44: Jira + ai-base)*
- [Relaxed Ticket Naming and Description-Based Workflow Log](msnet-wf-0003-relaxed-tickets-and-description-log.md) —
  drops the mandatory `MSNET-XXXX:` card-naming/template convention
  project-wide and moves all `[msnet-workflow]` log entries from Trello
  comments to the card description, since the connected Trello MCP tools
  have no comment-write action. *(superseded by MYS-44: Jira + ai-base)*
- [Animated Landing-Page Logo](animated-logo.md) — defines the self-contained
  SVG drawing sequence and landing-page integration. *(superseded by MS-17)*
- [Tests for Animated Landing-Page Logo](animated-logo-tests.md) — records the
  automated coverage and manual visual check for the SVG animation.
  *(superseded by MS-17)*
- [Colored Project Tags](colored-tags.md) — defines the deterministic,
  hash-to-hue HSL color derivation for project technology tags in
  `ProjectCard.vue`, keeping backgrounds light and text in the regular font
  color.
- [Tests for Colored Project Tags](colored-tags-tests.md) — records the unit
  coverage for `getTagColor` and the `ProjectCard.vue` badge integration.
- [CI Checks for Pull Requests](improve-ci-cd-setup.md) — defines a new
  `.github/workflows/ci.yml` with independent lint, unit-test, and build jobs
  triggered on pull requests, and a non-mutating `lint:check` npm script so
  the lint job actually gates on violations instead of silently
  auto-fixing them.
- [Tests for CI Checks for Pull Requests](improve-ci-cd-setup-tests.md) —
  records the local re-verification of `lint:check`, `test:unit -- --run`,
  and `build`, plus a static correctness review of the workflow YAML.
- [AI Review Gate](msnet-wf-0002-ai-review-gate.md) — adds a fourth agent
  role, Reviewer, and an independent AI review round between the Tester
  phase and the user's manual review, synchronized with the myStandby
  project's equivalent gate.
- [Tests for AI Review Gate](msnet-wf-0002-ai-review-gate-tests.md) —
  records the static/manual verification approach for this delivery-tooling
  change, since no Vue application code changed.
- [Minor Changes — Profile Card Links, Contact Email, Avatar, Flat Icons](minor-changes.md) —
  adds LinkedIn and GitHub links, standardizes the public contact email on
  `info@michaelschreiber.net`, replaces the About page's text-initials avatar
  with the supplied profile photo, replaces emoji link icons with four new
  solid-fill flat SVG icon components under `components/icons/`, and (Round 2)
  turns the phone number and email address in Impressum, Kontakt, and Profil
  into clickable `tel:`/`mailto:` links.
- [Tests for Minor Changes](minor-changes-tests.md) — records the
  `AboutPage.vue` business-card coverage for the new LinkedIn/GitHub links,
  the corrected email, and the photo avatar, plus the four new icon
  components' shared render contract, and (Round 2) first-time coverage for
  `ImpressumPage.vue`, `DataProtectionPage.vue`, and `ContactInformation.vue`
  asserting their new `tel:`/`mailto:` links.
- [Styling Improvements — Imprint and Data Protection Header/Card
  Alignment](styling-improvements.md) — aligns `ImpressumPage.vue`'s and
  `DataProtectionPage.vue`'s `.content h1` page headers with the
  gradient-text heading recipe already used by `ContactPage.vue` and
  `ProjectOverviewPage.vue`, and their `.section` content cards with
  `AboutPage.vue`'s bordered, shadowed, gradient-trimmed
  `.about-page__card` recipe. CSS-only change in two view files' `<style
  scoped>` blocks; no new shared component or design token.
- [Mobile Project Screenshot Carousel](mobile-project-screenshot-carousel.md) —
  fixes the project card overflowing the viewport on phones and portrait
  tablets. The root cause is the `1fr` grid track growing to the gallery row's
  min-content width, and the fix is `min-width: 0` plus `minmax(0, 1fr)`.
  At `max-width: 768px`, the card shows one screenshot at a time, switched by
  CSS from a `currentIndex` ref, with looping prev/next arrows styled like the
  `vue-easy-lightbox` arrows, localized `aria-label`s, and a polite live
  position status.
- [Tests for Mobile Project Screenshot Carousel](mobile-project-screenshot-carousel-tests.md) —
  records the `ProjectCard.vue` component coverage for the active image,
  looping arrows, localized labels and live status, lightbox index, and mobile
  `sizes` entry. It also records the raw-source checks for the overflow CSS
  (`min-width: 0`, `minmax(0, 1fr)`, the 768px media query), the two new
  chevron icons, and the manual phone-width browser check.
- [myStandby - LandingPage Project Entry](MS-1-mystandby-landingpage.md) —
  adds the myStandby landing page as the second project card. It has a
  short de/en description, a website link and a GitHub link, and two
  screenshots as `sips`-generated 320–1920px JPEG variants (quality 80). The
  project model changes from a single `link`/`linkTextKey` to a
  `links: ProjectLink[]` list.
- [Tests for myStandby - LandingPage Project Entry](MS-1-tests.md) —
  records the data tests for the new entry (position, id, links, tags,
  images), the `link` → `links` migration, an existence and real-pixel-width
  check for every `<base>-<w>.jpg` variant of every project, the de/en key
  resolution, the `ProjectCard` link-list component tests, and the rendered
  second card on `ProjectOverviewPage`.
- [myStandby - New Marketing Images](MS-14-mystandby-new-images.md) —
  puts the three new myStandby photos (Desk, Bedroom, Kitchen) in front of
  the existing screenshots of the myStandby card, as `sips`-generated
  320–1920px JPEG variants (quality 80) with committed originals and de/en
  alt texts. It reads "scaled to different aspect ratios" as responsive width
  variants, not crops, and fixes `sizesFor` for galleries of 5 or more images,
  which always scroll on desktop.
- [Tests for myStandby - New Marketing Images](MS-14-tests.md) — records
  the data tests for the new myStandby image order (Desk, Bedroom, Kitchen,
  then the old screenshots), the committed originals and their variants, the
  de/en alt texts, the rendered first card on `ProjectOverviewPage`, and the
  `ProjectCard` `sizes` value for galleries of 4, 5 and 6 images.
- [Update Profile](MS-15-update-profile.md) — removes the Xing link and
  `IconXing.vue`, adds Facebook, Instagram (new Simple Icons-based icon SFCs)
  and a `tel:` chip to the About page, replaces the old phone number with
  +49 (0) 162 4337334 (`tel:+491624337334`) everywhere, and confirms that all
  mail references already use `info@michaelschreiber.net`.
- [Tests for Update Profile](MS-15-tests.md) — records the `AboutPage`
  coverage for the removed Xing link, the new phone, Facebook and Instagram
  chips (href, `target`/`rel`, de/en labels) and their order, the icon render
  contract for `IconPhone`, `IconFacebook` and `IconInstagram` (plus a
  single-path, no-stroke check) and the removal of `IconXing`, and the new
  phone number on the Contact, Impressum and Datenschutz pages.
- [Animated SVG Logo Instead of GIF](MS-17-animated-svg-logo.md) — replaces
  the 160 KB `logo_anim.gif` on the landing page with a new inline
  `AnimatedLogo.vue` SVG (`role="img"`, `landing.logoAlt`, `currentColor`).
  The wordmark is outlined paths from the design input. CSS draws the nine
  traces with `pathLength="1"` and `stroke-dashoffset` as a tree from the
  root dot. As in the GIF, a circle rides every trace tip (`translate`
  keyframes): six of them become the end dots, and three head circles vanish.
  A mask cuts the ring holes out of the traces, so lines dock cleanly onto the
  rings. After the circuit, a blinking block cursor follows the 20 glyphs,
  typed in a hand-set rhythm with word pauses (5.0–9.18 s), and is gone at
  10.68 s. `prefers-reduced-motion` sets `animation: none` on an end-state
  base style. The GIF is deleted. *(wordmark and cursor moved to the header
  by MS-18)*
- [Tests for Animated SVG Logo Instead of GIF](MS-17-tests.md) — records the
  `AnimatedLogo` coverage: de/en `aria-label`, outlined wordmark without
  `<text>`, `currentColor` paint, and trace timing per the concept tables.
  It covers the travelling dot and head circles: each uses its trace's
  timing, and its `logo-move-*` keyframes lie on the trace vertices at the
  trace tip's time. The round 3 merge is covered as well: the P4 head and the
  D5 circle meet at the junction J at 1.487 s and continue together to D5. The
  round 2 hole mask is covered too: one hole per ring with the same centre
  and animation, and only the traces masked. The joint geometry checks that
  ring centres lie on their trace axis and that trace ends are 5.976–13.69
  from the centre. It also covers the D4 typing rhythm and the blinking
  cursor in sync with it, ending at 10.68 s. Geometry is compared to
  `logo-outlined.svg`. The raw-source CSS contract includes
  `prefers-reduced-motion` as the last rule block and a `steps(1, start)`
  regression guard for the glyph and dot reveals. It also records the
  `LandingPage` integration without the GIF and the browser checks for the
  joints and playback.
- [Animated Header Title](MS-18-animated-header-title.md) — moves the
  "michaelschreiber.net" typing animation from `AnimatedLogo.vue` (now only
  the circuit, viewBox `0 32 512 376`) into the `AppNavigation.vue` brand link
  as real text with a CSS underscore cursor that blinks when idle. A generic
  `useTypewriter` composable (one timer, reversible typing/deleting, cleanup
  on scope dispose) is wrapped by `useBrandTitle` (MS-17 typing rhythm, intro
  once per page load, delete on mouse/pen hover of the brand link, retype
  from the current character on leave, touch and focus ignored, static title
  under `prefers-reduced-motion`). A visually hidden span keeps the accessible
  name, and a hidden ghost copy prevents layout shift.
- [Tests for Animated Header Title](MS-18-tests.md) — records the
  fake-timer coverage of `useTypewriter` (typing/deleting steps, the idle lead
  phase, reversals, one timer, scope cleanup) and `useBrandTitle` (D4 rhythm,
  blinking lead then typing from 800 ms, intro once per page load, the
  `michael`/`schreiber`/`.net` segment split, touch filter, reduced motion),
  the `AppNavigation` brand contract (stable `.brand__sr` accessible name,
  ghost, three segments without whitespace nodes, `schreiber` bold and no
  `.net` colour at source level, one underscore cursor blinking only when
  idle, hover delete and retype from the current character, unchanged
  navigation and hamburger), and the `AnimatedLogo` suite updated to the
  circuit-only `0 32 512 376` viewBox. The round 1 cursor-lead finding is
  resolved.

- [Consistent Routing — English Route Paths](MS-16-consistent-routing.md) —
  moves `/impressum` and `/datenschutz` to `/imprint` and `/privacy`. Route
  names and `pageMetadata` keys follow the paths; the old paths stay as
  Vue Router redirects so bookmarks keep working. Component file names, the
  German footer labels and page content are unchanged.
- [Tests for Consistent Routing — English Route Paths](MS-16-tests.md) —
  records the router coverage: only English page paths, name, SEO metadata
  and component of `/imprint` and `/privacy`, and the `/impressum` and
  `/datenschutz` redirects with the new title and canonical URL. It also
  covers the footer link targets in `App.spec.ts`.
- [Redesign Onepager](MS-20-redesign-onepager.md) — merges Welcome, Projects,
  About me and Contact into one scrolling page per the MS-20 design. Hash
  history stays; `/`, `/projects`, `/about`, `/contact` become section routes
  of `LandingPage` that scroll via `scrollBehavior` and `scroll-margin-top`, so
  old bookmarks keep working. A scroll spy sets the active nav item, and a
  design-styled app bar has a mobile menu button. The design tokens replace
  `variables.css` (self-hosted Inter, global `base.css`). Only the 3 newest CV
  entries are shown, tags are coloured by position, and SEO uses one canonical
  URL with a `WebSite` + `Person` JSON-LD graph. The MS-17 logo and MS-18 title
  animations are reused unchanged. *(supersedes `colored-tags` and the arrows of
  `mobile-project-screenshot-carousel`; hash history replaced by MS-22)*
- [Tests for Redesign Onepager](MS-20-tests.md) — records the router tests: the
  section routes, a direct `scrollBehavior` check for `'auto'` and `'instant'`,
  and the root canonical URL. It also records the `useSectionNavigation` and
  `useActiveSection` composable tests with jsdom stubs for `scrollIntoView` and
  `IntersectionObserver`, the onepage structure and the reuse of the
  `LandingPage` instance, and the app bar's active state and mobile menu
  (Escape, route change, opaque panel). The four section components,
  `ProjectCard`, the contact form, the 3 newest CV entries, the sync between
  `index.html` and `seo.ts` with the JSON-LD graph, and the global scroll and
  font styles are covered too. Manual browser checks cover real scrolling, the
  scroll spy and the visual design.
- [Canonical Host and History Routing](MS-22-canonical-host-and-history-routing.md) —
  fixes the Google Search Console findings. The apex
  `https://michaelschreiber.net` is the single canonical host, guarded by a
  static test in `seo.spec.ts`. The router switches to `createWebHistory` with
  trailing-slash paths (`/imprint/`, `/privacy/`, section routes `/projects/`,
  `/about/`, `/contact/`). A small Vite plugin writes `dist/<route>/index.html`
  per route from the built `index.html` with its own title, description,
  canonical and `og:url` (single source `app/src/staticPages.ts`); section
  copies canonicalize to `/`. `/impressum` and `/datenschutz` get static
  redirect pages to `/imprint/` and `/privacy/`, old `#/` links are translated
  with `replaceState` before the router starts, a catch-all redirects to `/`,
  and the sitemap lists `/`, `/imprint/`, `/privacy/`. `404.html` and full
  prerendering are rejected. *(revises MS-20 D1 and the URL form of MS-16)*
- [Tests for Canonical Host and History Routing](MS-22-tests.md) — records the
  apex host guard over `CNAME`, `index.html`, `sitemap.xml`, `robots.txt`,
  the redirect pages and every rendered static page; `renderStaticPage`
  (per-page head, escaping, missing/duplicate tags); the `/impressum` and
  `/datenschutz` redirect pages; sitemap sync; the legacy `#/` translation;
  and the history router (clean hrefs, slash-less paths, catch-all,
  `staticPages` in sync with the routes).
- [AHG Kompass Project Entry](MS-23-ahg-kompass-entry.md) — adds "AHG
  Kompass" as the new first project card (id 4, first array element) with a
  de/en description from the issue text (no person named), the chips
  Vue.js, Gemini Live API, Firebase and GitHub CI/CD, a "Visit website" link
  to compass.adlerhealthgrowth.com, and the supplied phone, tablet and MacBook pictures as `sips`-made
  320–1920px JPEG variants (quality 80). The 1408px sources are upscaled for
  the 1600/1920 variants instead of changing the image model. The files are
  not cropped; the 16:10 `object-fit: cover` box trims ~6% per side. Lists the
  order/count-dependent tests that must be updated.
- [Tests for AHG Kompass Project Entry](MS-23-tests.md) — records the data
  tests for the new first entry (id 4, exact Interfaces object, chip order,
  the one website link, phone/tablet/MacBook image order), the 1408px originals and their
  variants, the exact de/en texts (which also guard that no person is named),
  the rendered first card on `ProjectsSection` (incl. the filled website link
  opening in a new tab), and the order/count updates
  of the MS-1, MS-14 and MS-20 project tests.

- [Styling Improvements](MS-24-styling-improvements.md) — applies the MS-24
  design update: a transparent sticky header with a floating pill app bar
  (mobile: rounded panel with the menu inside, replacing the opaque MS-20
  panel), the hero under the bar, `scroll-margin-top: 0`, a one-step smaller
  type scale set once in `variables.css`, section padding 112/96px and 16px
  mobile page padding. A reusable `PeekCollapse` component and a
  `splitForPeek` helper show the first two projects / CV entries fully and
  fade the rest (no button for ≤ 2 entries), with `aria-expanded`,
  `aria-controls`, `inert` on the collapsed part and localized labels. Header
  sizes follow the design and the content width stays 1180px (user
  decisions). The timeline shows the full CV (8 entries; 2 full, 3rd peeking)
  and the expanded height is measured with a `ResizeObserver` instead of the
  design's 1400px cap. *(supersedes MS-20 D10's opaque mobile panel and MS-20
  AC-6's 3-entry timeline)* User review round 1: rounded-rectangle
  header bar (16px) and nav links (12px) instead of full pills, and a 32px
  gap above the expanded projects' "Weniger anzeigen" button. User review round 2: content
  width 1120px (supersedes the 1180px decision), smaller card paddings and
  form fields, and a 1:1 desktop project card with 40:27 images. Round 3: all
  cards use the header bar's 16px `--radius-lg` (`--radius-xl` removed). Round 4: the CV
  timeline fly-in animation and `useTimelineAnimation` are removed.
- [Tests for Styling Improvements](MS-24-tests.md) — records the unit tests
  for `splitForPeek`, the `PeekCollapse` component tests (toggle state,
  `aria-expanded` / `aria-controls`, `inert`, labels and icons, measured
  height with a stubbed `ResizeObserver`, settled state, collapse scroll),
  the 2-visible + peek split of projects and the full 8-entry timeline
  (no toggle for ≤ 2 entries), the re-added full-CV data check, and
  source-level checks for the pill header, hero, type scale and spacing,
  plus the manual browser checks.

## Reviews

<!-- New entries will be added here by the Reviewer Agent -->
<!-- Format: * [Review for Ticket Title](story-id-review.md) - Short description of the latest verdict -->
* [Review for Improve AI Setup](msnet-wf-0002-ai-review-gate-review.md) -
  Round 1: positive — symlinks, the `ai-review` phase enum, SKILL.md step
  renumbering/cross-references, and all index/handbook/CLAUDE.md wiring
  verified correct; one non-blocking wording note left for a future touch of
  `SKILL.md`.
* [Review for Minor Changes](minor-changes-review.md) -
  Round 2: positive — Round 1's five ACs (LinkedIn link, GitHub link,
  consistent `info@michaelschreiber.net` email, circular photo avatar, flat
  SVG icons) and Round 2's clickable `tel:`/`mailto:` links in Impressum,
  Kontakt, and Profil (including the verified `tel:+4915679724718` trunk-
  prefix math and the `DataProtectionPage.vue` drive-by cleanup) all verified
  in code and tests; unit tests, lint, and build all pass.
* [Review for Styling Improvements](styling-improvements-review.md) -
  Round 1: positive — the `.content h1` and `.section`/`.section > *`/
  `.section::before` rules added to `ImpressumPage.vue` and
  `DataProtectionPage.vue` verified byte-for-byte against the
  `ContactPage.vue`/`ProjectOverviewPage.vue` header recipe and
  `AboutPage.vue`'s `.about-page__card` recipe; diff confined to the two
  `<style scoped>` blocks with no template/script fallout; the no-new-tests
  judgment call for this CSS-only change is sound; unit tests (70/70), lint,
  and build all pass. One non-blocking note: this "Current Concepts" entry
  is missing its usual paired "Tests for ..." bullet linking
  `styling-improvements-tests.md`, unlike every other ticket in this index.
* [Review for Scaling but on mobile phones (project page)](mobile-project-screenshot-carousel-review.md) -
  Round 2: positive. Round 1's title-overflow finding is fixed with
  `overflow-wrap: anywhere` on `.project-card h2` and a source-level test. In
  headless Chrome at 280-1024px the title wraps inside the card, and the
  project card causes no page overflow. Lint, unit tests (106/106), and build
  pass. Non-blocking note: a pre-existing 1px overflow below 301px comes from
  the navigation hamburger, which is out of scope for this ticket.
* [Review for myStandby - LandingPage Project Entry](MS-1-review.md) -
  Round 3: positive. The concept entry in this index now says "a short
  de/en description". Nothing else changed since round 2. Unit tests
  (259/259), lint and build pass. Round 2: findings. The user-requested
  description was correct in the locales, tests, concept D4 and log, but this
  index still called it "AI-written". Round 1: positive. The second project card
  (id 3), the `link` → `links: ProjectLink[]` migration, the de/en texts,
  and the 12 `sips` width variants matched the concept.
* [Review for myStandby - New Marketing Images](MS-14-review.md) -
  Round 1: positive. The myStandby card lists Desk, Bedroom and Kitchen
  first and the old screenshots behind them, the 21 new files are byte copies
  of the Jira attachments plus `sips` variants matching the D3 table,
  `sizesFor` returns the short hint for 5 or more images, and the de/en alt
  texts match D6. Unit tests (329/329), lint and build pass. Non-blocking
  note: the user should confirm the D3 reading of AC-5 (width variants, not
  crops).
* [Review for Update Profile](MS-15-review.md) - Round 1: positive. Xing
  (link, key, `IconXing.vue`) is removed. The Facebook, Instagram and `tel:`
  chips match the hrefs, `target`/`rel`, labels and order in the concept. The
  new number `+49 (0) 162 4337334` replaces the old one in all four places,
  and every mail reference uses `info@michaelschreiber.net`. Unit tests
  (353/353), lint and build pass.
* [Review for Animated SVG Logo Instead of GIF](MS-17-review.md) - Round 4:
  positive. This round covers the user review round 3 request: the P4 and
  D5 circles reach the bottom-right junction J together at 1.487 s, merge,
  and run on as one ring to D5. The P4 head hides under D5 at 2.00 s
  without a visible pop. Every keyframe stop matches an independent
  tip-timing recomputation. In a real-time Chrome screencast from page load,
  no frame shows a line inside a ring hole, and the end state and reduced
  motion are clean. Unit tests (631/631), lint and build pass. Non-blocking:
  the manual Safari and Firefox check of the animated mask is still the gate,
  and `docs/design/MS-17/` must be committed. Rounds 1–3: positive.
* [Review for Consistent Routing](MS-16-review.md) - Round 1: positive.
  `/imprint` and `/privacy` replace `/impressum` and `/datenschutz`. Route
  names and `pageMetadata` keys follow the new paths. The old paths are
  unnamed redirects, and the canonical URL uses the new path. The footer
  links are updated and the German labels and component files are
  unchanged. No old route name or key is left in `app/`. Unit tests
  (647/647), lint and build pass.
* [Review for Animated Header Title](MS-18-review.md) - Round 1: positive.
  The header typewriter (`useTypewriter` + `useBrandTitle`) matches D2a–D8:
  CSS underscore cursor that blinks only when idle (also during the 800 ms
  lead), delete on mouse/pen hover from the current character, retype from
  the current character on leave, intro once per page load, touch, focus and
  reduced motion handled, stable `.brand__sr` accessible name, ghost with
  the same bold/normal segments, `.net` uncoloured. `AnimatedLogo` is
  circuit-only with viewBox `0 32 512 376`. Unit tests (824/824), lint and
  build pass. Non-blocking: a stale comment in `useBrandTitle.spec.ts`
  (lines 130–132) still describes the pre-fix solid-cursor lead; the manual
  browser checks and Open Question 1 (hover target) remain for the user
  review.
* [Review for Redesign Onepager](MS-20-review.md) - Round 5: positive.
  User review R5: the URL follows scrolling (150 ms idle, silent `replace`,
  one-shot `scrollBehavior` marker). Scrolling back up resets `#/contact` to `#/`, so a
  reload stays at the top. The marker cannot leak into a real navigation. Unit tests
  (1195/1195), lint and build pass. Round 3: positive.
  User review R1–R4 match the concept: 1180px content width with matching
  `ProjectCard` `sizes`, the coloured brand mark tile (`--gradient-brand-mark`),
  a static timeline line with dot and card fly-in (staggered, reduced motion
  respected), and header/footer rows whose max width includes the page
  padding, so they align with the section content. Unit tests (1156/1156),
  lint and build pass. Round 2: positive.
  Every `scrollBehavior` result now has an explicit `behavior` (smooth only
  between two section routes, `'instant'` on first load and to/from legal
  pages), and the Inter licence ships once as `app/public/fonts/Inter-OFL.txt`
  (equal to upstream). Unit tests (1129/1129), lint and build pass. Round 1:
  findings — saved-position and legal-page scrolls ran smoothly over the page.
  The rest (section routes, scroll spy, app bar and mobile menu, sections,
  tokens, the 3 newest CV entries, SEO) matched the concept and design.
* [Review for Fix canonical domain mismatch and legacy 404s reported by Google Search Console](MS-22-review.md) -
  Round 1: positive. History routing with trailing-slash paths, the
  per-route HTML plugin (verified output, build fails on collision or a
  missing tag), `/impressum`/`/datenschutz` redirect pages, the `#/`
  translation incl. the cross-origin fix, apex-only canonicals/sitemap and
  the MS-20 section URL sync match the concept. Unit tests (1351/1351), lint
  and build pass. Two non-blocking notes (stale test comment, `join` vs
  `resolve` for `outDir`).
* [Review for AHG Kompass Project Entry](MS-23-review.md) -
  Round 2: positive. The website link to compass.adlerhealthgrowth.com
  requested in user review round 1 (revised D2, existing
  `projectLinkTextWebsite` key, filled button, new tab) is in concept, data
  and tests; the no-link tests were replaced by link tests. Round 1 results
  (first entry id 4, texts with no person named, chips, images) still hold.
  Unit tests (1434/1434), lint and build pass. The round 1 row-gap note no
  longer applies.
* [Review for Styling Improvements](MS-24-review.md) -
  Round 5: positive. RR4-1 verified: the CV timeline fly-in
  (`useTimelineAnimation`, `--delay`, `isVisible`, `timeline-entry--visible`)
  is fully removed, the timeline renders statically and only PeekCollapse
  animates; logo, hero and brand animations are unaffected. Rounds 1–4
  (pill header, peek lists, type scale, 1120px width, card paddings,
  project card grid, 16px card radius) still hold. Unit tests (1684/1684),
  lint and build pass.

When a feature requires a durable architecture decision, add a concise
Markdown concept document here, list it in this section, and record the
decision in [log.md](log.md).
