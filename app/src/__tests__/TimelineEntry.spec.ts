/**
 * Testing concept — TimelineEntry; MS-20 (docs/architecture/MS-20-tests.md,
 * D13) adds: the entry is an `li` grid row, the employer is an `h3`, and the
 * axis is `aria-hidden`.
 * The MS-20 R3 fly-in of dot and card was removed by MS-24 user review
 * round 4 (RR4-1): there is no `isVisible` prop anymore and the entry is
 * static (source level, `TimelineEntry.vue?raw`): no `timeline-entry--visible`
 * selector, no `var(--delay`, and no `opacity: 0` / `translateY` on dot or
 * card; the rendered entry never carries the visible class.
 * User review round 3 (R6): the axis holds only the dot (no line spans); the
 * line is the continuous `.timeline-entry__axis::before` (top 0 / bottom 0,
 * 2px, `primary-container`, static), so a hidden or flying dot leaves no gap.
 * Source level: the dot is positioned above the line (`position: relative`,
 * `z-index: 1`) at `margin-top: 28px` (first entry 60px). The seamless line
 * while scrolling is a manual check.
 * MS-24 (D9, docs/architecture/MS-24-tests.md): the timeline is split into
 * two lists, so `:first-child` no longer identifies the first CV entry; the
 * new `first` prop (default false) sets `timeline-entry--first`, which the
 * 60px dot offset and the top cell padding key on. No `:first-child` rule
 * remains.
 * User review round 2 (RR2-2), source level: the timeline card padding is
 * `--spacing-card-compact` (20px) on desktop and mobile (no mobile override).
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import TimelineEntry from '@/components/TimelineEntry.vue'
import timelineEntrySource from '@/components/TimelineEntry.vue?raw'
import type { TimelineEntry as TimelineEntryType } from '@/data/timeline'

const mockEntry: TimelineEntryType = {
  id: 'mercedesBenz',
  date: 'April 2022',
  titleKey: 'about.timeline.entries.mercedesBenz.company',
  descriptionKey: 'about.timeline.entries.mercedesBenz.role',
}

function createWrapper(props: {
  entry: TimelineEntryType
  side: 'left' | 'right'
  first?: boolean
}) {
  const i18n = createI18n({
    legacy: false,
    locale: 'de',
    messages: {
      de: {
        about: {
          timeline: {
            entries: {
              mercedesBenz: {
                company: 'Mercedes-Benz Tech Innovation',
                role: 'Senior Software Engineer',
              },
            },
          },
        },
      },
    },
  })
  return mount(TimelineEntry, { props, global: { plugins: [i18n] } })
}

describe('TimelineEntry', () => {
  it('applies left class when side is left', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.classes()).toContain('timeline-entry--left')
  })

  it('applies right class when side is right', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'right' })
    expect(wrapper.classes()).toContain('timeline-entry--right')
  })

  it('renders dot element', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.find('.timeline-entry__dot').exists()).toBe(true)
  })

  it('renders only the dot inside the axis (MS-20 R6)', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.findAll('.timeline-entry__axis > *').map((child) => child.classes())).toEqual([
      ['timeline-entry__dot'],
    ])
  })

  it('renders no axis line segment elements (MS-20 R6)', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.find('.timeline-entry__line').exists()).toBe(false)
  })

  it('renders date, company and role', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.find('.timeline-entry__date').text()).toBe('April 2022')
    expect(wrapper.find('.timeline-entry__company').text()).toBe('Mercedes-Benz Tech Innovation')
    expect(wrapper.find('.timeline-entry__role').text()).toBe('Senior Software Engineer')
  })

  it('sets data-entry-id attribute', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.attributes('data-entry-id')).toBe('mercedesBenz')
  })
})

describe('TimelineEntry — MS-20 semantics', () => {
  it('renders the entry as a list item', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.element.tagName).toBe('LI')
  })

  it('renders the employer as h3', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'right' })
    expect(wrapper.get('h3').text()).toBe('Mercedes-Benz Tech Innovation')
  })

  it('hides the axis from assistive technology', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.get('.timeline-entry__axis').attributes('aria-hidden')).toBe('true')
  })
})

describe('TimelineEntry — static entry (source level, MS-24 RR4-1)', () => {
  const styleSource = timelineEntrySource.slice(timelineEntrySource.indexOf('<style'))

  /** Bodies of all rules whose selector list mentions `.timeline-entry` alone. */
  const entryRules = Array.from(styleSource.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter((match) =>
      match[1]!
        .split(',')
        .map((part) => part.trim())
        .some((part) => part === '.timeline-entry'),
    )
    .map((match) => match[2]!)
    .join('\n')

  it('does not animate the entry itself', () => {
    expect(entryRules).not.toMatch(/opacity|transform|transition/)
  })

  /** Bodies of all rules whose selector list mentions the dot or the card. */
  const dotAndCardRules = Array.from(styleSource.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter((match) => /\.timeline-entry__(dot|card)\b/.test(match[1]!))
    .map((match) => match[2]!)
    .join('\n')

  it('has no timeline-entry--visible selector', () => {
    expect(styleSource).not.toMatch(/timeline-entry--visible/)
  })

  it('has no var(--delay reference', () => {
    expect(timelineEntrySource).not.toMatch(/var\(--delay/)
  })

  it('does not hide dot or card with opacity: 0', () => {
    expect(dotAndCardRules).not.toMatch(/opacity:\s*0\b/)
  })

  it('does not offset dot or card with translateY', () => {
    expect(dotAndCardRules).not.toMatch(/translateY/)
  })

  it('finds the dot and card rules it checks', () => {
    expect(dotAndCardRules).toMatch(/padding:\s*var\(--spacing-card-compact\);/)
  })

  it('renders the entry without the visible class', () => {
    expect(
      createWrapper({ entry: mockEntry, side: 'left' }).classes(),
    ).not.toContain('timeline-entry--visible')
  })
})

describe('TimelineEntry — continuous axis line (source level, MS-20 R6)', () => {
  const styleSource = timelineEntrySource.slice(timelineEntrySource.indexOf('<style'))
  const rules = Array.from(styleSource.matchAll(/([^{}]+)\{([^{}]*)\}/g)).map((match) => ({
    selector: match[1]!.replace(/\s+/g, ' ').trim(),
    body: match[2]!,
  }))

  /** Bodies of all rules whose full selector list equals `selector`. */
  function rulesWithSelector(selector: string): string {
    return rules
      .filter((rule) => rule.selector === selector)
      .map((rule) => rule.body)
      .join('\n')
  }

  const axisRules = rules
    .filter((rule) => rule.selector.includes('.timeline-entry__axis'))
    .map((rule) => rule.body)
    .join('\n')

  const lineBefore = rulesWithSelector('.timeline-entry__axis::before')

  it('has no `.timeline-entry__line` rules left', () => {
    expect(styleSource).not.toContain('.timeline-entry__line')
  })

  it('does not animate the axis or its line', () => {
    expect(axisRules).not.toMatch(/opacity|transform|transition/)
  })

  it('makes the axis the containing block of the line', () => {
    expect(rulesWithSelector('.timeline-entry__axis')).toMatch(/position:\s*relative;/)
  })

  it('draws the line as an empty absolutely positioned pseudo-element', () => {
    expect(lineBefore).toMatch(/content:\s*'';[\s\S]*position:\s*absolute;/)
  })

  it('spans the line over the full entry height', () => {
    expect(lineBefore).toMatch(/top:\s*0;[\s\S]*bottom:\s*0;/)
  })

  it('centres a 2px line on whole pixels without a transform', () => {
    expect(lineBefore).toMatch(/left:\s*calc\(50% - 1px\);[\s\S]*width:\s*2px;/)
  })

  it('colours the line with primary-container', () => {
    expect(lineBefore).toMatch(/background:\s*var\(--color-primary-container\);/)
  })

  it('stacks the dot above the line', () => {
    expect(rulesWithSelector('.timeline-entry__dot')).toMatch(/position:\s*relative;[\s\S]*z-index:\s*1;/)
  })

  it('places the dot 28px below the entry top', () => {
    expect(rulesWithSelector('.timeline-entry__dot')).toMatch(/margin-top:\s*28px;/)
  })

  it('places the first entry dot 60px below the entry top', () => {
    expect(rulesWithSelector('.timeline-entry--first .timeline-entry__dot')).toMatch(/margin-top:\s*60px;/)
  })
})

describe('TimelineEntry — first prop (MS-24 D9)', () => {
  it('does not mark the entry as first by default', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left' })
    expect(wrapper.classes()).not.toContain('timeline-entry--first')
  })

  it('adds timeline-entry--first when first is true', () => {
    const wrapper = createWrapper({ entry: mockEntry, side: 'left', first: true })
    expect(wrapper.classes()).toContain('timeline-entry--first')
  })

  it('pads the first cell from the top via the class, not :first-child', () => {
    const styleSource = timelineEntrySource.slice(timelineEntrySource.indexOf('<style'))
    expect(styleSource).toMatch(/\.timeline-entry--first \.timeline-entry__cell\s*\{[^}]*padding-top:\s*var\(--spacing-xl\);/)
  })

  it('has no :first-child rules left', () => {
    expect(timelineEntrySource).not.toMatch(/:first-child/)
  })
})

describe('TimelineEntry card padding (source level, MS-24 RR2-2)', () => {
  const styleSource = timelineEntrySource.slice(timelineEntrySource.indexOf('<style'))
  const mobileStyles = styleSource.slice(styleSource.indexOf('@media (max-width: 768px)'))
  /** Bodies of the rules whose selector is exactly `.timeline-entry__card` (not the fly-in list). */
  const cardRules = Array.from(styleSource.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter((match) => match[1]!.trim() === '.timeline-entry__card')
    .map((match) => match[2]!)
    .join('\n')

  it('pads the timeline card with --spacing-card-compact', () => {
    expect(cardRules).toMatch(/padding:\s*var\(--spacing-card-compact\);/)
  })

  it('does not override the card padding on mobile', () => {
    expect(mobileStyles).not.toMatch(/\.timeline-entry__card/)
  })
})
