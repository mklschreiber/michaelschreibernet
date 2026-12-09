/**
 * Testing concept — MS-15 Update Profile (business-card link row), moved from
 * AboutPage.spec.ts to the MS-20 AboutSection
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-15
 * Concept: docs/architecture/MS-15-update-profile.md
 *
 * Component level (Vue Test Utils, jsdom), because the change is static
 * markup plus i18n labels:
 * - Xing is gone: no `a[href*="xing"]` and no "Xing" text in the card.
 * - New phone chip: `tel:+491624337334`, no `target`/`rel` (local handler,
 *   like `mailto:`), label "Telefon" / "Phone" (label, not the number — §5).
 * - New Facebook and Instagram chips: exact href (Instagram with trailing
 *   slash), `target="_blank"`, `rel="noopener noreferrer"`, de and en label.
 * - Link order: Email, Phone, LinkedIn, GitHub, Facebook, Instagram (§4).
 * Icon render contract is covered in icons.spec.ts.
 *
 * Testing concept — MS-20 Redesign onepager (AboutSection, D13, AC-6)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-20
 * Test concept: docs/architecture/MS-20-tests.md.
 * Component level: `#about` labelled by its `h2` "Über mich", the design
 * subtitle, the profile card (`.card`, `h3` name, portrait with explicit
 * 176×176 size), brand-name chip texts, no X chip (open question 1), the
 * full CV timeline (`timelineEntries`, MS-24 D9a) with `h3` employers in the
 * localized texts, and the `aria-hidden` dashed fade-out connector.
 * The MS-20 R3 fly-in animation (stagger `--delay`, visibility observer) was
 * removed by MS-24 user review round 4 (RR4-1); the timeline renders statically:
 * no entry carries a `--delay` style or the `timeline-entry--visible` class,
 * all 8 entries still render, and no `IntersectionObserver` is created.
 *
 * Testing concept — MS-24 Styling improvements (AboutSection peek timeline)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-24
 * Architecture: docs/architecture/MS-24-styling-improvements.md (D9, D9a, D11, U2).
 * Test concept: docs/architecture/MS-24-tests.md.
 *
 * Component level: all 8 CV entries render (U2) in two labelled `ol` lists —
 * 2 entries outside, 6 inside the `PeekCollapse` region `#timeline-more`
 * (second list `start="3"`); the fade connector sits inside the region;
 * `timeline-entry--first` only on the first entry; sides alternate across
 * both lists; tonal toggle with "Mehr anzeigen" / "Show more" and
 * "Weniger anzeigen" / "Show less". With ≤ 2 CV entries (`@/data/timeline`
 * mocked via `vi.doMock` + fresh import) no toggle is rendered and the fade
 * connector follows the single list. Source level: collapsed height
 * 130px / 110px mobile and the -10px toggle offsets.
 * User review round 2 (RR2-2), source level: the profile card padding is
 * `--spacing-card` (28px) / mobile `--spacing-card-compact` (20px).
 */
import { afterEach, describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { createRouter, createMemoryHistory } from 'vue-router'
import type { Component } from 'vue'
import AboutSection from '@/components/sections/AboutSection.vue'
import aboutSectionSource from '@/components/sections/AboutSection.vue?raw'
import PeekCollapse from '@/components/PeekCollapse.vue'
import { timelineEntries } from '@/data/timeline'
import de from '@/i18n/locales/de'
import en from '@/i18n/locales/en'
import type { MessageSchema } from '@/i18n/types'

function createWrapper(locale: 'de' | 'en' = 'de', component: Component = AboutSection) {
  const i18n = createI18n<[MessageSchema], 'de' | 'en'>({
    legacy: false,
    locale,
    messages: { de, en },
  })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/about', component: { template: '<div />' } },
      { path: '/projects', component: { template: '<div />' } },
      { path: '/contact', component: { template: '<div />' } },
      { path: '/imprint', component: { template: '<div />' } },
      { path: '/privacy', component: { template: '<div />' } },
    ],
  })
  return mount(component, { global: { plugins: [i18n, router] } })
}

describe('AboutSection', () => {
  it('renders avatar with profile picture image', () => {
    const wrapper = createWrapper()
    const image = wrapper.find('img.profile-card__portrait')
    expect(image.exists()).toBe(true)
    expect(image.attributes('src')).toBe('/profile-picture.jpeg')
    expect(image.attributes('alt')).toBe('Profilbild von Michael Schreiber')
  })

  it('renders name', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('.profile-card__name').text()).toBe('Michael Schreiber')
  })

  it('renders role', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('.profile-card__role').text()).toBe('Senior Software Engineer')
  })

  it('renders email link with mailto href', () => {
    const wrapper = createWrapper()
    const emailLink = wrapper.find('a[href^="mailto:"]')
    expect(emailLink.exists()).toBe(true)
    expect(emailLink.attributes('href')).toBe('mailto:info@michaelschreiber.net')
  })

  it('renders no Xing link', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('a[href*="xing"]').exists()).toBe(false)
  })

  it('renders no Xing label in the business card', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('.profile-card__chips').text()).not.toMatch(/xing/i)
  })

  it('renders the phone link with the new tel: href and the German label', () => {
    const wrapper = createWrapper()
    const phoneLink = wrapper.find('.profile-card__chips a[href^="tel:"]')
    expect(phoneLink.attributes('href')).toBe('tel:+491624337334')
    expect(phoneLink.text()).toBe('Telefon')
  })

  it('renders the phone link with the English label when locale is en', () => {
    const wrapper = createWrapper('en')
    const phoneLink = wrapper.find('.profile-card__chips a[href="tel:+491624337334"]')
    expect(phoneLink.text()).toBe('Phone')
  })

  it('renders the phone link without target and rel', () => {
    const wrapper = createWrapper()
    const phoneLink = wrapper.find('.profile-card__chips a[href="tel:+491624337334"]')
    expect(phoneLink.attributes()).not.toHaveProperty('target')
    expect(phoneLink.attributes()).not.toHaveProperty('rel')
  })

  it('renders Facebook link with the correct href, target, rel, and localized label', () => {
    const wrapper = createWrapper()
    const facebookLink = wrapper.find('a[href="https://www.facebook.com/mklschreiber"]')
    expect(facebookLink.exists()).toBe(true)
    expect(facebookLink.attributes('target')).toBe('_blank')
    expect(facebookLink.attributes('rel')).toBe('noopener noreferrer')
    expect(facebookLink.text()).toBe('Facebook')
    expect(facebookLink.attributes('aria-label')).toBe('Facebook-Profil')
  })

  it('renders Facebook link with the English label when locale is en', () => {
    const wrapper = createWrapper('en')
    const facebookLink = wrapper.find('a[href="https://www.facebook.com/mklschreiber"]')
    expect(facebookLink.attributes('aria-label')).toBe('Facebook Profile')
  })

  it('renders Instagram link with the correct href, target, rel, and localized label', () => {
    const wrapper = createWrapper()
    const instagramLink = wrapper.find('a[href="https://www.instagram.com/mklschreiber/"]')
    expect(instagramLink.exists()).toBe(true)
    expect(instagramLink.attributes('target')).toBe('_blank')
    expect(instagramLink.attributes('rel')).toBe('noopener noreferrer')
    expect(instagramLink.text()).toBe('Instagram')
    expect(instagramLink.attributes('aria-label')).toBe('Instagram-Profil')
  })

  it('renders Instagram link with the English label when locale is en', () => {
    const wrapper = createWrapper('en')
    const instagramLink = wrapper.find('a[href="https://www.instagram.com/mklschreiber/"]')
    expect(instagramLink.attributes('aria-label')).toBe('Instagram Profile')
  })

  it('renders the business-card links in the order Email, Phone, LinkedIn, GitHub, Facebook, Instagram', () => {
    const wrapper = createWrapper()
    const hrefs = wrapper
      .findAll('.profile-card__chips > .contact-chip')
      .map((link) => link.attributes('href'))
    expect(hrefs).toEqual([
      'mailto:info@michaelschreiber.net',
      'tel:+491624337334',
      'https://www.linkedin.com/in/mklschreiber',
      'https://github.com/mklschreiber',
      'https://www.facebook.com/mklschreiber',
      'https://www.instagram.com/mklschreiber/',
    ])
  })

  it('renders LinkedIn link with the correct href, target, rel, and localized label', () => {
    const wrapper = createWrapper()
    const linkedinLink = wrapper.find('a[href="https://www.linkedin.com/in/mklschreiber"]')
    expect(linkedinLink.exists()).toBe(true)
    expect(linkedinLink.attributes('target')).toBe('_blank')
    expect(linkedinLink.attributes('rel')).toBe('noopener noreferrer')
    expect(linkedinLink.text()).toBe('LinkedIn')
    expect(linkedinLink.attributes('aria-label')).toBe('LinkedIn-Profil')
  })

  it('renders LinkedIn link with the English label when locale is en', () => {
    const wrapper = createWrapper('en')
    const linkedinLink = wrapper.find('a[href="https://www.linkedin.com/in/mklschreiber"]')
    expect(linkedinLink.attributes('aria-label')).toBe('LinkedIn Profile')
  })

  it('renders GitHub link with the correct href, target, rel, and localized label', () => {
    const wrapper = createWrapper()
    const githubLink = wrapper.find('a[href="https://github.com/mklschreiber"]')
    expect(githubLink.exists()).toBe(true)
    expect(githubLink.attributes('target')).toBe('_blank')
    expect(githubLink.attributes('rel')).toBe('noopener noreferrer')
    expect(githubLink.text()).toBe('GitHub')
    expect(githubLink.attributes('aria-label')).toBe('GitHub-Profil')
  })

  it('renders GitHub link with the English label when locale is en', () => {
    const wrapper = createWrapper('en')
    const githubLink = wrapper.find('a[href="https://github.com/mklschreiber"]')
    expect(githubLink.attributes('aria-label')).toBe('GitHub Profile')
  })

  it('renders exactly six business-card links, each with an icon', () => {
    const wrapper = createWrapper()
    const links = wrapper.findAll('.profile-card__chips > .contact-chip')
    expect(links).toHaveLength(6)
    links.forEach((link) => {
      expect(link.find('.contact-chip__icon svg').exists()).toBe(true)
    })
  })

  it('renders the timeline list with aria-label', () => {
    const wrapper = createWrapper()
    const list = wrapper.find('ol[aria-label]')
    expect(list.exists()).toBe(true)
  })

  it('renders ol element for timeline', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('ol').exists()).toBe(true)
  })

  it('renders all 8 CV entries (MS-24 U2)', () => {
    const wrapper = createWrapper()
    const entries = wrapper.findAll('[data-entry-id]')
    expect(entries).toHaveLength(8)
  })

  it('first entry has data-entry-id mercedesBenz (most recent)', () => {
    const wrapper = createWrapper()
    const entries = wrapper.findAll('[data-entry-id]')
    expect(entries[0]?.attributes('data-entry-id')).toBe('mercedesBenz')
  })

  it('alternates sides left/right', () => {
    const wrapper = createWrapper()
    const entries = wrapper.findAll('[data-entry-id]')
    expect(entries[0]?.classes()).toContain('timeline-entry--left')
    expect(entries[1]?.classes()).toContain('timeline-entry--right')
    expect(entries[2]?.classes()).toContain('timeline-entry--left')
  })

  it('renders title in English when locale is en', () => {
    const wrapper = createWrapper('en')
    expect(wrapper.find('.profile-card__name').text()).toBe('Michael Schreiber')
    // Timeline list's aria-label should be in English (no visible heading)
    expect(wrapper.find('ol[aria-label]').attributes('aria-label')).toBe(
      'Professional Experience',
    )
  })
})

describe('AboutSection — onepage section (MS-20)', () => {
  it('renders the section with the id about', () => {
    expect(createWrapper().get('section').attributes('id')).toBe('about')
  })

  it('labels the section with its h2', () => {
    const wrapper = createWrapper()

    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(wrapper.get('h2').attributes('id'))
  })

  it('shows the German title', () => {
    expect(createWrapper('de').get('h2').text()).toBe('Über mich')
  })

  it('shows the German design subtitle', () => {
    expect(createWrapper('de').get('.section__subtitle').text()).toBe(
      'Eine Übersicht über mich und meine Stationen',
    )
  })

  it('renders the profile name as h3', () => {
    expect(createWrapper().find('h3.profile-card__name').exists()).toBe(true)
  })

  it('uses the shared card style for the profile card', () => {
    expect(createWrapper().get('.profile-card').classes()).toContain('card')
  })

  it('reserves the portrait size with width and height attributes', () => {
    const image = createWrapper().get('img.profile-card__portrait')

    expect([image.attributes('width'), image.attributes('height')]).toEqual(['176', '176'])
  })

  it('shows the chip texts E-Mail, Telefon and the brand names', () => {
    expect(createWrapper('de').findAll('.contact-chip').map((chip) => chip.text())).toEqual([
      'E-Mail',
      'Telefon',
      'LinkedIn',
      'GitHub',
      'Facebook',
      'Instagram',
    ])
  })

  it('does not add an X chip', () => {
    expect(createWrapper().find('a[href*="x.com"], a[href*="twitter.com"]').exists()).toBe(false)
  })

  it('renders the timeline entries of timelineEntries in order', () => {
    expect(createWrapper().findAll('[data-entry-id]').map((item) => item.attributes('data-entry-id'))).toEqual(
      timelineEntries.map((entry) => entry.id),
    )
  })

  it('renders the employers as h3 in German', () => {
    expect(createWrapper('de').findAll('.timeline__list h3').map((heading) => heading.text())).toEqual([
      de.about.timeline.entries.mercedesBenz.company,
      de.about.timeline.entries.daimlerTssSenior.company,
      de.about.timeline.entries.daimlerTssConsultant.company,
      de.about.timeline.entries.uniUlm.company,
      de.about.timeline.entries.daimlerWerkstudent.company,
      de.about.timeline.entries.hsUlm.company,
      de.about.timeline.entries.toUlm.company,
      de.about.timeline.entries.asys.company,
    ])
  })

  it('ends the timeline with a fade-out connector hidden from assistive technology', () => {
    expect(createWrapper().get('.timeline__fade').attributes('aria-hidden')).toBe('true')
  })
})

describe('AboutSection — peek timeline (MS-24 D9, D9a)', () => {
  it('splits the timeline into two lists', () => {
    expect(createWrapper().findAll('ol.timeline__list')).toHaveLength(2)
  })

  it('labels both timeline lists', () => {
    expect(createWrapper('de').findAll('ol.timeline__list').map((list) => list.attributes('aria-label'))).toEqual([
      'Beruflicher Werdegang',
      'Beruflicher Werdegang',
    ])
  })

  it('shows the 2 newest entries outside the collapsible region', () => {
    expect(
      createWrapper()
        .findAll('.timeline > ol.timeline__list [data-entry-id]')
        .map((entry) => entry.attributes('data-entry-id')),
    ).toEqual(['mercedesBenz', 'daimlerTssSenior'])
  })

  it('puts the remaining 6 entries into #timeline-more', () => {
    expect(
      createWrapper()
        .findAll('#timeline-more [data-entry-id]')
        .map((entry) => entry.attributes('data-entry-id')),
    ).toEqual(timelineEntries.slice(2).map((entry) => entry.id))
  })

  it('continues the numbering of the second list at 3', () => {
    expect(createWrapper().get('#timeline-more ol').attributes('start')).toBe('3')
  })

  it('places the fade connector inside the collapsible region', () => {
    expect(createWrapper().find('#timeline-more .timeline__fade').exists()).toBe(true)
  })

  it('renders exactly one fade connector', () => {
    expect(createWrapper().findAll('.timeline__fade')).toHaveLength(1)
  })

  it('marks only the first entry with timeline-entry--first', () => {
    expect(
      createWrapper()
        .findAll('.timeline-entry--first')
        .map((entry) => entry.attributes('data-entry-id')),
    ).toEqual(['mercedesBenz'])
  })

  it('keeps alternating sides across both lists', () => {
    expect(
      createWrapper()
        .findAll('[data-entry-id]')
        .map((entry) => (entry.classes('timeline-entry--left') ? 'left' : 'right')),
    ).toEqual(['left', 'right', 'left', 'right', 'left', 'right', 'left', 'right'])
  })

  it('uses the tonal toggle variant on the light surface', () => {
    expect(createWrapper().getComponent(PeekCollapse).props('variant')).toBe('tonal')
  })

  it('points the toggle at #timeline-more', () => {
    expect(createWrapper().get('.peek-collapse__toggle').attributes('aria-controls')).toBe('timeline-more')
  })

  it('labels the collapsed toggle "Mehr anzeigen" in German', () => {
    expect(createWrapper('de').get('.peek-collapse__toggle').text()).toBe('Mehr anzeigen')
  })

  it('labels the collapsed toggle "Show more" in English', () => {
    expect(createWrapper('en').get('.peek-collapse__toggle').text()).toBe('Show more')
  })

  it('labels the expanded toggle "Weniger anzeigen" in German', async () => {
    const wrapper = createWrapper('de')

    await wrapper.get('.peek-collapse__toggle').trigger('click')

    expect(wrapper.get('.peek-collapse__toggle').text()).toBe('Weniger anzeigen')
  })

  it('labels the expanded toggle "Show less" in English', async () => {
    const wrapper = createWrapper('en')

    await wrapper.get('.peek-collapse__toggle').trigger('click')

    expect(wrapper.get('.peek-collapse__toggle').text()).toBe('Show less')
  })
})

describe('AboutSection — at most 2 CV entries (MS-24 D9)', () => {
  afterEach(() => {
    vi.doUnmock('@/data/timeline')
    vi.resetModules()
  })

  async function createWrapperWithEntries(count: number) {
    vi.resetModules()
    vi.doMock('@/data/timeline', () => ({ timelineEntries: timelineEntries.slice(0, count) }))
    const { default: Section } = await import('@/components/sections/AboutSection.vue')
    return createWrapper('de', Section)
  }

  it('renders no toggle for 2 entries', async () => {
    expect((await createWrapperWithEntries(2)).find('.peek-collapse__toggle').exists()).toBe(false)
  })

  it('renders a single timeline list for 2 entries', async () => {
    expect((await createWrapperWithEntries(2)).findAll('ol.timeline__list')).toHaveLength(1)
  })

  it('still ends the timeline with the fade connector for 2 entries', async () => {
    expect((await createWrapperWithEntries(2)).find('.timeline > .timeline__fade').exists()).toBe(true)
  })
})

describe('AboutSection peek CSS (source level, MS-24 D9)', () => {
  const styleSource = aboutSectionSource.slice(aboutSectionSource.indexOf('<style'))
  const mobileBlock = styleSource.slice(styleSource.indexOf('@media (max-width: 768px)'))
  const moreRule = /\.timeline__more\s*\{([^}]*)\}/.exec(styleSource)?.[1] ?? ''

  it('clips the collapsed timeline to 130px on desktop', () => {
    expect(moreRule).toMatch(/--peek-collapsed-height:\s*130px;/)
  })

  it('clips the collapsed timeline to 110px on mobile', () => {
    expect(mobileBlock).toMatch(/\.timeline__more\s*\{[^}]*--peek-collapsed-height:\s*110px;/)
  })

  it('pulls the toggle row up by 10px', () => {
    expect(moreRule).toMatch(/--peek-toggle-offset:\s*-10px;/)
  })

  it('keeps the expanded toggle row pulled up by 10px (unchanged by MS-24 R2)', () => {
    expect(moreRule).toMatch(/--peek-toggle-offset-expanded:\s*-10px;/)
  })
})

describe('AboutSection profile card padding (source level, MS-24 RR2-2)', () => {
  const styleSource = aboutSectionSource.slice(aboutSectionSource.indexOf('<style'))
  const mobileStart = styleSource.indexOf('@media (max-width: 768px)')
  const profileRule = (source: string) => /\.profile-card\s*\{([^}]*)\}/.exec(source)?.[1] ?? ''

  it('pads the profile card with --spacing-card on desktop', () => {
    expect(profileRule(styleSource.slice(0, mobileStart))).toMatch(/padding:\s*var\(--spacing-card\);/)
  })

  it('pads the profile card with --spacing-card-compact on mobile', () => {
    expect(profileRule(styleSource.slice(mobileStart))).toMatch(/padding:\s*var\(--spacing-card-compact\);/)
  })
})

describe('AboutSection — static timeline (MS-24 RR4-1)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('still renders all 8 CV entries', () => {
    expect(createWrapper().findAll('[data-entry-id]')).toHaveLength(8)
  })

  it('sets no --delay style on any entry', () => {
    expect(
      createWrapper()
        .findAll('[data-entry-id]')
        .filter((entry) => (entry.element as HTMLElement).style.getPropertyValue('--delay') !== ''),
    ).toHaveLength(0)
  })

  it('marks no entry with timeline-entry--visible', () => {
    expect(createWrapper().findAll('.timeline-entry--visible')).toHaveLength(0)
  })

  it('creates no IntersectionObserver for the timeline', () => {
    const observerConstructor = vi.fn()
    vi.stubGlobal('IntersectionObserver', observerConstructor)

    createWrapper()

    expect(observerConstructor).not.toHaveBeenCalled()
  })

  it('no longer references the removed fly-in composable', () => {
    expect(aboutSectionSource).not.toMatch(/useTimelineAnimation|--delay|visibilityMap/)
  })
})
