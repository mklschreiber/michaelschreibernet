---
type: AI Review
title: Review for AHG Kompass Project Entry
description: Round 2 positive — the website link to compass.adlerhealthgrowth.com from user review round 1 is in concept, data and tests; checks pass.
tags: [MS-23, review]
timestamp: 2026-12-08T07:58:00+01:00
verdict: positive
---

## Round 1 — 2026-12-08T07:45:00+01:00

### Scope

- Concept `MS-23-ahg-kompass-entry.md` (status `approved`, D1–D10) and testing
  concept `MS-23-tests.md`. No design copy exists for MS-23.
- Uncommitted changes on `feature/MS-23-ahg-kompass-entry`:
  `app/src/data/projects.json`, `app/src/i18n/types.ts`,
  `app/src/i18n/locales/en.ts`, `app/src/i18n/locales/de.ts`, 21 new
  `app/public/ahg_kompass_{phone,tablet,macbook}[-320…-1920].jpg` files, and
  the docs updates (`index.md`, `log.md`).
- Tests: `app/src/__tests__/projects.spec.ts` (new MS-23 cases, D9 updates),
  `app/src/__tests__/ProjectsSection.spec.ts` (card order).
- Checks in `app/`: `npm run test:unit -- --run` (26 files, 1429 tests,
  pass), `npm run lint:check` (clean), `npm run build` (`vue-tsc` + Vite,
  pass).

Verified specifically:

- AC-1/AC-2: the new object is the first element of `projects.json` and
  equals the Interfaces object of the concept (id 4, keys, technologies
  `Vue.js`, `Gemini Live API`, `Firebase`, `GitHub CI/CD` in that order, no
  `links` property, images phone/tablet/MacBook). Existing entries unchanged,
  ids `[4, 1, 3, 2]`. `ProjectsSection` renders the array order, so the card
  is the topmost one.
- i18n: five keys added to `MessageSchema` and both locales at the positions
  given in D8; all texts match D8 character for character.
- User decision on the person's name: the name of the person from the Jira
  issue appears nowhere in the changed or new files; the descriptions say only
  "for Zinzino partners" / "für Zinzino-Partner", and the concept quote
  replaces the name with "[…]". The only XMP metadata in the JPEGs is a
  `dc:title` (`advertisement_*`), and the phone screen UI in the picture shows
  no person's name.
- Assets: the three originals are byte-identical to the Jira attachments
  (1408×768). The 18 variants have the width in their suffix and the expected
  heights (174/349/523/698/872/1047), i.e. aspect ratio kept and 1600/1920
  upscaled as accepted by the user (D5).
- Tests: the D9 cases are updated as listed (id-based lookups for the link
  cases, `landingPageCard` index 2, `myStandbyCard` index 1, MS-20 card
  order). New cases cover the exact data object, exact texts, the 1408px
  originals, and the rendered first card (title, exact description, chips,
  no links, image `src`/`srcset`, alt texts in both locales). The MS-14
  "original wider than 1920px" case stays scoped to the myStandby bases. The
  data-driven variant and key-resolution tests pick up the new bases/keys.
  The assertions would fail on a wrong order, a missing/extra link, a
  changed text or a wrong image width.

### Findings

None.

Non-blocking note (no action required, for the user's manual check): D2
states that the empty grid row 4 needs no CSS change. On desktop/tablet
layouts (`> 768px`) `.project-card` keeps `row-gap: var(--spacing-lg)` between
rows 3 and 4 even when no `.project-links` block is rendered. Because the
carousel spans rows 2–4 and is usually taller than the description plus
chips, this is normally invisible; only at mid widths where the text column
is taller than the image can an extra `--spacing-lg` appear below the chips.
The manual check listed in the testing concept ("no empty gap below the
chips") covers this.

### Verdict

positive

## Round 2 — 2026-12-08T07:58:00+01:00

### Scope

- Follows the user's manual review round 1 (Jira comment: add the link to
  compass.adlerhealthgrowth.com).
- Concept `MS-23-ahg-kompass-entry.md` with the revised D2 (one link
  `https://compass.adlerhealthgrowth.com`, existing text key
  `projects.projectLinkTextWebsite`) and its updated Interfaces, Data Flow,
  Testing Notes and Open Questions. The testing concept `MS-23-tests.md` was
  updated to match.
- The whole current uncommitted state on `feature/MS-23-ahg-kompass-entry`:
  `projects.json` (now with `links`), `types.ts`, `en.ts`, `de.ts`, the 21
  `ahg_kompass_*` images (unchanged since round 1), `projects.spec.ts`,
  `ProjectsSection.spec.ts`, `index.md`, `log.md`.
- Checks in `app/`: `npm run test:unit -- --run` (26 files, 1434 tests,
  pass), `npm run lint:check` (clean), `npm run build` (pass).

Verified specifically:

- The first entry of `projects.json` matches the revised Interfaces object
  exactly, including
  `links: [{ url: "https://compass.adlerhealthgrowth.com", textKey: "projects.projectLinkTextWebsite" }]`.
  The URL is absolute and has no trailing slash. The text key already exists
  in `MessageSchema` and both locales ("Visit website" / "Website besuchen"),
  so no new key is needed. `ProjectCard.vue` is unchanged and renders the
  link with `target="_blank"`, `rel="noopener noreferrer"`, the icon and,
  because it is at index 0, `project-link--filled`.
- Everything from round 1 still holds: first position and id 4, chip
  order, texts, images and their widths, the other entries unchanged.
- Tests: the old "no `links` property" and "no links block" cases were
  replaced. `toStrictEqual` on the raw entry now includes the link, and a
  separate data case checks it. On the rendered first card, page-level cases
  check that there is exactly one `a.project-link`, plus its `href`,
  `target`, `rel`, filled class and the en/de text. No stale no-link
  assertion or comment is left in the specs, the concept or the testing
  concept.
- The person's name still appears in none of the changed files. The new
  link is the domain the user asked for in the Jira comment.
- The round 1 note (an extra row gap below the chips because the links row
  was empty) no longer applies: the links block now fills grid row 4.

### Findings

None.

### Verdict

positive
