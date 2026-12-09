/**
 * Testing concept — timeline data module.
 *
 * MS-24 (docs/architecture/MS-24-styling-improvements.md, D9a) supersedes
 * MS-20 AC-6 / D14: the onepage shows the full CV, so the
 * `latestTimelineEntries` selector is gone. Data level — the full CV stays
 * in newest-first order, including the older entries (re-added check from
 * MS-20), and the data module no longer exports the removed selector.
 * i18n level — every entry now visible on the onepage has non-empty de and
 * en `date` / `company` / `role` messages; the Daimler TSS Senior date uses
 * an en dash in both locales.
 */
import { describe, it, expect } from 'vitest'
import * as timelineModule from '@/data/timeline'
import { timelineEntries } from '@/data/timeline'
import type { TimelineEntry } from '@/data/timeline'
import de from '@/i18n/locales/de'
import en from '@/i18n/locales/en'

describe('timeline data', () => {
  it('exports exactly 8 entries', () => {
    expect(timelineEntries).toHaveLength(8)
  })

  it('has Mercedes-Benz Tech Innovation as first (most recent) entry', () => {
    expect(timelineEntries[0]?.id).toBe('mercedesBenz')
    expect(timelineEntries[0]?.date).toBe('about.timeline.entries.mercedesBenz.date')
  })

  it('each entry has all required fields', () => {
    timelineEntries.forEach((entry: TimelineEntry) => {
      expect(entry.id).toBeTruthy()
      expect(entry.date).toBeTruthy()
      expect(entry.titleKey).toBeTruthy()
      expect(entry.descriptionKey).toBeTruthy()
    })
  })

  it('all ids are unique', () => {
    const ids = timelineEntries.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('titleKey and descriptionKey follow about.timeline.entries.* pattern', () => {
    timelineEntries.forEach((entry) => {
      expect(entry.titleKey).toMatch(/^about\.timeline\.entries\..+\.company$/)
      expect(entry.descriptionKey).toMatch(/^about\.timeline\.entries\..+\.role$/)
    })
  })
})

describe('full CV on the onepage (MS-24 U2, D9a)', () => {
  it('keeps the entries in newest-first order', () => {
    expect(timelineEntries.map((entry) => entry.id)).toEqual([
      'mercedesBenz',
      'daimlerTssSenior',
      'daimlerTssConsultant',
      'uniUlm',
      'daimlerWerkstudent',
      'hsUlm',
      'toUlm',
      'asys',
    ])
  })

  it('keeps the older entries in the full CV data', () => {
    expect(timelineEntries.slice(3).map((entry) => entry.id)).toEqual([
      'uniUlm',
      'daimlerWerkstudent',
      'hsUlm',
      'toUlm',
      'asys',
    ])
  })

  it('no longer exports latestTimelineEntries', () => {
    expect(timelineModule).not.toHaveProperty('latestTimelineEntries')
  })

  it('no longer exports LATEST_TIMELINE_ENTRY_COUNT', () => {
    expect(timelineModule).not.toHaveProperty('LATEST_TIMELINE_ENTRY_COUNT')
  })
})

type EntryMessages = Record<string, { date: string; company: string; role: string }>

describe.each([
  ['de', de.about.timeline.entries as EntryMessages],
  ['en', en.about.timeline.entries as EntryMessages],
])('timeline messages of every entry (%s, MS-24 D9a)', (_locale, messages) => {
  it.each(timelineEntries.map((entry) => [entry.id]))('has a non-empty date for %s', (id) => {
    expect(messages[id]?.date.trim()).toBeTruthy()
  })

  it.each(timelineEntries.map((entry) => [entry.id]))('has a non-empty company for %s', (id) => {
    expect(messages[id]?.company.trim()).toBeTruthy()
  })

  it.each(timelineEntries.map((entry) => [entry.id]))('has a non-empty role for %s', (id) => {
    expect(messages[id]?.role.trim()).toBeTruthy()
  })
})

describe('timeline i18n (MS-20, D14)', () => {
  it('uses an en dash in the German Daimler TSS Senior date', () => {
    expect(de.about.timeline.entries.daimlerTssSenior.date).toBe('Mai 2018 – März 2022')
  })

  it('uses an en dash in the English Daimler TSS Senior date', () => {
    expect(en.about.timeline.entries.daimlerTssSenior.date).toBe('May 2018 – March 2022')
  })
})
