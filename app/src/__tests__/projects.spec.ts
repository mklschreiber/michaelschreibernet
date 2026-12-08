/**
 * Testing concept — MS-23 AHG Kompass project entry (projects data module)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-23
 * Architecture: docs/architecture/MS-23-ahg-kompass-entry.md.
 * Test concept: docs/architecture/MS-23-tests.md.
 *
 * - Data level (`projects.json`): AHG Kompass is the first element (AC-2,
 *   D1) with id 4 and equals the Interfaces object of the concept: keys, the
 *   four technologies in D3 order, the one website link (D2) and the three
 *   images in the order phone, tablet, MacBook (D4). Older position-based
 *   cases look entries up by id or use the shifted index (D9).
 * - Asset level (Node `fs`): the existing data-driven variant tests pick up
 *   the three new bases (18 files incl. the upscaled 1600/1920, D5). New
 *   cases check the committed unsuffixed 1408px originals (D7). The MS-14
 *   ">1920 px originals" case stays scoped to the myStandby bases.
 * - i18n level: the five new keys have the exact de/en texts from D8. Exact
 *   equality also guards that the descriptions name no person.
 * - Page level (Vue Test Utils): the first card on `ProjectsSection` is
 *   AHG Kompass (AC-1, AC-2) with its localized title and exact description,
 *   the four chips, exactly one filled website link opening in a new tab
 *   (en/de link text) and the three images with width-suffixed
 *   variants and localized alt texts.
 */
/**
 * Testing concept — MS-14 myStandby - New Marketing Images (projects data module)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-14
 * Architecture: docs/architecture/MS-14-mystandby-new-images.md.
 * Test concept: docs/architecture/MS-14-tests.md.
 *
 * - Data level (`projects.json`): the myStandby entry (id 1) lists exactly
 *   Desk, Bedroom, Kitchen first (AC-1 to AC-3) and the three old screenshots
 *   behind them in their old order (AC-4, D1).
 * - Asset level (Node `fs`): the existing data-driven variant tests pick up the
 *   three new bases (existence + real pixel width, AC-5). New cases check the
 *   committed unsuffixed originals (D4).
 * - i18n level: the three new alt keys have the exact de/en texts from D6.
 * - Page level (Vue Test Utils): the myStandby card on `ProjectsSection`
 *   (first card until MS-23, second card since)
 *   renders six images whose `src` follow the data order, the first image
 *   carries the localized Desk alt text.
 */
/**
 * Testing concept — MS-1 myStandby - LandingPage (projects data module)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-1
 * Architecture: docs/architecture/MS-1-mystandby-landingpage.md.
 * Test concept: docs/architecture/MS-1-tests.md.
 *
 * - Data level (`projects.json`): the new entry exists (AC-1), is the second
 *   element (D2), carries the description key (AC-2), the website link first
 *   and the GitHub link second (AC-3, AC-4, D1), and the tech tags from D3.
 *   The existing entries keep their URLs after the `link` → `links` migration
 *   and no entry still uses the removed `link`/`linkTextKey` fields.
 * - Asset level (Node `fs` on `app/public/`): for every image `base` of every
 *   project, all six width variants exist and each JPEG really has the pixel
 *   width named in its suffix (AC-5). This also guards future entries.
 * - i18n level: every `titleKey`, `descriptionKey`, link `textKey` and image
 *   `altKey` used in `projects.json` resolves to a non-empty string in both
 *   `de` and `en`; the new texts match the concept (D3, D4).
 * - Page level (Vue Test Utils): `ProjectsSection` renders the new card as
 *   the second card (third since MS-23) with its localized title,
 *   description and both links.
 */
import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import ProjectsSection from '@/components/sections/ProjectsSection.vue'
import projectsData from '@/data/projects.json'
import de from '@/i18n/locales/de'
import en from '@/i18n/locales/en'
import type { MessageSchema } from '@/i18n/types'
import type { Project } from '@/types/project'

const projects = projectsData as Project[]

const MY_STANDBY_IMAGES = [
  { base: '/mystandby_desk', altKey: 'projects.screenshotMyStandbyDeskAlt' },
  { base: '/mystandby_bedroom', altKey: 'projects.screenshotMyStandbyBedroomAlt' },
  { base: '/mystandby_kitchen', altKey: 'projects.screenshotMyStandbyKitchenAlt' },
  { base: '/mystandby_1_phone', altKey: 'projects.screenshotMyStandbyLockScreenAlt' },
  { base: '/mystandby_2_phone', altKey: 'projects.screenshotMyStandbyCalendarAlt' },
  { base: '/mystandby_3_phone', altKey: 'projects.screenshotMyStandbyLockScreenCloseUpAlt' },
]
const NEW_MY_STANDBY_BASES = ['/mystandby_desk', '/mystandby_bedroom', '/mystandby_kitchen']

const myStandby = projects.find((project) => project.id === 1)
const michaelSchreiberNet = projects.find((project) => project.id === 2)

const LANDING_PAGE_TITLE_KEY = 'projects.projectTitleMyStandbyLandingPage'
const WEBSITE_URL = 'https://www.mystandby.app'
const GITHUB_URL = 'https://github.com/mklschreiber/myStandby-LandingPage'
const IMAGE_WIDTHS = [320, 640, 960, 1280, 1600, 1920]

const landingPage = projects.find((project) => project.titleKey === LANDING_PAGE_TITLE_KEY)

// jsdom gives import.meta.url an http scheme, so resolve from the module directory.
const publicDir = resolve(__dirname, '../../public')

function publicFile(path: string): string {
  return resolve(publicDir, `.${path}`)
}

/** Reads the pixel width from the first SOF marker of a JPEG file. */
function jpegWidth(file: string): number {
  const bytes = readFileSync(file)
  let offset = 2
  while (offset < bytes.length) {
    const marker = bytes[offset + 1] ?? 0
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
    if (isStartOfFrame) return bytes.readUInt16BE(offset + 7)
    offset += 2 + bytes.readUInt16BE(offset + 2)
  }
  throw new Error(`No SOF marker found in ${file}`)
}

/** Resolves a dotted i18n key such as `projects.projectTitle` in a locale. */
function message(locale: MessageSchema, key: string): unknown {
  return key
    .split('.')
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined,
      locale,
    )
}

const imageVariants = projects.flatMap((project) =>
  (project.images ?? []).flatMap((image) =>
    IMAGE_WIDTHS.map((width) => ({ file: `${image.base}-${width}.jpg`, width })),
  ),
)

const usedKeys = [
  ...new Set(
    projects.flatMap((project) => [
      project.titleKey,
      project.descriptionKey,
      ...(project.links ?? []).map((link) => link.textKey),
      ...(project.images ?? []).map((image) => image.altKey),
    ]),
  ),
]

const keysPerLocale = (['de', 'en'] as const).flatMap((locale) =>
  usedKeys.map((key) => ({ locale, key })),
)

const locales: Record<'de' | 'en', MessageSchema> = { de, en }

describe('projects data — myStandby - LandingPage entry', () => {
  it('contains the myStandby - LandingPage entry', () => {
    expect(landingPage).toBeDefined()
  })

  it('lists the entry third, directly after the myStandby app', () => {
    expect(projects.map((project) => project.titleKey)).toEqual([
      'projects.projectTitleAhgKompass',
      'projects.projectTitle',
      LANDING_PAGE_TITLE_KEY,
      'projects.projectTitleMichaelSchreiberNet',
    ])
  })

  it('uses id 3 without renumbering the existing ids', () => {
    expect(projects.map((project) => project.id)).toEqual([4, 1, 3, 2])
  })

  it('references its short description key', () => {
    expect(landingPage?.descriptionKey).toBe('projects.projectDescriptionMyStandbyLandingPage')
  })

  it('links the website first and the GitHub repository second', () => {
    expect(landingPage?.links).toEqual([
      { url: WEBSITE_URL, textKey: 'projects.projectLinkTextWebsite' },
      { url: GITHUB_URL, textKey: 'projects.projectLinkTextGithub' },
    ])
  })

  it('uses the same tech tags as michaelschreiber.net', () => {
    expect(landingPage?.technologies).toEqual(['Vue.js', 'GitHub CI/CD', 'GitHub Pages'])
  })

  it('shows the MacBook screenshot first and the phone screenshot second', () => {
    expect(landingPage?.images).toEqual([
      {
        base: '/mystandby_landing_macbook',
        altKey: 'projects.screenshotMyStandbyLandingMacbookAlt',
      },
      { base: '/mystandby_landing_phone', altKey: 'projects.screenshotMyStandbyLandingPhoneAlt' },
    ])
  })
})

describe('projects data — links migration', () => {
  it('keeps the Play Store link of the myStandby app', () => {
    expect(myStandby?.links).toEqual([
      {
        url: 'https://play.google.com/store/apps/details?id=io.software_lab.mystandby',
        textKey: 'projects.projectLinkText',
      },
    ])
  })

  it('keeps the GitHub link of michaelschreiber.net', () => {
    expect(michaelSchreiberNet?.links).toEqual([
      {
        url: 'https://github.com/mklschreiber/michaelschreibernet',
        textKey: 'projects.projectLinkTextGithub',
      },
    ])
  })

  it.each(['link', 'linkTextKey'])('no longer uses the removed %s field', (field) => {
    expect(projectsData.flatMap((project) => Object.keys(project))).not.toContain(field)
  })
})

describe('projects data — responsive image variants', () => {
  it.each(imageVariants)('has the variant $file in app/public', ({ file }) => {
    expect(existsSync(publicFile(file))).toBe(true)
  })

  it.each(imageVariants)('scales $file to $width px wide', ({ file, width }) => {
    expect(jpegWidth(publicFile(file))).toBe(width)
  })
})

describe('projects data — i18n keys', () => {
  it.each(keysPerLocale)('resolves $key in $locale', ({ locale, key }) => {
    expect(message(locales[locale], key)).toEqual(expect.stringMatching(/\S/))
  })

  it('uses the untranslated product name as the title in both locales', () => {
    expect([
      de.projects.projectTitleMyStandbyLandingPage,
      en.projects.projectTitleMyStandbyLandingPage,
    ]).toEqual(['myStandby – LandingPage', 'myStandby – LandingPage'])
  })

  it('has the English website link text', () => {
    expect(en.projects.projectLinkTextWebsite).toBe('Visit website')
  })

  it('has the German website link text', () => {
    expect(de.projects.projectLinkTextWebsite).toBe('Website besuchen')
  })

  it('describes the landing page in English', () => {
    expect(en.projects.projectDescriptionMyStandbyLandingPage).toBe(
      'A Vue application serving as the landing page for my app myStandby.',
    )
  })

  it('describes the landing page in German', () => {
    expect(de.projects.projectDescriptionMyStandbyLandingPage).toBe(
      'Eine Vue-Applikation als Landing-Page für meine App myStandby.',
    )
  })
})

function mountPage(locale: 'de' | 'en') {
  const i18n = createI18n<[MessageSchema], 'de' | 'en'>({
    legacy: false,
    locale,
    messages: { de, en },
  })
  return mount(ProjectsSection, {
    global: { plugins: [i18n] },
  })
}

/** The landing page card is the third card (after AHG Kompass and myStandby, MS-23 D9). */
function landingPageCard(locale: 'de' | 'en') {
  return mountPage(locale).findAll('.project-card')[2]
}

describe('ProjectsSection — myStandby - LandingPage card', () => {
  it('renders four project cards', () => {
    expect(mountPage('en').findAll('.project-card')).toHaveLength(4)
  })

  it('shows the landing page title on the third card', () => {
    expect(landingPageCard('en')?.find('h3').text()).toBe('myStandby – LandingPage')
  })

  it('shows the English description on the third card', () => {
    expect(landingPageCard('en')?.text()).toContain(
      'A Vue application serving as the landing page for my app myStandby.',
    )
  })

  it('shows the German description on the third card', () => {
    expect(landingPageCard('de')?.text()).toContain(
      'Eine Vue-Applikation als Landing-Page für meine App myStandby.',
    )
  })

  it('links the website and the GitHub repository on the third card', () => {
    const hrefs = landingPageCard('en')
      ?.findAll('a.project-link')
      .map((link) => link.attributes('href'))

    expect(hrefs).toEqual([WEBSITE_URL, GITHUB_URL])
  })

  it('shows the German link texts on the third card', () => {
    const texts = landingPageCard('de')
      ?.findAll('a.project-link')
      .map((link) => link.text())

    expect(texts).toEqual(['Website besuchen', 'Auf GitHub ansehen'])
  })

  it('renders both screenshots with width-suffixed variants on the third card', () => {
    const sources = landingPageCard('en')
      ?.findAll('img.project-image')
      .map((image) => image.attributes('src'))

    expect(sources).toEqual([
      '/mystandby_landing_macbook-960.jpg',
      '/mystandby_landing_phone-960.jpg',
    ])
  })
})

describe('projects data — myStandby marketing images (MS-14)', () => {
  it('keeps the myStandby app as the second entry, directly after AHG Kompass', () => {
    expect(projects[1]?.id).toBe(1)
  })

  it('lists Desk, Bedroom and Kitchen first, then the old screenshots in their old order', () => {
    expect(myStandby?.images).toEqual(MY_STANDBY_IMAGES)
  })

  it('shows the Desk image first', () => {
    expect(myStandby?.images?.[0]?.base).toBe('/mystandby_desk')
  })

  it('shows the Bedroom image second', () => {
    expect(myStandby?.images?.[1]?.base).toBe('/mystandby_bedroom')
  })

  it('shows the Kitchen image third', () => {
    expect(myStandby?.images?.[2]?.base).toBe('/mystandby_kitchen')
  })

  it('keeps all old screenshots behind the new images', () => {
    expect(myStandby?.images?.slice(3).map((image) => image.base)).toEqual([
      '/mystandby_1_phone',
      '/mystandby_2_phone',
      '/mystandby_3_phone',
    ])
  })

  it.each(NEW_MY_STANDBY_BASES)('commits the unsuffixed original %s.jpg', (base) => {
    expect(existsSync(publicFile(`${base}.jpg`))).toBe(true)
  })

  it.each(NEW_MY_STANDBY_BASES)(
    'keeps the original %s.jpg wider than the largest variant',
    (base) => {
      expect(jpegWidth(publicFile(`${base}.jpg`))).toBeGreaterThan(1920)
    },
  )
})

describe('projects data — myStandby marketing image alt texts (MS-14)', () => {
  it('describes the Desk image in English', () => {
    expect(en.projects.screenshotMyStandbyDeskAlt).toBe(
      'myStandby on a smartphone in a charging stand on a desk, showing a flip clock and a photo stack',
    )
  })

  it('describes the Desk image in German', () => {
    expect(de.projects.screenshotMyStandbyDeskAlt).toBe(
      'myStandby auf einem Smartphone in einer Ladestation auf dem Schreibtisch, mit Klappuhr und Fotostapel',
    )
  })

  it('describes the Bedroom image in English', () => {
    expect(en.projects.screenshotMyStandbyBedroomAlt).toBe(
      'myStandby on a smartphone on a bedside table at night, showing the time and date',
    )
  })

  it('describes the Bedroom image in German', () => {
    expect(de.projects.screenshotMyStandbyBedroomAlt).toBe(
      'myStandby auf einem Smartphone auf dem Nachttisch bei Nacht, mit Uhrzeit und Datum',
    )
  })

  it('describes the Kitchen image in English', () => {
    expect(en.projects.screenshotMyStandbyKitchenAlt).toBe(
      'myStandby on a smartphone in a charging stand on a kitchen counter, showing a photo stack',
    )
  })

  it('describes the Kitchen image in German', () => {
    expect(de.projects.screenshotMyStandbyKitchenAlt).toBe(
      'myStandby auf einem Smartphone in einer Ladestation auf der Küchenarbeitsplatte, mit Fotostapel',
    )
  })
})

/** The myStandby card is the second card (after AHG Kompass, MS-23 D9). */
function myStandbyCard(locale: 'de' | 'en') {
  return mountPage(locale).findAll('.project-card')[1]
}

describe('ProjectsSection — myStandby card with marketing images (MS-14)', () => {
  it('renders the six images in data order on the myStandby card', () => {
    const sources = myStandbyCard('en')
      ?.findAll('img.project-image')
      .map((image) => image.attributes('src'))

    expect(sources).toEqual([
      '/mystandby_desk-960.jpg',
      '/mystandby_bedroom-960.jpg',
      '/mystandby_kitchen-960.jpg',
      '/mystandby_1_phone-960.jpg',
      '/mystandby_2_phone-960.jpg',
      '/mystandby_3_phone-960.jpg',
    ])
  })

  it('shows the English Desk alt text on the first image', () => {
    expect(myStandbyCard('en')?.find('img.project-image').attributes('alt')).toBe(
      en.projects.screenshotMyStandbyDeskAlt,
    )
  })

  it('shows the German Desk alt text on the first image', () => {
    expect(myStandbyCard('de')?.find('img.project-image').attributes('alt')).toBe(
      de.projects.screenshotMyStandbyDeskAlt,
    )
  })

  it('offers width-suffixed variants of the Desk image', () => {
    expect(myStandbyCard('en')?.find('img.project-image').attributes('srcset')).toBe(
      '/mystandby_desk-320.jpg 320w, /mystandby_desk-640.jpg 640w, ' +
        '/mystandby_desk-960.jpg 960w, /mystandby_desk-1280.jpg 1280w, ' +
        '/mystandby_desk-1600.jpg 1600w, /mystandby_desk-1920.jpg 1920w',
    )
  })
})

const AHG_KOMPASS_TITLE_KEY = 'projects.projectTitleAhgKompass'
const AHG_KOMPASS_IMAGE_BASES = ['/ahg_kompass_phone', '/ahg_kompass_tablet', '/ahg_kompass_macbook']
const AHG_KOMPASS_DESCRIPTION_EN =
  'AHG Kompass is an app for Zinzino partners. It gives the partners interactive access to the AHG knowledge: ' +
  'using the Gemini Live API, they talk with the assistant about this knowledge by text or voice.'
const AHG_KOMPASS_DESCRIPTION_DE =
  'AHG Kompass ist eine App für Zinzino-Partner. Sie bietet den Partnern die Möglichkeit, das AHG-Wissen ' +
  'interaktiv abzurufen: Über die Gemini Live API sprechen sie per Text oder Sprache mit dem Assistenten über das Wissen.'

const AHG_KOMPASS_URL = 'https://compass.adlerhealthgrowth.com'

const ahgKompass = projects.find((project) => project.id === 4)

describe('projects data — AHG Kompass entry (MS-23)', () => {
  it('contains the AHG Kompass entry', () => {
    expect(ahgKompass).toBeDefined()
  })

  it('lists AHG Kompass as the first entry', () => {
    expect(projects[0]?.titleKey).toBe(AHG_KOMPASS_TITLE_KEY)
  })

  it('uses the next free id 4 for the first entry', () => {
    expect(projects[0]?.id).toBe(4)
  })

  it('matches the entry from the concept exactly', () => {
    expect(projectsData[0]).toStrictEqual({
      id: 4,
      titleKey: AHG_KOMPASS_TITLE_KEY,
      descriptionKey: 'projects.projectDescriptionAhgKompass',
      technologies: ['Vue.js', 'Gemini Live API', 'Firebase', 'GitHub CI/CD'],
      links: [{ url: AHG_KOMPASS_URL, textKey: 'projects.projectLinkTextWebsite' }],
      images: [
        { base: '/ahg_kompass_phone', altKey: 'projects.screenshotAhgKompassPhoneAlt' },
        { base: '/ahg_kompass_tablet', altKey: 'projects.screenshotAhgKompassTabletAlt' },
        { base: '/ahg_kompass_macbook', altKey: 'projects.screenshotAhgKompassMacbookAlt' },
      ],
    })
  })

  it('lists the technologies in the order Vue.js, Gemini Live API, Firebase, GitHub CI/CD', () => {
    expect(ahgKompass?.technologies).toEqual(['Vue.js', 'Gemini Live API', 'Firebase', 'GitHub CI/CD'])
  })

  it('links only the AHG Kompass website with the existing website link text', () => {
    expect(ahgKompass?.links).toEqual([{ url: AHG_KOMPASS_URL, textKey: 'projects.projectLinkTextWebsite' }])
  })

  it('shows the phone, tablet and MacBook pictures in that order', () => {
    expect(ahgKompass?.images?.map((image) => image.base)).toEqual(AHG_KOMPASS_IMAGE_BASES)
  })

  it.each(AHG_KOMPASS_IMAGE_BASES)('commits the unsuffixed original %s.jpg', (base) => {
    expect(existsSync(publicFile(`${base}.jpg`))).toBe(true)
  })

  it.each(AHG_KOMPASS_IMAGE_BASES)('keeps the original %s.jpg at its source width of 1408 px', (base) => {
    expect(jpegWidth(publicFile(`${base}.jpg`))).toBe(1408)
  })
})

describe('projects data — AHG Kompass texts (MS-23)', () => {
  it('uses the untranslated product name as the title in both locales', () => {
    expect([de.projects.projectTitleAhgKompass, en.projects.projectTitleAhgKompass]).toEqual([
      'AHG Kompass',
      'AHG Kompass',
    ])
  })

  it('describes AHG Kompass in English with only the agreed text (no person named)', () => {
    expect(en.projects.projectDescriptionAhgKompass).toBe(AHG_KOMPASS_DESCRIPTION_EN)
  })

  it('describes AHG Kompass in German with only the agreed text (no person named)', () => {
    expect(de.projects.projectDescriptionAhgKompass).toBe(AHG_KOMPASS_DESCRIPTION_DE)
  })

  it('describes the phone picture in English', () => {
    expect(en.projects.screenshotAhgKompassPhoneAlt).toBe(
      "AHG Kompass on a smartphone: a woman in an armchair asks a question in the chat and reads the assistant's answer",
    )
  })

  it('describes the phone picture in German', () => {
    expect(de.projects.screenshotAhgKompassPhoneAlt).toBe(
      'AHG Kompass auf einem Smartphone: Eine Frau im Sessel stellt im Chat eine Frage und liest die Antwort des Assistenten',
    )
  })

  it('describes the tablet picture in English', () => {
    expect(en.projects.screenshotAhgKompassTabletAlt).toBe(
      'AHG Kompass chat screen on a tablet, held by a woman in an armchair in front of a fireplace',
    )
  })

  it('describes the tablet picture in German', () => {
    expect(de.projects.screenshotAhgKompassTabletAlt).toBe(
      'AHG Kompass-Chat auf einem Tablet, gehalten von einer Frau im Sessel vor einem Kamin',
    )
  })

  it('describes the MacBook picture in English', () => {
    expect(en.projects.screenshotAhgKompassMacbookAlt).toBe(
      'AHG Kompass chat screen in the browser on a MacBook on a wooden desk',
    )
  })

  it('describes the MacBook picture in German', () => {
    expect(de.projects.screenshotAhgKompassMacbookAlt).toBe(
      'AHG Kompass-Chat im Browser auf einem MacBook auf einem Holzschreibtisch',
    )
  })
})

function ahgKompassCard(locale: 'de' | 'en') {
  return mountPage(locale).findAll('.project-card')[0]
}

describe('ProjectsSection — AHG Kompass card (MS-23)', () => {
  it('shows AHG Kompass as the title of the first card', () => {
    expect(ahgKompassCard('en')?.find('h3').text()).toBe('AHG Kompass')
  })

  it('shows exactly the English description on the first card', () => {
    expect(ahgKompassCard('en')?.find('.project-card__description').text()).toBe(AHG_KOMPASS_DESCRIPTION_EN)
  })

  it('shows exactly the German description on the first card', () => {
    expect(ahgKompassCard('de')?.find('.project-card__description').text()).toBe(AHG_KOMPASS_DESCRIPTION_DE)
  })

  it('shows the four technology chips in order on the first card', () => {
    expect(ahgKompassCard('en')?.findAll('.tech-badge').map((badge) => badge.text())).toEqual([
      'Vue.js',
      'Gemini Live API',
      'Firebase',
      'GitHub CI/CD',
    ])
  })

  it('renders exactly one project link on the first card', () => {
    expect(ahgKompassCard('en')?.findAll('a.project-link')).toHaveLength(1)
  })

  it('links the AHG Kompass website on the first card', () => {
    expect(ahgKompassCard('en')?.find('a.project-link').attributes('href')).toBe(AHG_KOMPASS_URL)
  })

  it('opens the website link in a new tab', () => {
    expect(ahgKompassCard('en')?.find('a.project-link').attributes('target')).toBe('_blank')
  })

  it('protects the new tab with noopener noreferrer', () => {
    expect(ahgKompassCard('en')?.find('a.project-link').attributes('rel')).toBe('noopener noreferrer')
  })

  it('styles the only link as the filled button', () => {
    expect(ahgKompassCard('en')?.find('a.project-link').classes()).toContain('project-link--filled')
  })

  it('shows the English website link text on the first card', () => {
    expect(ahgKompassCard('en')?.find('a.project-link').text()).toBe('Visit website')
  })

  it('shows the German website link text on the first card', () => {
    expect(ahgKompassCard('de')?.find('a.project-link').text()).toBe('Website besuchen')
  })

  it('renders the phone, tablet and MacBook images in order on the first card', () => {
    const sources = ahgKompassCard('en')
      ?.findAll('img.project-image')
      .map((image) => image.attributes('src'))

    expect(sources).toEqual([
      '/ahg_kompass_phone-960.jpg',
      '/ahg_kompass_tablet-960.jpg',
      '/ahg_kompass_macbook-960.jpg',
    ])
  })

  it('offers width-suffixed variants of the phone image', () => {
    expect(ahgKompassCard('en')?.find('img.project-image').attributes('srcset')).toBe(
      '/ahg_kompass_phone-320.jpg 320w, /ahg_kompass_phone-640.jpg 640w, ' +
        '/ahg_kompass_phone-960.jpg 960w, /ahg_kompass_phone-1280.jpg 1280w, ' +
        '/ahg_kompass_phone-1600.jpg 1600w, /ahg_kompass_phone-1920.jpg 1920w',
    )
  })

  it('shows the English alt texts in image order', () => {
    expect(ahgKompassCard('en')?.findAll('img.project-image').map((image) => image.attributes('alt'))).toEqual([
      en.projects.screenshotAhgKompassPhoneAlt,
      en.projects.screenshotAhgKompassTabletAlt,
      en.projects.screenshotAhgKompassMacbookAlt,
    ])
  })

  it('shows the German alt texts in image order', () => {
    expect(ahgKompassCard('de')?.findAll('img.project-image').map((image) => image.attributes('alt'))).toEqual([
      de.projects.screenshotAhgKompassPhoneAlt,
      de.projects.screenshotAhgKompassTabletAlt,
      de.projects.screenshotAhgKompassMacbookAlt,
    ])
  })
})
