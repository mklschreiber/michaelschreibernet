---
type: Test Concept
title: Tests for AHG Kompass Project Entry
description: Covers the new first project entry AHG Kompass (id 4, one website link) at data, asset, i18n and page level, and the order/count updates of the existing project tests.
tags: [MS-23, tests]
timestamp: 2026-12-08T08:00:00+01:00
---

## Scope

Tested with Vitest, Vue Test Utils and jsdom. All files are in `app/src/__tests__/`.
Concept: [MS-23-ahg-kompass-entry.md](MS-23-ahg-kompass-entry.md).
No design artifact exists for MS-23.

- **Data level (`projects.spec.ts`, AC-1, AC-2, D1–D4).** AHG Kompass is the
  first element of `projects.json` and has id 4. The raw first element equals
  the Interfaces object of the concept exactly (`toStrictEqual`): title and
  description keys, technologies `Vue.js`, `Gemini Live API`, `Firebase`,
  `GitHub CI/CD` in that order, exactly one link
  (`https://compass.adlerhealthgrowth.com` with the existing
  `projects.projectLinkTextWebsite` text key, D2, revised in user review
  round 1), and the images
  `/ahg_kompass_phone`, `/ahg_kompass_tablet`, `/ahg_kompass_macbook` in that
  order with their alt keys. Separate cases state the order of the chips, the
  link and the image order.
- **Asset level (D5, D7).** The existing data-driven tests pick up the three
  new bases with no change: all 18 width variants exist and each has the
  pixel width in its suffix, including the upscaled 1600/1920 files. New
  cases check that the three unsuffixed originals are committed and are
  1408px wide. The MS-14 case "original wider than 1920px" stays limited to
  the myStandby bases, as the concept requires.
- **i18n level (D8).** The title is `AHG Kompass` in both locales. The en and
  de descriptions and the six alt texts equal the D8 texts exactly. The exact
  match is also the guard that the descriptions name no person (user
  decision): any added name would change the string. The existing
  key-resolution test covers the five new keys in both locales.
- **Page level (`projects.spec.ts`, Vue Test Utils).** On the mounted
  `ProjectsSection`, the first `.project-card` has the `h3` `AHG Kompass`, a
  `.project-card__description` whose text is exactly the en or de
  description, four `.tech-badge`s in D3 order, exactly one `a.project-link`
  (`href` `https://compass.adlerhealthgrowth.com`, `target="_blank"`,
  `rel="noopener noreferrer"`, class `project-link--filled`, text "Visit
  website" in en and "Website besuchen" in de), and three `img.project-image` with `src`
  `/ahg_kompass_{phone,tablet,macbook}-960.jpg` in that order. The phone image
  has the full 320–1920 `srcset`. The alt texts match the en and de messages
  in image order.
- **Updated existing cases (D9).** The new first entry moves every other
  entry down by one. The expectations change; what each case checks stays
  the same:
  - `projects.spec.ts`: the title key order now starts with
    `projectTitleAhgKompass`, so the landing page is "third, directly after
    the myStandby app". The ids are `[4, 1, 3, 2]`. The Play Store and GitHub
    link cases look up the entries by id 1 and id 2 instead of index. The page
    now renders four cards. The `secondCard()` helper is now `landingPageCard()`
    (card index 2), and the case names say "third card". The MS-14 case
    "myStandby is the first entry" becomes "second entry, directly after AHG
    Kompass" (`projects[1].id` is 1). The `firstCard()` helper is now
    `myStandbyCard()` (card index 1).
  - `ProjectsSection.spec.ts`: "renders the cards in data order" expects
    `AHG Kompass`, `myStandby`, `myStandby – LandingPage`,
    `michaelschreiber.net`.

Not tested: `ProjectCard.vue`, `ProjectsSection.vue`, the types, CSS, SEO and
the sitemap. They did not change (D10). `ProjectCard.spec.ts` uses its own
fixture and is not affected.

## Test Cases

| Class / Module | Test Case | Level | Status |
|--------|----------|-------|--------|
| projects.json | contains the AHG Kompass entry (id 4) | Unit | ✅ |
| projects.json | lists AHG Kompass as the first entry | Unit | ✅ |
| projects.json | uses the next free id 4 for the first entry | Unit | ✅ |
| projects.json | first element equals the concept's Interfaces object exactly | Unit | ✅ |
| projects.json | technologies are Vue.js, Gemini Live API, Firebase, GitHub CI/CD in that order | Unit | ✅ |
| projects.json | AHG Kompass links only its website with the `projectLinkTextWebsite` text key | Unit | ✅ |
| projects.json | images are phone, tablet, MacBook in that order | Unit | ✅ |
| app/public | commits each unsuffixed AHG Kompass original (×3) | Unit | ✅ |
| app/public | each AHG Kompass original is 1408 px wide (×3) | Unit | ✅ |
| app/public | all six variants of each new base exist and have their real width (data-driven, 36 cases) | Unit | ✅ |
| i18n | title is `AHG Kompass` in de and en | Unit | ✅ |
| i18n | en description is exactly the D8 text (no person named) | Unit | ✅ |
| i18n | de description is exactly the D8 text (no person named) | Unit | ✅ |
| i18n | phone / tablet / MacBook alt texts in en and de equal D8 (×6) | Unit | ✅ |
| i18n | the five new keys resolve in de and en (data-driven) | Unit | ✅ |
| ProjectsSection | first card title is AHG Kompass | Component | ✅ |
| ProjectsSection | first card shows exactly the en description | Component | ✅ |
| ProjectsSection | first card shows exactly the de description | Component | ✅ |
| ProjectsSection | first card shows the four chips in order | Component | ✅ |
| ProjectsSection | first card renders exactly one project link | Component | ✅ |
| ProjectsSection | the link points to https://compass.adlerhealthgrowth.com | Component | ✅ |
| ProjectsSection | the link opens in a new tab (`target="_blank"`) | Component | ✅ |
| ProjectsSection | the link has `rel="noopener noreferrer"` | Component | ✅ |
| ProjectsSection | the only link has the filled style `project-link--filled` | Component | ✅ |
| ProjectsSection | en link text "Visit website" | Component | ✅ |
| ProjectsSection | de link text "Website besuchen" | Component | ✅ |
| ProjectsSection | first card renders the phone, tablet, MacBook images in order (`-960.jpg`) | Component | ✅ |
| ProjectsSection | phone image offers the 320–1920 width variants in `srcset` | Component | ✅ |
| ProjectsSection | en alt texts in image order | Component | ✅ |
| ProjectsSection | de alt texts in image order | Component | ✅ |
| projects.json (MS-1, updated) | landing page listed third, after myStandby (title key order) | Unit | ✅ |
| projects.json (MS-1, updated) | ids are `[4, 1, 3, 2]`, none renumbered | Unit | ✅ |
| projects.json (MS-1, updated) | Play Store link of myStandby (looked up by id 1) | Unit | ✅ |
| projects.json (MS-1, updated) | GitHub link of michaelschreiber.net (looked up by id 2) | Unit | ✅ |
| ProjectsSection (MS-1, updated) | renders four project cards | Component | ✅ |
| ProjectsSection (MS-1, updated) | landing page card (third card): title, en/de description, links, link texts, screenshots | Component | ✅ |
| projects.json (MS-14, updated) | myStandby is the second entry, after AHG Kompass | Unit | ✅ |
| ProjectsSection (MS-14, updated) | myStandby card (second card): six images in order, en/de Desk alt, Desk `srcset` | Component | ✅ |
| ProjectsSection (MS-20, updated) | renders the cards in data order (AHG Kompass first) | Component | ✅ |

Results: `npm run test:unit -- --run` 26 files, 1434 tests passed;
`npm run lint` clean; `npm run build` (type check and Vite build) passed.

## Untested Areas

- **Visual result (manual check, `npm run dev`).** jsdom does not lay out
  pages or apply scoped CSS. Check by hand that the AHG Kompass card is the
  topmost card in the projects section, the phone picture is first in the
  carousel, the devices are not cut off in the 16:10 `cover` box (D6), the
  lightbox shows the full pictures, and the "Visit website" button opens
  https://compass.adlerhealthgrowth.com in a new tab.
- **Image quality of the upscaled 1600/1920 variants (D5).** Accepted by the
  user. The tests check only that the files exist and have the right width.
- **Absence of a specific name.** The tests do not search for the name of the
  person the app is made for, because that would write the name into the
  repository. The exact-text checks on both descriptions guard this instead.
