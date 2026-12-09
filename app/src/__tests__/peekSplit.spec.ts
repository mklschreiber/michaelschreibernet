/**
 * Testing concept — MS-24 Styling improvements (peekSplit helper)
 *
 * Jira: https://mklschreiber.atlassian.net/browse/MS-24
 * Architecture: docs/architecture/MS-24-styling-improvements.md (D9).
 * Test concept: docs/architecture/MS-24-tests.md.
 *
 * Utility level: `splitForPeek` is a pure function that splits a list into
 * the always visible head (`PEEK_VISIBLE_COUNT` = 2 by default) and the
 * hidden rest shown in the `PeekCollapse` region. Covered: 0–4 items, a
 * custom `visibleCount`, and that the input is not mutated.
 */
import { describe, expect, it } from 'vitest'
import { PEEK_VISIBLE_COUNT, splitForPeek } from '@/utils/peekSplit'

describe('PEEK_VISIBLE_COUNT', () => {
  it('shows the first 2 entries fully (AC)', () => {
    expect(PEEK_VISIBLE_COUNT).toBe(2)
  })
})

describe('splitForPeek', () => {
  it('returns two empty lists for no items', () => {
    expect(splitForPeek([])).toEqual({ visible: [], hidden: [] })
  })

  it('keeps a single item visible and hides nothing', () => {
    expect(splitForPeek(['a'])).toEqual({ visible: ['a'], hidden: [] })
  })

  it('keeps exactly 2 items visible and hides nothing', () => {
    expect(splitForPeek(['a', 'b'])).toEqual({ visible: ['a', 'b'], hidden: [] })
  })

  it('moves the 3rd item into the hidden list', () => {
    expect(splitForPeek(['a', 'b', 'c'])).toEqual({ visible: ['a', 'b'], hidden: ['c'] })
  })

  it('moves every item from the 3rd on into the hidden list, in order', () => {
    expect(splitForPeek(['a', 'b', 'c', 'd'])).toEqual({ visible: ['a', 'b'], hidden: ['c', 'd'] })
  })

  it('honours a custom visibleCount', () => {
    expect(splitForPeek(['a', 'b', 'c', 'd'], 3)).toEqual({ visible: ['a', 'b', 'c'], hidden: ['d'] })
  })

  it('does not mutate the input list', () => {
    const items = Object.freeze(['a', 'b', 'c', 'd'])

    splitForPeek(items)

    expect(items).toEqual(['a', 'b', 'c', 'd'])
  })

  it('returns new arrays, not the input itself', () => {
    const items = ['a', 'b']

    expect(splitForPeek(items).visible).not.toBe(items)
  })
})
