/**
 * @jest-environment node
 */

import { stegaClean } from '@sanity/client/stega'
// A transitive dependency of @sanity/client; used here to produce real Visual Editing markers.
import { vercelStegaCombine } from '@vercel/stega'

import plants from '../tests/mocks/plant-index.json'

import {
  getMonthCounts,
  sortByFirstBloom,
  EMPTY_FILTERS,
  filterPlants,
  getActiveTags,
  getAvailableColors,
  getCountLabel,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  toggleBloomNow,
  toggleMonth,
} from './plantFilterUtil'

// jest.setup.js replaces stegaClean with a no-op; the marker tests need the real one.
jest.unmock('@sanity/client/stega')

const find = (filters, currentMonth = 1) =>
  filterPlants(plants, { ...EMPTY_FILTERS, ...filters }, currentMonth)
const leadNames = (list) => list.map((plant) => plant.plantName.commonName[0])
const parse = (query) => parseFilters(new URLSearchParams(query))

describe('filterPlants', () => {
  it('lists every plant A-Z with no filters', () => {
    const all = find({})
    expect(all).toHaveLength(67)
    expect(leadNames(all)[0]).toBe('Arkansas calamint')
    expect(leadNames(all).at(-1)).toBe('Woodland Pinkroot')
  })

  it('matches part of any name, ignoring case', () => {
    expect(leadNames(find({ q: 'MINT' }))).toEqual([
      'Arkansas calamint',
      'Hairy mountain mint',
      'Slender mountain mint',
      'Virginia mountain mint',
      'White-Leaf Mountain Mint',
    ])
    expect(leadNames(find({ q: 'dogtooth' }))).toEqual(['Trout lily'])
    expect(leadNames(find({ q: 'liatris asp' }))).toEqual(['Rough Blazing Star'])
  })

  it('ignores apostrophe style and hyphens', () => {
    expect(leadNames(find({ q: 'widow’s' }))).toEqual(["Widow's cross"])
    expect(leadNames(find({ q: 'gray headed' }))).toEqual(['Gray-headed coneflower'])
  })

  it.each([
    [8, 38],
    [10, 12],
    [12, 2],
  ])('finds the plants blooming in month %i', (month, count) => {
    expect(find({ months: [month] })).toHaveLength(count)
  })

  it('narrows across groups', () => {
    const purpleGlade = { colors: ['purple'], habitats: ['Glade'] }
    expect(find(purpleGlade)).toHaveLength(18)
    expect(find({ ...purpleGlade, months: [10] })).toHaveLength(4)
  })

  it('widens within a group', () => {
    expect(find({ months: [10, 12] }).length).toBeGreaterThan(find({ months: [10] }).length)
  })

  it('uses the current month for "In bloom now"', () => {
    expect(find({ bloomNow: true }, 8)).toHaveLength(38)
  })

  it('matches an old name link whatever its capitals', () => {
    expect(leadNames(find(parse('names=Silene Virginica')))).toEqual(['Fire Pink'])
  })

  it('keeps old name links working', () => {
    expect(leadNames(find(parse('names=Bee balm,Sedum pulchellum')))).toEqual([
      'Bee balm',
      "Widow's cross",
    ])
  })
})

describe('filterPlants with Visual Editing markers', () => {
  const withStega = (text) => vercelStegaCombine(text, { origin: 'sanity.io', href: '/edit' })
  const marked = ['wild indigo', 'blue star'].map((name) => ({
    plantName: { commonName: [withStega(name)] },
    habitatType: [withStega('Glade')],
  }))

  it('matches and sorts on cleaned copies, returning the marked names', () => {
    const result = filterPlants(marked, { ...EMPTY_FILTERS, q: 'i', habitats: ['Glade'] }, 1)

    expect(result).toEqual([marked[0]])
    const [first] = filterPlants(marked, EMPTY_FILTERS, 1)
    expect(stegaClean(first.plantName.commonName[0])).toBe('blue star')
    expect(first.plantName.commonName[0]).not.toBe('blue star')
  })
})

describe('old names links', () => {
  it.each([
    ["names=Baldwin's%20or%20Western%20Ironweed", "Baldwin's ironweed"],
    ['names=Curlytop%20or%20Arkansas%20Ironweed', 'Curlytop ironweed'],
    ['names=Trout%20lily%20or%20Dogtooth%20violet', 'Trout lily'],
    ['names=Showy%20Beardongue', 'Showy Beardtongue'],
    ['names=Palafoxia', 'Small Palafox'],
  ])('finds the plant for ?%s', (query, leadName) => {
    expect(leadNames(find(parse(query)))).toEqual([leadName])
  })
})

describe('address round trip', () => {
  it('restores what was written', () => {
    const filters = {
      ...EMPTY_FILTERS,
      q: 'mint & sage',
      months: [5, 6],
      colors: ['white', 'purple'],
      habitats: ['Grassland/Prairie'],
    }
    expect(parse(serializeFilters(filters))).toEqual(filters)
  })

  it('keeps old month links working', () => {
    expect(serializeFilters(parse('months=5'))).toBe('months=5')
  })

  it('lets "In bloom now" replace months', () => {
    expect(parse('bloom=now&months=5')).toMatchObject({ bloomNow: true, months: [] })
  })

  it('drops unknown values', () => {
    expect(parse('months=0,13,x&colors=teal&habitats=Moon')).toEqual(EMPTY_FILTERS)
  })

  it('is empty when nothing is applied', () => {
    expect(serializeFilters({ ...EMPTY_FILTERS, q: '  ' })).toBe('')
  })
})

describe('toggles', () => {
  it('ends "In bloom now" when a month is chosen', () => {
    const next = toggleMonth({ ...EMPTY_FILTERS, bloomNow: true }, 3, 8)
    expect(next).toMatchObject({ bloomNow: false, months: [3, 8] })
  })

  it('turns off the current month when pressed during "In bloom now"', () => {
    const next = toggleMonth({ ...EMPTY_FILTERS, bloomNow: true }, 8, 8)
    expect(next).toMatchObject({ bloomNow: false, months: [] })
  })

  it('replaces chosen months with "In bloom now"', () => {
    const next = toggleBloomNow({ ...EMPTY_FILTERS, months: [3] })
    expect(next).toMatchObject({ bloomNow: true, months: [] })
  })
})

describe('labels and options', () => {
  it('offers only colors some plant has', () => {
    expect(getAvailableColors(plants).map(({ label }) => label)).toEqual([
      'White',
      'Blue',
      'Purple',
      'Pink',
      'Red',
      'Orange',
      'Yellow',
    ])
  })

  it('tags each filter and removes only that one', () => {
    const tags = getActiveTags(parse('months=5&colors=pink&q=sage'))
    expect(tags.map(({ label }) => label)).toEqual(['May', 'Pink'])
    expect(tags[0].next).toMatchObject({ months: [], colors: ['pink'], q: 'sage' })
  })

  it('counts the search text as a filter', () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, q: 'sage' })).toBe(true)
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false)
  })

  it('words the count', () => {
    expect(getCountLabel(67, 67, false)).toBe('67 plants')
    expect(getCountLabel(1, 67, true)).toBe('1 of 67 plants')
  })
})

describe('calendar helpers', () => {
  const plant = (name, floweringMonths, flowerColor = ['pink']) => ({
    plantName: { commonName: [name], botanicalName: [name] },
    floweringMonths,
    flowerColor,
  })
  const list = [
    plant('Aster', [9, 10]),
    plant('Bloodroot', [3, 2], ['white']),
    plant('Calamint', [5, 6, 12]),
    plant('Dayflower', []),
    plant('Elephant foot', [5]),
  ]
  const namesOf = (plants) => plants.map(({ plantName }) => plantName.commonName[0])

  it('orders by first month, then last, with no months at the end', () => {
    expect(namesOf(sortByFirstBloom(list))).toEqual([
      'Bloodroot',
      'Elephant foot',
      'Calamint',
      'Aster',
      'Dayflower',
    ])
  })

  it('counts each month from every filter except month', () => {
    const counts = getMonthCounts(list, { ...EMPTY_FILTERS, colors: ['pink'], months: [2] }, 12)

    expect(counts.get(2)).toBe(0)
    expect(counts.get(5)).toBe(2)
    expect(counts.get(12)).toBe(1)
  })

  it('ignores "In bloom now" when counting', () => {
    expect(getMonthCounts(list, { ...EMPTY_FILTERS, bloomNow: true }, 12).get(3)).toBe(1)
  })
})
