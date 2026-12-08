---
type: Architecture Concept
title: AHG Kompass Project Entry
description: Adds "AHG Kompass" as the new first project card (id 4) with a de/en description, the tags Vue.js, Gemini Live API, Firebase and GitHub CI/CD, a website link to compass.adlerhealthgrowth.com, and three sips-generated 320-1920px JPEG width variants of the supplied phone, tablet and MacBook sample pictures.
tags: [MS-23, project-overview, data-modules, i18n, public-assets, tests]
timestamp: 2026-12-08T00:00:00+01:00
status: approved
---

## Story

As a developer, I want my portfolio to list my newest project "AHG Kompass" so
that visitors see my current work. The attached pictures should be used as
sample pictures.

Jira: MS-23 — https://mklschreiber.atlassian.net/browse/MS-23

Description of the application from the issue (German; the name of the
person the app is made for is left out here on purpose, see D8):

> Die Applikation AHG Kompass ist eine App für Zinzino Partner von […].
> Die Applikation bietet den Partnern die Möglichkeit, das AHG-Wissen
> interaktiv abzugreifen. Dazu wird die Gemini Live API genutzt, um über Text
> oder Sprache mit dem Assistenten über das Wissen zu reden.

Acceptance criteria (from Jira):

- AC-1: New entry available on the page (projects section)
- AC-2: Topmost entry in the list

## Current State

- `app/src/data/projects.json` (type `Project`, `app/src/types/project.ts`)
  holds three entries in the order id 1 (myStandby), id 3 (myStandby –
  LandingPage), id 2 (michaelschreiber.net). `ProjectsSection.vue` renders
  them in array order, one `ProjectCard` each. There is no sorting.
- `ProjectCard.vue` (MS-20 layout) shows the images as a horizontal
  scroll-snap carousel. Each image is `width: 84%` (mobile 86%) with
  `aspect-ratio: 16 / 10` and `object-fit: cover`. `src` is
  `${base}-960.jpg`, `srcset` lists `${base}-{320,640,960,1280,1600,1920}.jpg`,
  `sizes` is the constant
  `(max-width: 768px) calc((100vw - 98px) * 0.86), (max-width: 1244px) calc((100vw - 186px) * 0.35), 371px`,
  and the lightbox opens `${base}-1920.jpg`. The links block is rendered only
  when `project.links?.length` is truthy.
- Asset convention (MS-1 D5, MS-14 D3/D4): the unsuffixed original is
  committed in `app/public/` next to six width variants made with
  `sips -s format jpeg -s formatOptions 80 --resampleWidth <w>`, aspect ratio
  kept, no cropping. All existing originals are at least 1920px wide.
- `projects.spec.ts` checks, data-driven for every image `base` of every
  project, that all six variants exist and that each JPEG really has the pixel
  width named in its suffix. It also checks that every used i18n key resolves
  in `de` and `en`. Several older cases assume the current order and count
  (see D9).

The three sources (Jira attachments) are 1408×768 RGB JPEGs (~1.83:1, 72 dpi,
~450 KB each). They are photo-style marketing pictures in the same cosy living
room / study scene and show the AHG Kompass chat screen ("Stelle deine
Frage.") on three devices:

- `advertisement_iphone.jpg`: a woman in an armchair holds a smartphone; the
  chat with a question bubble and the assistant's answer is legible. Bottom
  navigation "Gespräch / Profil / Verwaltung".
- `advertisement_ipad.jpg`: the same woman holds a tablet in front of a
  fireplace; same chat screen, text not legible at this size.
- `advertisement_macbook.jpg`: a woman types on a MacBook on a wooden desk; the
  chat screen is open in a browser window.

## Architecture Decisions

### D1 — New entry: id 4, first element of the array (AC-1, AC-2)

The new object is inserted as the **first element** of `projects.json`. The
card list renders the array order, so this alone makes it the topmost card
(AC-2). No sort field and no component change: a `date`/`order` field would be
new model surface for a single ordering need, and the array order is already
the established, tested ordering mechanism (MS-1 D2).

The id is **4**: the next free number. Existing ids are never renumbered
(MS-1 precedent: id 3 was added without renumbering). The resulting id order
is `[4, 1, 3, 2]`.

### D2 — One website link

*(Revised in user review round 1, 2026-12-08; the first draft had no links.)*

The entry gets exactly one link:

```json
"links": [
  { "url": "https://compass.adlerhealthgrowth.com", "textKey": "projects.projectLinkTextWebsite" }
]
```

- URL: the domain from the user's Jira comment, with `https://` added (all
  link URLs in `projects.json` are absolute, `ProjectLink.url` requires it),
  no trailing slash and no path, like `https://www.mystandby.app`.
- Text key: the existing `projects.projectLinkTextWebsite` ("Visit website" /
  "Website besuchen"), already in `types.ts`, `en.ts` and `de.ts` and used by
  the myStandby – LandingPage entry. No new i18n key.
- `ProjectCard` renders it with no code change: `target="_blank"`,
  `rel="noopener noreferrer"`, the `IconOpenInNew` icon and, as the first (and
  only) link, the filled style `project-link--filled`.

### D3 — Technologies

`"technologies": ["Vue.js", "Gemini Live API", "Firebase", "GitHub CI/CD"]`.

"Gemini Live API" is stated in the issue. Vue.js, Firebase and GitHub CI/CD
were confirmed by the user in the concept review (2026-12-08). Order: the
frontend framework first, like the other entries (`Vue.js` / `Android`
first), then the AI service, the backend platform and the delivery pipeline.
With four chips the positional colours are lilac, sand, rose, lilac
(existing `tagColor` behaviour, no change).

Spellings reuse the existing chips exactly (`Vue.js`, `GitHub CI/CD`), so the
same technology reads the same on every card. "Gemini Live API" and
"Firebase" follow Google's product names.

### D4 — Image file names and order

| # | Source | Committed base |
|---|---|---|
| 1 | `advertisement_iphone.jpg` | `/ahg_kompass_phone` |
| 2 | `advertisement_ipad.jpg` | `/ahg_kompass_tablet` |
| 3 | `advertisement_macbook.jpg` | `/ahg_kompass_macbook` |

Names: the lower-case, underscore project prefix `ahg_kompass_` (like
`mystandby_`) plus the device, using the device words already used for bases
(`page_phone`, `mystandby_landing_phone`, `page_macbook`,
`mystandby_landing_macbook`). "tablet" is the generic counterpart to "phone";
there is no earlier `ipad` base. The names do not clash with existing files.

Order: phone first, because it is the only picture whose chat UI is legible at
the card's slide width (max 371 CSS px), it is the first picture on phones
(carousel index 0) and it shows the voice/text assistant use case best. Then
tablet and MacBook, i.e. ascending device size, which is also the order the
attachments were listed in.

### D5 — Source width 1408px: upscale for the 1600 and 1920 variants

The sources are only 1408px wide, but the convention, `ProjectCard`
(`IMAGE_WIDTHS`, lightbox `-1920.jpg`) and the data-driven variant test all
expect six files with their real pixel width. Options:

- **(a) Upscale with `sips` to 1600 and 1920 (chosen).** Same command as
  MS-1/MS-14, no code or test change, every variant has its real width, the
  lightbox works unchanged. The two upscaled files carry no extra detail and
  cost about 240 + 315 KB each, but browsers only fetch them when the slot
  needs more than 1280 device pixels (the lightbox, or a 768px tablet at 2×),
  where the browser would otherwise upscale the 1280 or 1408 image itself.
  The visible quality is the same as a browser-side upscale.
- (b) Copy the 1408 image under the names `-1600`/`-1920`: the `srcset` width
  descriptors would lie and the real-width test would fail. Rejected.
- (c) Per-image width lists (e.g. a `maxWidth` field in `ProjectImage` and a
  filtered `srcset`/lightbox source): new model and component code for three
  images. Rejected as gold plating; if the user later supplies larger
  originals, only the files are regenerated.

Effect on display: the card slot is at most 371 CSS px wide on desktop
(742–1113 device px at 2×–3×) and at most ~576 CSS px on mobile, so the
downscaled 320–1280 variants cover the card itself in every normal case.

### D6 — 1.83:1 sources in the 16:10 box

The image box is `aspect-ratio: 16 / 10` (1.6:1) with `object-fit: cover` and
the default `object-position: center` (MS-20). A 1.83:1 picture is cropped by
about 12.7% of its width, ~6.4% (≈ 90 source px) on each side, and keeps its
full height. Checked against the three pictures:

- phone: the phone (x ≈ 620–850 of 1408) and the hands stay fully visible;
  only the woman's face at the left edge is cut a little more.
- tablet: the tablet (x ≈ 650–970) stays fully visible.
- MacBook: the laptop (x ≈ 490–1025) stays fully visible; the succulent at the
  right edge is cut partly.

Nothing important is lost, and the lightbox shows the full uncropped picture.
So: **no crop of the files, no per-image `object-position`, no CSS change.**
The ~1.79:1 myStandby photos (MS-14) are displayed the same way.

### D7 — Generation and commit of originals

The originals are committed unchanged (byte copies of the attachments, renamed
per D4), next to 18 variants. This follows MS-14 D4: originals are the
regeneration source and are never referenced by a URL. Here they are only
~450 KB each.

Run from the repository root (`S` is the folder with the downloaded Jira
attachments):

```sh
S=/private/tmp/claude-501/s/690287253758/scratchpad/ms23
cd app/public
cp "$S/advertisement_iphone.jpg"  ahg_kompass_phone.jpg
cp "$S/advertisement_ipad.jpg"    ahg_kompass_tablet.jpg
cp "$S/advertisement_macbook.jpg" ahg_kompass_macbook.jpg
for name in ahg_kompass_phone ahg_kompass_tablet ahg_kompass_macbook; do
  for w in 320 640 960 1280 1600 1920; do
    sips -s format jpeg -s formatOptions 80 --resampleWidth "$w" "$name.jpg" --out "$name-$w.jpg"
  done
done
```

`sips --resampleWidth` upscales when the target is wider than the source, so
the same loop produces the 1600 and 1920 files (D5). Expected result: 21 new
files. A dry run of this exact command gave (height px / file size; check
with `sips -g pixelWidth -g pixelHeight ahg_kompass_*`):

| Width | phone | tablet | macbook |
|---|---|---|---|
| original 1408 | 768 / 449 KB | 768 / 444 KB | 768 / 456 KB |
| 320 | 174 / 22 KB | 174 / 23 KB | 174 / 23 KB |
| 640 | 349 / 58 KB | 349 / 63 KB | 349 / 61 KB |
| 960 | 523 / 108 KB | 523 / 112 KB | 523 / 110 KB |
| 1280 | 698 / 174 KB | 698 / 173 KB | 698 / 171 KB |
| 1600 (upscaled) | 872 / 244 KB | 872 / 240 KB | 872 / 241 KB |
| 1920 (upscaled) | 1047 / 318 KB | 1047 / 315 KB | 1047 / 315 KB |

No WebP/AVIF, no `<picture>` (MS-14 D3 reasoning applies unchanged).

### D8 — i18n texts

Five new keys in `projects`. Title and description follow the
`projectTitle<Name>` / `projectDescription<Name>` pattern of the newer entries,
the alt keys follow the `screenshot<Project><Device>Alt` pattern
(`screenshotMyStandbyLandingPhoneAlt`).

| Key | en | de |
|---|---|---|
| `projectTitleAhgKompass` | `AHG Kompass` | `AHG Kompass` |
| `projectDescriptionAhgKompass` | `AHG Kompass is an app for Zinzino partners. It gives the partners interactive access to the AHG knowledge: using the Gemini Live API, they talk with the assistant about this knowledge by text or voice.` | `AHG Kompass ist eine App für Zinzino-Partner. Sie bietet den Partnern die Möglichkeit, das AHG-Wissen interaktiv abzurufen: Über die Gemini Live API sprechen sie per Text oder Sprache mit dem Assistenten über das Wissen.` |
| `screenshotAhgKompassPhoneAlt` | `AHG Kompass on a smartphone: a woman in an armchair asks a question in the chat and reads the assistant's answer` | `AHG Kompass auf einem Smartphone: Eine Frau im Sessel stellt im Chat eine Frage und liest die Antwort des Assistenten` |
| `screenshotAhgKompassTabletAlt` | `AHG Kompass chat screen on a tablet, held by a woman in an armchair in front of a fireplace` | `AHG Kompass-Chat auf einem Tablet, gehalten von einer Frau im Sessel vor einem Kamin` |
| `screenshotAhgKompassMacbookAlt` | `AHG Kompass chat screen in the browser on a MacBook on a wooden desk` | `AHG Kompass-Chat im Browser auf einem MacBook auf einem Holzschreibtisch` |

Notes on the texts:

- The title is the product name and is not translated (like
  `myStandby – LandingPage`).
- The DE description keeps the wording of the issue, with four edits: the
  person the app is made for is **not named** (user decision, 2026-12-08: the
  name must not be published; it is also left out of this concept), the
  repeated "Die Applikation" becomes "Sie", "Zinzino Partner" gets the German
  compound hyphen ("Zinzino-Partner"), and the colloquial "abgreifen" becomes
  "abrufen". The EN text is a faithful translation of it. Both end with a
  period like the other newer descriptions.
- "AHG" is kept as an unexplained abbreviation because the issue does not
  expand it.

The link text reuses `projectLinkTextWebsite` (D2); it is not a new key.

Placement (same position in `types.ts`, `en.ts`, `de.ts`):
`projectTitleAhgKompass` and `projectDescriptionAhgKompass` directly after
`subtitle` (first card, first keys); the three alt keys directly before
`galleryLabel`, in the order phone, tablet, MacBook. All five are `string` in
`MessageSchema` (`app/src/i18n/types.ts`).

### D9 — Effect on existing tests

The new entry intentionally changes order and count, so these existing cases
must be updated by the Developer/Tester (assertion intent kept, expectations
adjusted):

| File | Case | Change |
|---|---|---|
| `projects.spec.ts` | `lists the entry second, directly after the myStandby app` | Expected titleKeys become `[projectTitleAhgKompass, projectTitle, LANDING_PAGE_TITLE_KEY, projectTitleMichaelSchreiberNet]`; rename to "third, directly after the myStandby app". |
| `projects.spec.ts` | `uses id 3 without renumbering the existing ids` | `[1, 3, 2]` → `[4, 1, 3, 2]`. |
| `projects.spec.ts` | `keeps the Play Store link of the myStandby app` | `projects[0]` → look up by id 1 (`myStandby`), so the case no longer depends on position. |
| `projects.spec.ts` | `keeps the GitHub link of michaelschreiber.net` | `projects[2]` → look up by id 2. |
| `projects.spec.ts` | `renders three project cards` | 3 → 4. |
| `projects.spec.ts` | `secondCard()` helper and its cases (landing page card) | Card index 1 → 2 (rename helper to e.g. `landingPageCard`). |
| `projects.spec.ts` | MS-14 `keeps the myStandby app as the first entry` | Becomes "second entry, directly after AHG Kompass": `projects[1]?.id` is 1. |
| `projects.spec.ts` | MS-14 `firstCard()` helper and its cases | Card index 0 → 1 (rename helper to e.g. `myStandbyCard`). |
| `ProjectsSection.spec.ts` | `renders the cards in data order` | Expected titles `['AHG Kompass', 'myStandby', 'myStandby – LandingPage', 'michaelschreiber.net']`. |

Unchanged and automatically extended: the data-driven variant tests (18 new
files, real widths incl. the upscaled 1600/1920), the i18n key-resolution test
(5 new keys), `renders one card per project`. `ProjectCard.spec.ts` uses its
own fixture and is not affected. The MS-14 test that originals are wider than
1920px is scoped to the myStandby bases and stays valid; it must **not** be
extended to the AHG Kompass bases (their originals are 1408px, D5).

### D10 — Out of scope

- `sitemap.xml`, `robots.txt`, `staticPages.ts`, `index.html` meta/JSON-LD:
  the sitemap lists only `/`, `/imprint/`, `/privacy/` (MS-22), and project
  cards are not separate pages. The meta description "Projekte wie
  myStandby, …" stays valid and is guarded by `seo.spec.ts`; changing it to
  name AHG Kompass is not asked for.
- No change to `Project`/`ProjectImage` types, `ProjectCard.vue`,
  `ProjectsSection.vue`, CSS, `IMAGE_WIDTHS` or `IMAGE_SIZES`.
- The existing outdated myStandby description (MS-1 D6, MS-14 D7) is not
  touched.

## Affected Components

| File | Change |
|---|---|
| `app/public/ahg_kompass_phone{,-320,-640,-960,-1280,-1600,-1920}.jpg` | New (D4, D5, D7). |
| `app/public/ahg_kompass_tablet{,-320,-640,-960,-1280,-1600,-1920}.jpg` | New (D4, D5, D7). |
| `app/public/ahg_kompass_macbook{,-320,-640,-960,-1280,-1600,-1920}.jpg` | New (D4, D5, D7). |
| `app/src/data/projects.json` | New first element, id 4, with one website link (D1–D4). |
| `app/src/i18n/types.ts` | 5 new `string` keys in `projects` (D8). |
| `app/src/i18n/locales/en.ts`, `de.ts` | 5 new keys with the D8 texts. |
| `app/src/__tests__/projects.spec.ts` | Order/count/index updates (D9) and new AHG Kompass cases (Testing Notes). |
| `app/src/__tests__/ProjectsSection.spec.ts` | Card order expectation (D9). |

## Data Flow

```
Jira attachments ──cp + sips (q80, 320..1920; 1600/1920 upscaled)──>
  app/public/ahg_kompass_{phone,tablet,macbook}[-w].jpg

projects.json [ {id 4 AHG Kompass}, {id 1}, {id 3}, {id 2} ]
        │ ProjectsSection (v-for, array order)
        ▼
  ProjectCard #1: h3 t(projectTitleAhgKompass)
                  carousel: phone, tablet, macbook (16:10, cover, center)
                  description t(projectDescriptionAhgKompass)
                  chips Vue.js, Gemini Live API, Firebase, GitHub CI/CD
                  link "Visit website" / "Website besuchen"
                    → https://compass.adlerhealthgrowth.com (new tab)
        │ img src=base-960.jpg srcset=base-{320..1920}.jpg sizes=IMAGE_SIZES
        └─ lightbox: base-1920.jpg (upscaled, full uncropped picture)
```

## Interfaces

No type changes. New first element of `app/src/data/projects.json` (all other
entries unchanged, in their current order after it):

```json
{
  "id": 4,
  "titleKey": "projects.projectTitleAhgKompass",
  "descriptionKey": "projects.projectDescriptionAhgKompass",
  "technologies": ["Vue.js", "Gemini Live API", "Firebase", "GitHub CI/CD"],
  "links": [
    { "url": "https://compass.adlerhealthgrowth.com", "textKey": "projects.projectLinkTextWebsite" }
  ],
  "images": [
    { "base": "/ahg_kompass_phone", "altKey": "projects.screenshotAhgKompassPhoneAlt" },
    { "base": "/ahg_kompass_tablet", "altKey": "projects.screenshotAhgKompassTabletAlt" },
    { "base": "/ahg_kompass_macbook", "altKey": "projects.screenshotAhgKompassMacbookAlt" }
  ]
}
```

i18n: the 5 keys and texts from D8.

## Testing Notes

Suggestions for the Tester, who owns the test concept.

- Update the order/count dependent cases listed in D9.
- New cases in `projects.spec.ts`:
  - The first element of `projects.json` equals the Interfaces object
    (id 4, keys, the four technologies in D3 order, the one link from D2, the three images
    in order phone, tablet, MacBook) — AC-1/AC-2 at data level.
  - The five en/de texts equal D8 exactly.
  - The three unsuffixed originals exist and are 1408px wide (D7).
  - Page level: the first `.project-card` in `ProjectsSection` has the title
    "AHG Kompass", the localized description (de and en, neither containing
    a person's name), four
    `.tech-badge`s in D3 order, and three
    `img.project-image` with `src` `/ahg_kompass_phone-960.jpg`,
    `/ahg_kompass_tablet-960.jpg`, `/ahg_kompass_macbook-960.jpg` and the
    localized phone alt text on the first image.
  - Page level, link (same checks as the existing link tests in
    `ProjectCard.spec.ts` / the landing page card): the first card has
    exactly one `a.project-link` with `href`
    `https://compass.adlerhealthgrowth.com`, `target="_blank"`,
    `rel="noopener noreferrer"`, class `project-link--filled`, and the text
    "Visit website" (en) / "Website besuchen" (de).
- Manual check (`npm run dev`): the AHG Kompass card is the topmost card in
  the projects section, the phone picture is first in the carousel, the
  devices are not cut off in the 16:10 box, the lightbox shows the full
  pictures, and the "Visit website" button opens
  https://compass.adlerhealthgrowth.com in a new tab.

## Open Questions

None. All questions were resolved with the user on 2026-12-08:

1. Technologies: `["Vue.js", "Gemini Live API", "Firebase", "GitHub CI/CD"]`
   (D3).
2. Links: first answered "none"; revised in user review round 1 to one
   website link to `https://compass.adlerhealthgrowth.com` (D2).
3. Image resolution: no larger originals exist; upscaling the 1600/1920
   variants with `sips` is accepted; D5 stays.
4. The name of the person the app is made for is not published; both
   descriptions only say "an app for Zinzino partners" (D8).
