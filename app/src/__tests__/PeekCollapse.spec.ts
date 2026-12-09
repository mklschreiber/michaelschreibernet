/**
 * Testing concept — MS-24 Styling improvements (PeekCollapse)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-24
 * Architecture: docs/architecture/MS-24-styling-improvements.md (D8, D10, U3).
 * Design: docs/design/MS-24/README.md (section 5, expand / collapse).
 * Test concept: docs/architecture/MS-24-tests.md.
 *
 * Component level (Vue Test Utils, jsdom), props only, slot content is a
 * plain marker:
 * - Toggle contract: starts collapsed; `aria-expanded` false → true → false;
 *   `aria-controls` equals the region id; the region is `inert` only while
 *   collapsed; label and icon switch (IconExpandMore / IconExpandLess);
 *   variant and expanded modifier classes.
 * - Measured height (U3): jsdom has no `ResizeObserver`, so it is stubbed
 *   with a class that keeps its callback; the reported height appears as
 *   `--peek-content-height` on the root; a synchronous measurement on expand
 *   (stubbed `getBoundingClientRect` of the content) sets it; a 0 height or a
 *   missing `ResizeObserver` leaves it unset (CSS fallback `none`); the
 *   observer is disconnected on unmount.
 * - `settled` class only after `transitionend` of `max-height` on the region
 *   itself while expanded; removed again on collapse.
 * - Collapse scroll: `scrollIntoView` only when the region top is above the
 *   viewport on collapse, never on expand.
 * Source level (`?raw`, jsdom applies no scoped CSS): collapsed max-height
 * from `--peek-collapsed-height`, mask fade, expanded max-height from the
 * measured `--peek-content-height`, overflow visible only when settled.
 * jsdom does not implement the reflecting `HTMLElement.inert` property
 * (browsers do), so Vue would fall back to an `inert="false"` attribute; the
 * spec defines the reflecting property as in the HTML standard.
 * Visual animation, focus behaviour of `inert` and VoiceOver are manual checks.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import PeekCollapse from '@/components/PeekCollapse.vue'
import peekCollapseSource from '@/components/PeekCollapse.vue?raw'
import IconExpandMore from '@/components/icons/IconExpandMore.vue'
import IconExpandLess from '@/components/icons/IconExpandLess.vue'

const styleSource = peekCollapseSource.slice(peekCollapseSource.indexOf('<style'))

/** Callback, observed targets and disconnect spy of the most recent observer stub. */
let resizeCallback: ResizeObserverCallback | null = null
let observed: Element[] = []
const disconnect = vi.fn()

class ResizeObserverStub {
  constructor(callback: ResizeObserverCallback) {
    resizeCallback = callback
  }
  observe(target: Element) {
    observed.push(target)
  }
  unobserve = vi.fn()
  disconnect = disconnect
}

let wrappers: VueWrapper[] = []

beforeAll(() => {
  // HTML standard: `inert` reflects the boolean content attribute (jsdom lacks it).
  Object.defineProperty(HTMLElement.prototype, 'inert', {
    configurable: true,
    get(this: HTMLElement) {
      return this.hasAttribute('inert')
    },
    set(this: HTMLElement, value: boolean) {
      this.toggleAttribute('inert', value)
    },
  })
})

afterAll(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'inert')
})

function mountPeek(variant: 'inverse' | 'tonal' = 'tonal') {
  const wrapper = mount(PeekCollapse, {
    props: {
      regionId: 'test-more',
      expandLabel: 'Mehr anzeigen',
      collapseLabel: 'Weniger anzeigen',
      variant,
    },
    slots: { default: '<p class="slot-marker">hidden entries</p>' },
  })
  wrappers.push(wrapper)
  return wrapper
}

function reportHeight(height: number) {
  resizeCallback?.(
    [{ contentRect: { height } } as unknown as ResizeObserverEntry],
    {} as ResizeObserver,
  )
}

function stubRect(element: Element, rect: Partial<DOMRect>) {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top: 0, height: 0, ...rect } as DOMRect)
}

function contentHeightVar(wrapper: VueWrapper): string {
  return (wrapper.element as HTMLElement).style.getPropertyValue('--peek-content-height')
}

beforeEach(() => {
  resizeCallback = null
  observed = []
  disconnect.mockClear()
  vi.stubGlobal('ResizeObserver', ResizeObserverStub)
})

afterEach(() => {
  wrappers.forEach((wrapper) => wrapper.unmount())
  wrappers = []
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('PeekCollapse — toggle contract (D8)', () => {
  it('renders the slot content inside the region', () => {
    expect(mountPeek().find('#test-more .slot-marker').exists()).toBe(true)
  })

  it('starts collapsed with aria-expanded false', () => {
    expect(mountPeek().get('button').attributes('aria-expanded')).toBe('false')
  })

  it('renders a type="button" toggle', () => {
    expect(mountPeek().get('button').attributes('type')).toBe('button')
  })

  it('points aria-controls at the region id', () => {
    const wrapper = mountPeek()

    expect(wrapper.get('button').attributes('aria-controls')).toBe(wrapper.get('.peek-collapse__region').attributes('id'))
  })

  it('uses the regionId prop as the region id', () => {
    expect(mountPeek().get('.peek-collapse__region').attributes('id')).toBe('test-more')
  })

  it('makes the collapsed region inert', () => {
    expect(mountPeek().get('#test-more').attributes()).toHaveProperty('inert')
  })

  it('shows the expand label while collapsed', () => {
    expect(mountPeek().get('button').text()).toBe('Mehr anzeigen')
  })

  it('shows the expand-more icon while collapsed', () => {
    expect(mountPeek().findComponent(IconExpandMore).exists()).toBe(true)
  })

  it('hides the icon from assistive technology', () => {
    expect(mountPeek().get('.peek-collapse__icon').attributes('aria-hidden')).toBe('true')
  })

  it('sets aria-expanded true after a click', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')

    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
  })

  it('removes inert from the expanded region', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')

    expect(wrapper.get('#test-more').attributes()).not.toHaveProperty('inert')
  })

  it('shows the collapse label while expanded', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')

    expect(wrapper.get('button').text()).toBe('Weniger anzeigen')
  })

  it('shows the expand-less icon instead of expand-more while expanded', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')

    expect([
      wrapper.findComponent(IconExpandLess).exists(),
      wrapper.findComponent(IconExpandMore).exists(),
    ]).toEqual([true, false])
  })

  it('adds the expanded modifier class while expanded', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')

    expect(wrapper.classes()).toContain('peek-collapse--expanded')
  })

  it('collapses again on a second click', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')
    await wrapper.get('button').trigger('click')

    expect(wrapper.get('button').attributes('aria-expanded')).toBe('false')
  })

  it('makes the region inert again after collapsing', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')
    await wrapper.get('button').trigger('click')

    expect(wrapper.get('#test-more').attributes()).toHaveProperty('inert')
  })

  it('applies the tonal variant class', () => {
    expect(mountPeek('tonal').classes()).toContain('peek-collapse--tonal')
  })

  it('applies the inverse variant class', () => {
    expect(mountPeek('inverse').classes()).toContain('peek-collapse--inverse')
  })
})

describe('PeekCollapse — measured height (U3)', () => {
  it('observes the content wrapper', () => {
    const wrapper = mountPeek()

    expect(observed).toEqual([wrapper.get('.peek-collapse__content').element])
  })

  it('exposes the observed height as --peek-content-height on the root', async () => {
    const wrapper = mountPeek()

    reportHeight(812.2)
    await wrapper.vm.$nextTick()

    expect(contentHeightVar(wrapper)).toBe('813px')
  })

  it('follows later size changes', async () => {
    const wrapper = mountPeek()

    reportHeight(400)
    reportHeight(640)
    await wrapper.vm.$nextTick()

    expect(contentHeightVar(wrapper)).toBe('640px')
  })

  it('leaves --peek-content-height unset while the height is 0', async () => {
    const wrapper = mountPeek()

    reportHeight(0)
    await wrapper.vm.$nextTick()

    expect(contentHeightVar(wrapper)).toBe('')
  })

  it('measures the content synchronously on expand', async () => {
    const wrapper = mountPeek()
    stubRect(wrapper.get('.peek-collapse__content').element, { height: 523.4 })

    await wrapper.get('button').trigger('click')

    expect(contentHeightVar(wrapper)).toBe('524px')
  })

  it('leaves --peek-content-height unset without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const wrapper = mountPeek()

    expect(contentHeightVar(wrapper)).toBe('')
  })

  it('still toggles without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')

    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
  })

  it('disconnects the observer on unmount', () => {
    const wrapper = mountPeek()

    wrapper.unmount()
    wrappers = []

    expect(disconnect).toHaveBeenCalledTimes(1)
  })
})

describe('PeekCollapse — settled state (D8)', () => {
  it('is not settled right after expanding', async () => {
    const wrapper = mountPeek()

    await wrapper.get('button').trigger('click')

    expect(wrapper.classes()).not.toContain('peek-collapse--settled')
  })

  it('settles after the max-height transition of the expanded region ends', async () => {
    const wrapper = mountPeek()
    await wrapper.get('button').trigger('click')

    await wrapper.get('#test-more').trigger('transitionend', { propertyName: 'max-height' })

    expect(wrapper.classes()).toContain('peek-collapse--settled')
  })

  it('ignores transitionend of other properties', async () => {
    const wrapper = mountPeek()
    await wrapper.get('button').trigger('click')

    await wrapper.get('#test-more').trigger('transitionend', { propertyName: 'opacity' })

    expect(wrapper.classes()).not.toContain('peek-collapse--settled')
  })

  it('ignores transitionend bubbling up from the slot content', async () => {
    const wrapper = mountPeek()
    await wrapper.get('button').trigger('click')

    const event = Object.assign(new Event('transitionend', { bubbles: true }), { propertyName: 'max-height' })
    wrapper.get('.slot-marker').element.dispatchEvent(event)
    await wrapper.vm.$nextTick()

    expect(wrapper.classes()).not.toContain('peek-collapse--settled')
  })

  it('does not settle on a max-height transitionend while collapsed', async () => {
    const wrapper = mountPeek()

    await wrapper.get('#test-more').trigger('transitionend', { propertyName: 'max-height' })

    expect(wrapper.classes()).not.toContain('peek-collapse--settled')
  })

  it('drops the settled class on collapse', async () => {
    const wrapper = mountPeek()
    await wrapper.get('button').trigger('click')
    await wrapper.get('#test-more').trigger('transitionend', { propertyName: 'max-height' })

    await wrapper.get('button').trigger('click')

    expect(wrapper.classes()).not.toContain('peek-collapse--settled')
  })
})

describe('PeekCollapse — collapse scroll (D8)', () => {
  function mountWithScrollSpy(regionTop: number) {
    const wrapper = mountPeek()
    const region = wrapper.get('#test-more').element as HTMLElement
    stubRect(region, { top: regionTop })
    const scrollIntoView = vi.fn()
    region.scrollIntoView = scrollIntoView
    return { wrapper, scrollIntoView }
  }

  it('does not scroll on expand', async () => {
    const { wrapper, scrollIntoView } = mountWithScrollSpy(-200)

    await wrapper.get('button').trigger('click')

    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('scrolls the region top into view on collapse when it is above the viewport', async () => {
    const { wrapper, scrollIntoView } = mountWithScrollSpy(-200)
    await wrapper.get('button').trigger('click')

    await wrapper.get('button').trigger('click')

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' })
  })

  it('does not scroll on collapse when the region top is visible', async () => {
    const { wrapper, scrollIntoView } = mountWithScrollSpy(120)
    await wrapper.get('button').trigger('click')

    await wrapper.get('button').trigger('click')

    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('does not scroll on collapse when the region top is exactly at the viewport top', async () => {
    const { wrapper, scrollIntoView } = mountWithScrollSpy(0)
    await wrapper.get('button').trigger('click')

    await wrapper.get('button').trigger('click')

    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})

describe('PeekCollapse CSS (source level, D8)', () => {
  /** Body of the first rule whose selector is exactly `selector`. */
  function ruleBody(selector: string): string {
    const start = styleSource.indexOf(`${selector} {`)
    return start === -1 ? '' : styleSource.slice(start, styleSource.indexOf('}', start))
  }

  it('clips the collapsed region to --peek-collapsed-height (default 150px)', () => {
    expect(ruleBody('.peek-collapse__region')).toMatch(
      /max-height:\s*var\(--peek-collapsed-height, 150px\);[\s\S]*overflow:\s*hidden;/,
    )
  })

  it('fades the collapsed region out with a mask', () => {
    expect(ruleBody('.peek-collapse__region')).toMatch(/mask-image:\s*linear-gradient\(#000 35%, transparent\);/)
  })

  it('animates max-height over 0.45s', () => {
    expect(ruleBody('.peek-collapse__region')).toMatch(/transition:\s*max-height 0\.45s ease;/)
  })

  it('opens to the measured content height, falling back to none', () => {
    expect(ruleBody('.peek-collapse--expanded .peek-collapse__region')).toMatch(
      /max-height:\s*var\(--peek-content-height, none\);/,
    )
  })

  it('removes the mask while expanded', () => {
    expect(ruleBody('.peek-collapse--expanded .peek-collapse__region')).toMatch(/mask-image:\s*none;/)
  })

  it('lets content overflow only once expanded and settled', () => {
    expect(ruleBody('.peek-collapse--expanded.peek-collapse--settled .peek-collapse__region')).toMatch(
      /overflow:\s*visible;/,
    )
  })

  it('overlaps the toggle row with the faded content via --peek-toggle-offset', () => {
    expect(ruleBody('.peek-collapse__toggle-row')).toMatch(/margin-top:\s*var\(--peek-toggle-offset, -42px\);/)
  })

  it('resets the toggle row to --peek-toggle-offset-expanded (neutral default 0px) while expanded', () => {
    expect(ruleBody('.peek-collapse--expanded .peek-collapse__toggle-row')).toMatch(
      /margin-top:\s*var\(--peek-toggle-offset-expanded, 0px\);/,
    )
  })

  it('animates the toggle offset in sync with max-height (0.45s)', () => {
    expect(ruleBody('.peek-collapse__toggle-row')).toMatch(/transition:\s*margin-top 0\.45s ease;/)
  })

  it('sizes the toggle button 48px high with full radius', () => {
    expect(ruleBody('.peek-collapse__toggle')).toMatch(
      /height:\s*48px;[\s\S]*border-radius:\s*var\(--radius-full\);/,
    )
  })
})
