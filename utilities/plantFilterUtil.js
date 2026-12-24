import { stegaClean } from '@sanity/client/stega'

import { FLOWER_COLOR_OPTIONS, HABITAT_OPTIONS, MONTH_NAMES_MAP } from './constants'
import { normalizeSearchText } from './menuUtil'
import { titleCase } from './helperUtil'

export const EMPTY_FILTERS = Object.freeze({
  q: '',
  names: [],
  months: [],
  colors: [],
  habitats: [],
  bloomNow: false,
})

// `names` links made before these names were split or corrected in Sanity
const FORMER_NAMES = new Map(
  [
    ["Baldwin's or Western Ironweed", "Baldwin's ironweed"],
    ['Curlytop or Arkansas Ironweed', 'Curlytop ironweed'],
    ['Trout lily or Dogtooth violet', 'Trout lily'],
    ['Showy Beardongue', 'Showy Beardtongue'],
    ['Palafoxia', 'Small Palafox'],
  ].map(([former, current]) => [normalizeSearchText(former), normalizeSearchText(current)]),
)
const currentName = (name) => {
  const normalized = normalizeSearchText(name)
  return FORMER_NAMES.get(normalized) ?? normalized
}

const toArray = (value) => [value].flat().filter(Boolean)
const cleanValues = (value) => toArray(value).map((item) => stegaClean(item))
const commonNamesOf = (plant) => cleanValues(plant?.plantName?.commonName)
const allNamesOf = (plant) => [
  ...commonNamesOf(plant),
  ...cleanValues(plant?.plantName?.botanicalName),
]

const readList = (params, key) => (params.get(key) ?? '').split(',').filter(Boolean)
const knownValues = (values, options) =>
  options.map(({ value }) => value).filter((value) => values.includes(value))

/**
 * Reads the filters from a page address. Unknown values are dropped, so an old or
 * mistyped link never hides every plant.
 * @param {URLSearchParams} params - The address query
 * @returns {typeof EMPTY_FILTERS} The filters
 */
export const parseFilters = (params) => {
  const bloomNow = params.get('bloom') === 'now'
  const months = [...new Set(readList(params, 'months').map(Number))]
    .filter((month) => MONTH_NAMES_MAP.has(month))
    .sort((a, b) => a - b)

  return {
    q: params.get('q') ?? '',
    // `names` is only written by links made before the search field existed
    names: readList(params, 'names'),
    months: bloomNow ? [] : months,
    colors: knownValues(readList(params, 'colors'), FLOWER_COLOR_OPTIONS),
    habitats: knownValues(readList(params, 'habitats'), HABITAT_OPTIONS),
    bloomNow,
  }
}

/**
 * Writes the filters as an address query.
 * @param {typeof EMPTY_FILTERS} filters - The filters
 * @returns {string} The query without a leading "?", or an empty string
 */
export const serializeFilters = (filters) => {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q)
  if (filters.bloomNow) params.set('bloom', 'now')
  for (const key of ['names', 'months', 'colors', 'habitats']) {
    if (filters[key].length) params.set(key, filters[key].join(','))
  }
  return params.toString().replaceAll('%2C', ',')
}

const FILTER_PARAMS = ['q', 'bloom', 'names', 'months', 'colors', 'habitats']

/**
 * Puts the filters into an existing address query, keeping parameters that are not
 * filters, such as campaign tags.
 * @param {string} search - The current query, with or without a leading "?"
 * @param {typeof EMPTY_FILTERS} filters - The filters
 * @returns {string} The query without a leading "?", or an empty string
 */
export const mergeFilterQuery = (search, filters) => {
  const others = new URLSearchParams(search)
  FILTER_PARAMS.forEach((key) => others.delete(key))
  return [others.toString(), serializeFilters(filters)].filter(Boolean).join('&')
}

const toggle = (values, value) =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value]

/**
 * Turns one color or habitat on or off.
 * @param {typeof EMPTY_FILTERS} filters - The current filters
 * @param {'colors'|'habitats'|'names'} key - The filter group
 * @param {string} value - The choice
 * @returns {typeof EMPTY_FILTERS} The new filters
 */
export const toggleValue = (filters, key, value) => ({
  ...filters,
  [key]: toggle(filters[key], value),
})

/**
 * Turns a month on or off. Choosing a month ends "In bloom now".
 * @param {typeof EMPTY_FILTERS} filters - The current filters
 * @param {number} month - Month number 1-12
 * @param {number} currentMonth - Today's month number
 * @returns {typeof EMPTY_FILTERS} The new filters
 */
export const toggleMonth = (filters, month, currentMonth) => {
  const selected = filters.bloomNow ? [currentMonth] : filters.months
  return {
    ...filters,
    bloomNow: false,
    months: toggle(selected, month).sort((a, b) => a - b),
  }
}

/**
 * Turns "In bloom now" on or off. Turning it on replaces any chosen months.
 * @param {typeof EMPTY_FILTERS} filters - The current filters
 * @returns {typeof EMPTY_FILTERS} The new filters
 */
export const toggleBloomNow = (filters) => ({
  ...filters,
  bloomNow: !filters.bloomNow,
  months: [],
})

const matchesAny = (selected, plantValues) =>
  selected.length === 0 || selected.some((value) => plantValues.includes(value))

/**
 * Returns the matching plants, A-Z by lead name. Choices within one group widen
 * the result; different groups narrow it.
 * @param {Array} plants - Plants from the list query
 * @param {typeof EMPTY_FILTERS} filters - The filters
 * @param {number} currentMonth - Today's month number
 * @returns {Array} The matching plants
 */
export const filterPlants = (plants, filters, currentMonth) => {
  const query = normalizeSearchText(filters.q)
  const months = filters.bloomNow ? [currentMonth] : filters.months

  return plants
    .filter(
      (plant) =>
        (!query || allNamesOf(plant).some((name) => normalizeSearchText(name).includes(query))) &&
        matchesAny(filters.names.map(currentName), allNamesOf(plant).map(normalizeSearchText)) &&
        matchesAny(months, cleanValues(plant.floweringMonths).map(Number)) &&
        matchesAny(filters.colors, cleanValues(plant.flowerColor)) &&
        matchesAny(filters.habitats, cleanValues(plant.habitatType)),
    )
    .sort((a, b) => (commonNamesOf(a)[0] ?? '').localeCompare(commonNamesOf(b)[0] ?? ''))
}

/**
 * The colors at least one plant has, in the standard order.
 * @param {Array} plants - Plants from the list query
 * @returns {Array<{label: string, value: string}>} Color options
 */
export const getAvailableColors = (plants) => {
  const used = new Set(plants.flatMap((plant) => cleanValues(plant.flowerColor)))
  return FLOWER_COLOR_OPTIONS.filter(({ value }) => used.has(value))
}

const labelFor = (options, value) => options.find((option) => option.value === value)?.label

/**
 * The removable tags shown beside the result count. The search text has no tag;
 * the search field already shows it.
 * @param {typeof EMPTY_FILTERS} filters - The filters
 * @returns {Array<{key: string, label: string, next: typeof EMPTY_FILTERS}>} `next`
 *   is the filters with that tag removed
 */
export const getActiveTags = (filters) => [
  ...(filters.bloomNow
    ? [{ key: 'bloom', label: 'In bloom now', next: toggleBloomNow(filters) }]
    : []),
  ...filters.names.map((name) => ({
    key: `names-${name}`,
    label: titleCase(name),
    next: toggleValue(filters, 'names', name),
  })),
  ...filters.months.map((month) => ({
    key: `months-${month}`,
    label: MONTH_NAMES_MAP.get(month).fullName,
    next: { ...filters, months: toggle(filters.months, month) },
  })),
  ...filters.colors.map((color) => ({
    key: `colors-${color}`,
    label: labelFor(FLOWER_COLOR_OPTIONS, color),
    next: toggleValue(filters, 'colors', color),
  })),
  ...filters.habitats.map((habitat) => ({
    key: `habitats-${habitat}`,
    label: labelFor(HABITAT_OPTIONS, habitat),
    next: toggleValue(filters, 'habitats', habitat),
  })),
]

/**
 * Whether anything is narrowing the list.
 * @param {typeof EMPTY_FILTERS} filters - The filters
 * @returns {boolean} True when a search or filter is applied
 */
export const hasActiveFilters = (filters) =>
  Boolean(filters.q.trim()) || getActiveTags(filters).length > 0

/**
 * The result count sentence.
 * @param {number} shown - Matching plants
 * @param {number} total - All plants
 * @param {boolean} isFiltered - Whether a search or filter is applied
 * @returns {string} "12 of 67 plants", or "67 plants" when nothing is applied
 */
export const getCountLabel = (shown, total, isFiltered) =>
  `${isFiltered ? `${shown} of ${total}` : total} ${total === 1 ? 'plant' : 'plants'}`

/**
 * A plant's bloom months as sorted numbers, without repeats or unknown values.
 * @param {Object} plant - A plant from the list query
 * @returns {number[]} Month numbers 1-12
 */
export const getBloomMonths = (plant) =>
  [...new Set(cleanValues(plant?.floweringMonths).map(Number))]
    .filter((month) => MONTH_NAMES_MAP.has(month))
    .sort((a, b) => a - b)

/**
 * Orders plants by first bloom month, then last. Ties keep the order given, which
 * is A-Z from `filterPlants`. Plants with no months go last.
 * @param {Array} plants - Plants from the list query
 * @returns {Array} A new, sorted array
 */
export const sortByFirstBloom = (plants) => {
  const span = (plant) => {
    const months = getBloomMonths(plant)
    return months.length ? [months[0], months.at(-1)] : [13, 13]
  }
  return [...plants].sort((a, b) => {
    const [firstA, lastA] = span(a)
    const [firstB, lastB] = span(b)
    return firstA - firstB || lastA - lastB
  })
}

/**
 * How many plants bloom in each month, following every filter except month, so
 * the counts stay useful while months are chosen.
 * @param {Array} plants - Plants from the list query
 * @param {typeof EMPTY_FILTERS} filters - The filters
 * @param {number} currentMonth - Today's month number
 * @returns {Map<number, number>} Month number to plant count
 */
export const getMonthCounts = (plants, filters, currentMonth) => {
  const matches = filterPlants(plants, { ...filters, months: [], bloomNow: false }, currentMonth)
  const counts = new Map([...MONTH_NAMES_MAP.keys()].map((month) => [month, 0]))
  matches.forEach((plant) => {
    getBloomMonths(plant).forEach((month) => counts.set(month, counts.get(month) + 1))
  })
  return counts
}
