/**
 * Testing concept — MS-20 Redesign onepager (ProjectsSection)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-20
 * Architecture: docs/architecture/MS-20-redesign-onepager.md (D6, D12).
 * Design: docs/design/MS-20-1/README.md ("Projekte").
 * Test concept: docs/architecture/MS-20-tests.md.
 *
 * Component level (real de/en locales): `#projects` labelled by its `h2`
 * "Projekte" / "Projects", the design subtitle, one `ProjectCard` per entry
 * of `data/projects.json` in data order with `h3` titles. Card content
 * details are in ProjectCard.spec.ts and projects.spec.ts. Source level
 * (jsdom applies no scoped CSS): the card list is a column with a 32px
 * (`--spacing-xl`) gap and no mobile override (D12: 32px on desktop and
 * mobile), on the projects gradient.
 *
 * Testing concept — MS-24 Styling improvements (ProjectsSection peek list)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-24
 * Architecture: docs/architecture/MS-24-styling-improvements.md (D9, D11).
 * Test concept: docs/architecture/MS-24-tests.md.
 *
 * Component level: the first 2 cards render outside the `PeekCollapse`
 * region `#projects-more`, every further card inside it (data order kept,
 * total card count unchanged); the toggle uses the `inverse` variant and the
 * localized labels "Alle Projekte anzeigen" / "Show all projects" and
 * "Weniger anzeigen" / "Show less". With ≤ 2 projects (`projects.json`
 * mocked via `vi.doMock` + fresh import) no `PeekCollapse` and no toggle is
 * rendered. Toggle mechanics are covered in PeekCollapse.spec.ts. Source
 * level: the collapsed height 150px / 120px mobile and the toggle offsets
 * (user review round 1, R2: expanded offset `var(--spacing-xl)` = 32px on
 * desktop and mobile, collapsed stays -42px).
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { createI18n } from 'vue-i18n'
import ProjectsSection from '@/components/sections/ProjectsSection.vue'
import projectsSectionSource from '@/components/sections/ProjectsSection.vue?raw'
import ProjectCard from '@/components/ProjectCard.vue'
import PeekCollapse from '@/components/PeekCollapse.vue'
import projectsData from '@/data/projects.json'
import de from '@/i18n/locales/de'
import en from '@/i18n/locales/en'
import type { MessageSchema } from '@/i18n/types'

// Vitest does not process CSS, so `?raw` CSS imports are empty; read the file from disk.
const variablesSource = readFileSync(resolve(__dirname, '../assets/styles/variables.css'), 'utf8')
const styleSource = projectsSectionSource.slice(projectsSectionSource.indexOf('<style'))

function mountProjects(locale: 'de' | 'en' = 'de', component: Component = ProjectsSection) {
  const i18n = createI18n<[MessageSchema], 'de' | 'en'>({
    legacy: false,
    locale,
    messages: { de, en },
  })
  return mount(component, { global: { plugins: [i18n] } })
}

function ruleBody(selector: string): string {
  const start = styleSource.indexOf(`${selector} {`)
  return start === -1 ? '' : styleSource.slice(start, styleSource.indexOf('}', start))
}

describe('ProjectsSection', () => {
  it('renders the section with the id projects', () => {
    expect(mountProjects().get('section').attributes('id')).toBe('projects')
  })

  it('labels the section with its h2', () => {
    const wrapper = mountProjects()

    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(wrapper.get('h2').attributes('id'))
  })

  it('shows the German title', () => {
    expect(mountProjects('de').get('h2').text()).toBe('Projekte')
  })

  it('shows the English title', () => {
    expect(mountProjects('en').get('h2').text()).toBe('Projects')
  })

  it('shows the German design subtitle', () => {
    expect(mountProjects('de').get('.section__subtitle').text()).toBe('Eine Auswahl meiner aktuellen Arbeiten')
  })

  it('renders one card per project', () => {
    expect(mountProjects().findAllComponents(ProjectCard)).toHaveLength(projectsData.length)
  })

  it('renders the cards in data order', () => {
    expect(mountProjects('de').findAll('.project-card h3').map((title) => title.text())).toEqual([
      'AHG Kompass',
      'myStandby',
      'myStandby – LandingPage',
      'michaelschreiber.net',
    ])
  })
})

describe('ProjectsSection CSS (source level, D12)', () => {
  it('stacks the cards in a column', () => {
    expect(ruleBody('.projects-section__list')).toMatch(/flex-direction:\s*column;/)
  })

  it('separates the cards with the --spacing-xl gap', () => {
    expect(ruleBody('.projects-section__list')).toMatch(/gap:\s*var\(--spacing-xl\);/)
  })

  it('defines --spacing-xl as 32px', () => {
    expect(variablesSource).toMatch(/--spacing-xl:\s*32px;/)
  })

  it('keeps the 32px gap on mobile (no media override)', () => {
    const mediaBlocks = styleSource.slice(styleSource.indexOf('@media'))

    expect(mediaBlocks).not.toMatch(/gap:/)
  })

  it('paints the section with the projects gradient', () => {
    expect(ruleBody('.projects-section')).toMatch(/background:\s*var\(--gradient-projects\);/)
  })
})

describe('ProjectsSection — peek list (MS-24 D9)', () => {
  it('renders the first 2 cards outside the collapsible region', () => {
    expect(mountProjects('de').findAll('.projects-section__list > .project-card h3').map((title) => title.text())).toEqual([
      'AHG Kompass',
      'myStandby',
    ])
  })

  it('renders every card from the 3rd on inside #projects-more', () => {
    expect(mountProjects('de').findAll('#projects-more .project-card h3').map((title) => title.text())).toEqual([
      'myStandby – LandingPage',
      'michaelschreiber.net',
    ])
  })

  it('wraps the hidden cards in one PeekCollapse', () => {
    expect(mountProjects().findAllComponents(PeekCollapse)).toHaveLength(1)
  })

  it('uses the inverse toggle variant on the dark gradient', () => {
    expect(mountProjects().getComponent(PeekCollapse).props('variant')).toBe('inverse')
  })

  it('points the toggle at #projects-more', () => {
    expect(mountProjects().get('.peek-collapse__toggle').attributes('aria-controls')).toBe('projects-more')
  })

  it('starts collapsed', () => {
    expect(mountProjects().get('.peek-collapse__toggle').attributes('aria-expanded')).toBe('false')
  })

  it('labels the collapsed toggle "Alle Projekte anzeigen" in German', () => {
    expect(mountProjects('de').get('.peek-collapse__toggle').text()).toBe('Alle Projekte anzeigen')
  })

  it('labels the collapsed toggle "Show all projects" in English', () => {
    expect(mountProjects('en').get('.peek-collapse__toggle').text()).toBe('Show all projects')
  })

  it('labels the expanded toggle "Weniger anzeigen" in German', async () => {
    const wrapper = mountProjects('de')

    await wrapper.get('.peek-collapse__toggle').trigger('click')

    expect(wrapper.get('.peek-collapse__toggle').text()).toBe('Weniger anzeigen')
  })

  it('labels the expanded toggle "Show less" in English', async () => {
    const wrapper = mountProjects('en')

    await wrapper.get('.peek-collapse__toggle').trigger('click')

    expect(wrapper.get('.peek-collapse__toggle').text()).toBe('Show less')
  })
})

describe('ProjectsSection — at most 2 projects (MS-24 D9)', () => {
  afterEach(() => {
    vi.doUnmock('@/data/projects.json')
    vi.resetModules()
  })

  async function mountWithProjects(count: number) {
    vi.resetModules()
    vi.doMock('@/data/projects.json', () => ({ default: projectsData.slice(0, count) }))
    const { default: Section } = await import('@/components/sections/ProjectsSection.vue')
    return mountProjects('de', Section)
  }

  it('renders no toggle for 2 projects', async () => {
    expect((await mountWithProjects(2)).find('.peek-collapse__toggle').exists()).toBe(false)
  })

  it('renders no collapsible region for 2 projects', async () => {
    expect((await mountWithProjects(2)).find('#projects-more').exists()).toBe(false)
  })

  it('still renders both cards for 2 projects', async () => {
    expect((await mountWithProjects(2)).findAll('.project-card')).toHaveLength(2)
  })

  it('renders no toggle for 1 project', async () => {
    expect((await mountWithProjects(1)).find('.peek-collapse__toggle').exists()).toBe(false)
  })
})

describe('ProjectsSection peek CSS (source level, MS-24 D9)', () => {
  const mobileBlock = styleSource.slice(styleSource.indexOf('@media (max-width: 768px)'))

  it('clips the collapsed list to 150px on desktop', () => {
    expect(ruleBody('.projects-section__more')).toMatch(/--peek-collapsed-height:\s*150px;/)
  })

  it('clips the collapsed list to 120px on mobile', () => {
    expect(mobileBlock).toMatch(/\.projects-section__more\s*\{[^}]*--peek-collapsed-height:\s*120px;/)
  })

  it('overlaps the faded card with the toggle by 42px', () => {
    expect(ruleBody('.projects-section__more')).toMatch(/--peek-toggle-offset:\s*-42px;/)
  })

  it('keeps the 32px expanded offset on mobile (no media override, MS-24 R2)', () => {
    expect(mobileBlock).not.toMatch(/--peek-toggle-offset-expanded/)
  })

  it('keeps the expanded toggle 32px below the last card (MS-24 R2)', () => {
    expect(ruleBody('.projects-section__more')).toMatch(/--peek-toggle-offset-expanded:\s*var\(--spacing-xl\);/)
  })

  it('keeps the 32px gap between the hidden cards', () => {
    expect(ruleBody('.projects-section__hidden-list')).toMatch(/gap:\s*var\(--spacing-xl\);/)
  })
})
