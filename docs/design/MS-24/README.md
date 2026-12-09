# Design MS-24 — Styling improvements (one-page concept, updated)

| | |
|---|---|
| Issue | [MS-24 Styling improvements](https://mklschreiber.atlassian.net/browse/MS-24) |
| Artifact | https://claude.ai/artifact/KqEMjbHSR4wEEU3wRonQ7j (title "michaelschreiber.net – One-Page-Konzept") — the same artifact as [MS-20](../MS-20-1/README.md), newer version |
| Artifact version | `1796801299-d210` (refreshed after user review rounds 2 and 3; round-2 version `1796800619-c5c0`; first MS-24 copy: `1796797870-a3dc`; MS-20 copy: `1792713069-9153`) |
| Copied | 2026-12-09 (first copy and refresh) |
| Design system | `michaelschreiber.net` (namespace `michaelschreiber-net`), version `1792569206-7439` ([source](https://claude.ai/code/artifact/7b75e4bb-b496-4f8e-9518-d71fa982d1a9)) → [ds/michaelschreiber-net/tokens.json](ds/michaelschreiber-net/tokens.json) — unchanged since MS-20 |
| Language of texts | German (the app is localized; new strings need an English translation too) |

**Source of truth:** the HTML files and `tokens.json` for every value. The PNGs are for the
overall layout only. The HTML needs the design tool's runtime (`support.js`, not copied) to
render; the PNGs were rendered (headless Chrome, 2×, quantized to 256 colors) from a copy with
the runtime placeholders resolved to the light theme, closed mobile menu and **collapsed**
lists. For the render the hero `100svh` was replaced by 900px (desktop) / 844px (mobile).

**Images:** the design references its images as `/_blob/<id>` (not downloadable). For the PNG
render the logos were replaced with `app/public/logo.svg` and every other image (project
photos, portrait, contact icons) with `app/public/mystandby_desk-960.jpg` — so the contact
icons look wrong in the PNGs; keep the app's existing icons, images and data. `[Bild 2]`,
`[Bild 3]`, `[Projektbild]` and bracketed timeline texts are placeholders.

## Screens

| Board (canvas.json) | Size | Shows | Files |
|---|---|---|---|
| Desktop | 1440 × 4600 | Full one-page layout: floating pill app bar, Home hero under the bar, Projekte (2 cards + 3rd card peeking, "Alle Projekte anzeigen" button), Über mich (profile + timeline with 2 entries + 3rd peeking, "Mehr anzeigen" button), Kontakt, footer | [screens/Main.dc.html](screens/Main.dc.html), [screens/Main.png](screens/Main.png) |
| Mobil (Menü antippen) | 390 × 5000 | Same sections stacked; floating rounded app bar with menu button and dropdown nav inside the bar (interactive) | [screens/Mobile.dc.html](screens/Mobile.dc.html), [screens/Mobile.png](screens/Mobile.png) |

Both boards also have a `dark` prop (dark theme via `.ms-dark`, logos inverted).

## What changed compared to MS-20 (`../MS-20-1/`)

Colors and tokens are unchanged. Changes (desktop / mobile):

### 1. App bar → floating pill (AC "Updated styling of the header (Pill …)")
- **Desktop:** `header` stays sticky, `top: 0`, `z-index: 10`, height 80px, but now has **no
  background and no bottom border** itself. Inside: wrapper `max-width: 1440px; margin: 0 auto;
  padding: 12px 32px` and the **pill**: height 56px, `padding: 0 8px 0 12px`,
  `border-radius: 9999px`, background `color-mix(in srgb, var(--surface) 70%, transparent)`,
  `backdrop-filter: blur(16px) saturate(1.4)`, `border: 1px solid var(--outline-variant)`,
  flex, space-between, gap 24px.
  - Logo image 48px → **40px**; wordmark 24px/32px → **20px/28px** (still with blinking cursor).
  - Nav link (`.navlink`): height 48px → **44px**, padding 0 16px, radius full, font
    18px → **16px**/500; hover primary-container bg / on-primary-container text; active `.on`
    primary text on primary-container. Nav gap 8px.
- **Mobile:** `header` sticky, height 72px, no background. Inside an absolutely positioned
  **rounded panel** `top: 8px; left: 16px; right: 16px; border-radius: 16px; overflow: hidden`,
  same translucent background, blur and 1px outline-variant border. Bar row height 54px,
  `padding: 0 4px 0 16px`. Logo 40px → **32px**. The dropdown nav is now **inside the panel**
  (below the bar row): `border-top: 1px solid var(--outline-variant); padding: 8px`; menu
  links (`.menulink`) height 56px → **48px**, padding 0 16px, `border-radius: 12px`, font
  18px → **16px**/500.
- Sections: `scroll-margin-top` 80px/72px → **0**.

### 2. Hero under the bar
- `#home`: `margin-top: -80px` (mobile `-72px`) so the hero starts behind the floating bar;
  `min-height: max(640px, 100svh)` (was `max(560px, calc(100svh - 80px))`); padding
  144px 32px (mobile 120px 16px).
- New background: `linear-gradient(180deg, color-mix(in srgb, var(--ge) 24%, var(--surface)),
  color-mix(in srgb, var(--ge) 10%, var(--surface)) 60%, var(--surface))` (light blue tint
  from the gradient-end color `--ge`, `#3b8fcf` light / `#7fc0f0` dark).
- Monogram 360px → **300px** (mobile 240 → **200px**); h1 52/60 → **44/52** (mobile 44/52 →
  **38/46**); lead text 22/32 → **19/28**.

### 3. Font sizes (AC "Font is adjusted") — overall one step smaller, more whitespace
| Element | MS-20 desktop | MS-24 desktop | MS-24 mobile |
|---|---|---|---|
| Section h2 (Projekte, Über mich, Kontakt) | 52/60 | **44/52** | **38/46** |
| Section subtitle | 20/28 | **18/26** | see HTML |
| Project card h3 | 28/36 | **24/32** | see HTML |
| Project description | 18/28 | **16/26** | see HTML |
| Project chips | 14/20, h 28 | **13/18**, h 28 | see HTML |
| Project link buttons | 18/24, h 48 | **16/22**, h 48 | see HTML |
| Image placeholder text | 16 | **15** | – |
| Profile name / role | 32/40, 20/28 | **28/36, 18/26** | see HTML |
| Timeline date / title / text | 16/24, 22/28, 18/28 | **15/22, 19/26, 16/26** | see HTML |
| `.chip` (contact chips) | 18 | **16** | **16** |
| Nav link | 18 | **16** | menu link **16** |

Mobile sizes: read them from `screens/Mobile.dc.html` (every inline `font-size`).

### 4. Section spacing / width
- Section padding 64px 32px → **112px 32px** (Kontakt `112px 32px 96px`); mobile 48px 24px →
  **96px 16px** (Kontakt `96px 16px 64px`).
- Content max-width 1312px → **1376px**.

### 5. Expand / collapse of Projekte and Über-mich timeline (AC "only the last 2 elements are shown completely and the 3rd element is shown only partly")
- **Projekte:** the first two project cards render normally. Every card **from the 3rd on**
  is wrapped in one `.peek` container:
  - collapsed: `overflow: hidden; max-height: 150px` (mobile **120px**);
    `mask-image: linear-gradient(#000 35%, transparent)` (fades out);
    `transition: max-height .45s ease`.
  - open (`.peek.open`): `overflow: visible; max-height: 1400px; mask-image: none`.
  - Followed by `.xwrap` (flex, centered, `margin-top: -42px` so the button overlaps the
    faded card; `position: relative; z-index: 1; transition: margin-top .45s ease`;
    `.peek.open + .xwrap { margin-top: 0 }`).
  - Button `.xbtn` (on the dark Projekte gradient): `<button type="button"
    aria-expanded>`, inline-flex, gap 8px, height 48px, padding 0 24px, radius full,
    `border: 1px solid rgba(255,255,255,.8)`, background `rgba(255,255,255,.14)` +
    `backdrop-filter: blur(12px)`, white text, `600 16px/22px Inter`; hover background
    `rgba(255,255,255,.26)`. Icon (Material Symbols, 20px) + label:
    collapsed `expand_more` "**Alle Projekte anzeigen**", expanded `expand_less`
    "**Weniger anzeigen**".
- **Über mich timeline:** the first two timeline entries render normally; entries **from the
  3rd on** are wrapped in `.peek2`:
  - collapsed `max-height: 130px` (mobile **110px**), same mask and transition; open
    `.peek2.open` as above.
  - Followed by a centered button row `margin-top: -10px; position: relative; z-index: 1`
    with `.xbtn.xbtn2` (on the light surface): `border-color: var(--primary)`, background
    `var(--primary-container)`, text `var(--on-primary-container)`, no backdrop filter; hover
    background `var(--surface-container)`. Label collapsed `expand_more` "**Mehr anzeigen**",
    expanded `expand_less` "**Weniger anzeigen**".
  - Mobile: the `.peek2` wrapper is a grid item spanning all columns
    (`grid-column: 1 / -1; display: grid; grid-template-columns: 24px minmax(0,1fr);
    column-gap: 16px`), and so is the button row.
- Both lists start **collapsed**; the two toggles are independent (`expanded`, `expanded2`).
- Labels are German in the design; English translations are needed for the app's `en` locale.

## Refresh after user review round 2 (2026-12-09, version `1796800619-c5c0`)

The user updated the spacing in the design. `canvas.json` and `tokens.json` are unchanged; only
the two screen HTML files changed (PNGs re-rendered). The exact line diffs against the first
MS-24 copy are kept in [screens/Main.round2.diff](screens/Main.round2.diff) and
[screens/Mobile.round2.diff](screens/Mobile.round2.diff) (`<` = old, `>` = new). These values
**supersede** the corresponding values in the sections above.

| Area | Old (first MS-24 copy) | New |
|---|---|---|
| Header (desktop) | pill `border-radius: 9999px`, wrapper max-width 1440px | `border-radius: 16px` (= user review round 1 R1), wrapper max-width **1184px** |
| Nav link (desktop) | radius 9999px | radius **12px** (= R1) |
| Content max-width (Projekte, Über mich, Kontakt) | 1376px | **1120px** |
| Footer inner max-width | 1440px | **1184px** |
| Form fields `.field` (desktop + mobile) | height 56px, padding 0 16px, `400 18px/28px` | height **48px**, padding **0 12px**, `400 16px/24px` |
| Textarea | height 176px, padding 14px 16px | height **144px**, padding **10px 12px** |
| Project card (desktop) | padding 36px; grid `5fr / 7fr`, 4 auto rows, column-gap 48px, row-gap 24px; image spans rows 2–4 | padding **24px**; grid **`1fr / 1fr`**, rows `auto auto`, column-gap **40px**, row-gap **20px**; image in row 2 only; text column is one flex column (gap **16px**) holding description (`max-width: 60ch`), chips, buttons |
| Project card title (desktop) | 24/32 | **22/30** |
| Project images / placeholders (desktop) | `aspect-ratio: 16 / 10` | **`40 / 27`** (width 84% in carousel, 100% single image) |
| Project link buttons (desktop) | height 48px | height **44px** |
| Profile card (desktop) | padding 36px | padding **28px** |
| Timeline cards (desktop) | padding 24px | padding **20px** |
| Contact form card (desktop) | padding 36px | padding **28px** |
| Mobile project cards, profile card, timeline cards, contact form card | padding 24px | padding **20px** |

Everything else (colors, fonts, peek/expand behaviour, hero, section padding) is unchanged.

## Refresh after user review round 3 (2026-12-09, version `1796801299-d210`)

Only `screens/Main.dc.html` changed (diff: [screens/Main.round3.diff](screens/Main.round3.diff);
`Main.png` re-rendered). On **desktop**, the card corner radius is reduced from **28px to 16px**
so it is identical to the header bar (16px): the three project cards (`<article>`), the profile
card (`.card` in Über mich) and the contact form card (`<form class="card">`). Timeline cards
were already 16px. Mobile is unchanged (all cards already 16px).
