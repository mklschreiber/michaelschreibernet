/**
 * Testing concept — MS-20 Redesign onepager (global styles, D2, D8, D11)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-20
 * Architecture: docs/architecture/MS-20-redesign-onepager.md (D2, D8, D11).
 * Test concept: docs/architecture/MS-20-tests.md.
 *
 * Source level: Vitest does not process CSS (and `?raw` CSS imports are
 * empty), so `base.css`, `variables.css`, `fonts.css` and `main.ts` are read
 * from disk. The scroll contract of AC-2 lives in CSS, not in the router:
 * sections keep `scroll-margin-top: var(--nav-height)`, `--nav-height` is
 * 80px / 72px on mobile, `html` scrolls smoothly and falls back to `auto`
 * under `prefers-reduced-motion`. Also: the global focus ring, the shared
 * `.section` / `.card` classes, self-hosted Inter (no Google Fonts request,
 * licence shipped at `public/fonts/Inter-OFL.txt`)
 * and the style import order in `main.ts`. Visual results need the manual
 * browser checks listed in MS-20-tests.md.
 *
 * MS-24 (docs/architecture/MS-24-styling-improvements.md D4, D6, D7; test
 * concept docs/architecture/MS-24-tests.md): `scroll-margin-top: 0` (the
 * floating header overlays the section padding), section padding 112px
 * (mobile 96px with the 16px page padding token), every type-style variable
 * one step smaller, and the new `--font-field` / `--font-button` that keep the
 * contact form buttons at their MS-20 size. `--nav-height` 80/72px stay.
 * Round 2 (RR2-1 to RR2-3): content width 1120px, `--spacing-card` 28px, new
 * `--spacing-card-compact` 20px, `--font-field` 16/24 and `--font-headline-sm`.
 * Round 3 (RR3-1): `.card` uses the header bar's `--radius-lg` (16px) on
 * every width (no mobile radius override), `--radius-xl` is no longer defined
 * and no source file under `app/src` (tests excluded) references it.
 */
import { describe, expect, it } from 'vitest'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const srcDir = resolve(__dirname, '..')
const read = (path: string) => readFileSync(resolve(srcDir, path), 'utf8')

const baseCss = read('assets/styles/base.css')
const variablesCss = read('assets/styles/variables.css')
const fontsCss = read('assets/styles/fonts.css')
const mainTs = read('main.ts')

/** Body of the first top-level block that starts with `prelude {`, nested braces included. */
function block(source: string, prelude: string): string {
  const start = source.indexOf(`${prelude} {`)
  if (start === -1) return ''
  const open = source.indexOf('{', start)
  let depth = 0
  let end = open
  do {
    if (source[end] === '{') depth++
    if (source[end] === '}') depth--
    end++
  } while (depth > 0 && end < source.length)
  return source.slice(open + 1, end - 1)
}

const reducedMotion = block(baseCss, '@media (prefers-reduced-motion: reduce)')
const mobileVariables = block(variablesCss, '@media (max-width: 768px)')

describe('scroll offset and behaviour (AC-2, D2, D11)', () => {
  it('lets section scroll targets land at the viewport top under the floating header (MS-24 D4)', () => {
    expect(block(baseCss, '.section')).toMatch(/scroll-margin-top:\s*0;/)
  })

  it('defines the desktop header height as 80px', () => {
    expect(block(variablesCss, ':root')).toMatch(/--nav-height:\s*80px;/)
  })

  it('reduces the header height to 72px on mobile', () => {
    expect(mobileVariables).toMatch(/--nav-height:\s*72px;/)
  })

  it('scrolls the page smoothly', () => {
    expect(block(baseCss, 'html')).toMatch(/scroll-behavior:\s*smooth;/)
  })

  it('scrolls without animation under prefers-reduced-motion', () => {
    expect(reducedMotion).toMatch(/html\s*\{\s*scroll-behavior:\s*auto;\s*\}/)
  })

  it('shortens all animations and transitions under prefers-reduced-motion', () => {
    expect(reducedMotion).toMatch(
      /animation-duration:\s*0\.01ms !important;[\s\S]*transition-duration:\s*0\.01ms !important;/,
    )
  })
})

describe('shared design classes (D8)', () => {
  it('draws the focus ring 3px solid primary with 3px offset', () => {
    expect(block(baseCss, ':focus-visible')).toMatch(
      /outline:\s*3px solid var\(--color-primary\);\s*outline-offset:\s*3px;/,
    )
  })

  it('switches the focus ring to the footer text colour inside the footer', () => {
    expect(block(baseCss, '.app-footer :focus-visible')).toMatch(/outline-color:\s*var\(--color-on-footer\);/)
  })

  it('limits section content to the content max width', () => {
    expect(block(baseCss, '.section__inner')).toMatch(/max-width:\s*var\(--container-max-width\);/)
  })

  it('sets the content max width to 1120px (MS-24 RR2-1)', () => {
    expect(block(variablesCss, ':root')).toMatch(/--container-max-width:\s*1120px;/)
  })

  it('sets the card padding to 28px and the compact card padding to 20px (MS-24 RR2-2)', () => {
    expect(block(variablesCss, ':root')).toMatch(/--spacing-card:\s*28px;[\s\S]*--spacing-card-compact:\s*20px;/)
  })

  it('sets the page padding to 32px on desktop', () => {
    expect(block(variablesCss, ':root')).toMatch(/--page-padding-inline:\s*32px;/)
  })

  it('reduces the page padding to 16px on mobile (MS-24 D7)', () => {
    expect(mobileVariables).toMatch(/--page-padding-inline:\s*16px;/)
  })

  it('keeps the old brand gradient as --gradient-brand-mark for the header tile (R2)', () => {
    expect(block(variablesCss, ':root')).toMatch(
      /--gradient-brand-mark:\s*linear-gradient\(135deg, #4f46e5 0%, #7c3aed 55%, #06b6d4 100%\);/,
    )
  })

  it('defines no plain --gradient-brand token any more (R2)', () => {
    expect(variablesCss).not.toMatch(/--gradient-brand:/)
  })

  it('gives cards the gradient border', () => {
    expect(block(baseCss, '.card')).toMatch(/var\(--gradient-border\) border-box;/)
  })

  it('maps the primary colour token', () => {
    expect(block(variablesCss, ':root')).toMatch(/--color-primary:\s*#4338ca;/i)
  })
})

describe('self-hosted Inter font (D8)', () => {
  it('declares Inter with font-display swap', () => {
    expect(block(fontsCss, '@font-face')).toMatch(/font-family:\s*['"]?Inter['"]?;[\s\S]*font-display:\s*swap;/)
  })

  it('loads the font from the bundled woff2 file', () => {
    expect(fontsCss).toContain('inter-latin-wght-normal.woff2')
  })

  it('ships the bundled font file', () => {
    expect(existsSync(resolve(srcDir, 'assets/fonts/inter-latin-wght-normal.woff2'))).toBe(true)
  })

  it('ships the Inter licence text in public/fonts', () => {
    expect(existsSync(resolve(srcDir, '../public/fonts/Inter-OFL.txt'))).toBe(true)
  })

  it('no longer keeps the licence next to the font source', () => {
    expect(existsSync(resolve(srcDir, 'assets/fonts/OFL.txt'))).toBe(false)
  })

  it('points to the licence file from fonts.css', () => {
    expect(fontsCss).toContain('public/fonts/Inter-OFL.txt')
  })

  it('does not request Google Fonts', () => {
    expect(`${fontsCss}\n${baseCss}\n${variablesCss}`).not.toMatch(/fonts\.(googleapis|gstatic)\.com/)
  })

  it('uses Inter as the base font family', () => {
    expect(variablesCss).toMatch(/--font-family-base:\s*Inter,/)
  })
})

describe('style imports in main.ts (D8)', () => {
  it('imports fonts, variables and base styles in this order', () => {
    const order = ['fonts.css', 'variables.css', 'base.css'].map((file) => mainTs.indexOf(`styles/${file}`))

    expect([order.every((index) => index > -1), [...order].sort((a, b) => a - b)]).toEqual([true, order])
  })
})

describe('section spacing (MS-24 D7)', () => {
  const mobileBase = block(baseCss, '@media (max-width: 768px)')

  it('pads sections with 112px block and the page padding token inline', () => {
    expect(block(baseCss, '.section')).toMatch(/padding:\s*112px var\(--page-padding-inline\);/)
  })

  it('pads sections with 96px block on mobile', () => {
    expect(block(mobileBase, '.section')).toMatch(/padding:\s*96px var\(--page-padding-inline\);/)
  })

  it('keeps the section top padding above the floating pill bottom edge (68px desktop, 64px mobile)', () => {
    const desktop = Number(/padding:\s*(\d+)px/.exec(block(baseCss, '.section'))?.[1])
    const mobile = Number(/padding:\s*(\d+)px/.exec(block(mobileBase, '.section'))?.[1])

    expect([desktop > 68, mobile > 64]).toEqual([true, true])
  })
})

describe('type scale (MS-24 D6)', () => {
  const root = block(variablesCss, ':root')

  it.each([
    ['--font-display-lg', '700 44px/52px'],
    ['--font-display-sm', '700 38px/46px'],
    ['--font-headline-lg', '700 28px/36px'],
    ['--font-headline-md', '700 24px/32px'],
    ['--font-headline-sm', '700 22px/30px'],
    ['--font-title-lg', '600 19px/26px'],
    ['--font-title-md', '500 18px/26px'],
    ['--font-body-lg', '400 19px/28px'],
    ['--font-body-md', '400 18px/26px'],
    ['--font-body-sm', '400 16px/26px'],
    ['--font-label-lg', '600 16px/22px'],
    ['--font-label-md', '500 16px/22px'],
    ['--font-label-sm', '500 15px/22px'],
    ['--font-label-xs', '500 13px/18px'],
  ])('sets %s to %s', (name, value) => {
    expect(root).toContain(`${name}: ${value} var(--font-family-base);`)
  })

  it('sets --font-field to the round-2 field size 400 16px/24px (MS-24 RR2-3)', () => {
    expect(root).toContain('--font-field: 400 16px/24px var(--font-family-base);')
  })

  it('adds --font-button at the MS-20 button size 600 18px/24px', () => {
    expect(root).toContain('--font-button: 600 18px/24px var(--font-family-base);')
  })
})

describe('radius tokens used by the header and cards (MS-24 R1, RR3-1)', () => {
  it('defines --radius-lg as 16px (bar, mobile panel and cards)', () => {
    expect(block(variablesCss, ':root')).toMatch(/--radius-lg:\s*16px;/)
  })

  it('defines --radius-md as 12px (nav and menu links)', () => {
    expect(block(variablesCss, ':root')).toMatch(/--radius-md:\s*12px;/)
  })
})

describe('card radius (MS-24 RR3-1)', () => {
  /** Source files under app/src (tests excluded), relative to app/src. */
  const sourceFiles = (readdirSync(srcDir, { recursive: true }) as string[]).filter(
    (file) => /\.(vue|ts|css)$/.test(file) && !file.startsWith('__tests__'),
  )

  it('rounds .card with --radius-lg like the header bar', () => {
    expect(block(baseCss, '.card')).toMatch(/border-radius:\s*var\(--radius-lg\);/)
  })

  it('sets no card radius in the mobile block', () => {
    expect(block(baseCss, '@media (max-width: 768px)')).not.toMatch(/\.card[^{]*\{[^}]*border-radius/)
  })

  it('no longer defines --radius-xl', () => {
    expect(variablesCss).not.toMatch(/--radius-xl\s*:/)
  })

  it('scans a non-trivial set of source files', () => {
    expect(sourceFiles.length).toBeGreaterThan(20)
  })

  it('references --radius-xl in no source file under app/src', () => {
    expect(sourceFiles.filter((file) => read(file).includes('--radius-xl'))).toEqual([])
  })
})
