export const PEEK_VISIBLE_COUNT = 2

export function splitForPeek<T>(
  items: readonly T[],
  visibleCount: number = PEEK_VISIBLE_COUNT,
): { visible: T[]; hidden: T[] } {
  return {
    visible: items.slice(0, visibleCount),
    hidden: items.slice(visibleCount),
  }
}
