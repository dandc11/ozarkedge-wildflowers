/**
 * @jest-environment jsdom
 */

import React from 'react'

import {
  renderWithoutProviders as render,
  screen,
  fireEvent,
  within,
} from '../tests/utils/test-utils'
import plants from '../tests/mocks/plant-index.json'

import PlantListGrid from './PlantListGrid'

jest.mock('./PlantImageCard', () => ({ plantName }) => (
  <div data-testid="plant-card">{plantName.commonName[0]}</div>
))

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}))

const setUrl = (query) =>
  window.history.replaceState(null, '', `/native-plants${query ? `?${query}` : ''}`)

const plantList = plants.map((plant, index) => ({ ...plant, slug: { current: `plant-${index}` } }))

const renderGrid = () => render(<PlantListGrid nativePlantList={plantList} currentMonth={12} />)

// Both switches, the table and the phone list are in the document: CSS picks one
const resultsRow = () => within(document.querySelector('.plant-results'))
const pinnedBar = () => within(document.querySelector('.plant-pinned-bar'))
const table = () => screen.getByRole('table', { name: 'Months each plant blooms' })
// Leaves out the headings and the "Plants in bloom" row
const rows = () => within(table()).getAllByRole('row').slice(2)
const rowFor = (name) =>
  rows().find((row) => within(row).queryByRole('link', { name: new RegExp(`^${name} \\(`) }))
const heading = (month) => within(table()).getByRole('button', { name: new RegExp(`^${month},`) })
const chip = (month) => screen.getByRole('button', { name: month })
const press = (scope, name) => fireEvent.click(scope.getByRole('button', { name }))

describe('PlantListGrid calendar view', () => {
  beforeAll(() => {
    window.scrollTo = jest.fn()
  })

  beforeEach(() => {
    setUrl('')
    window.scrollTo.mockClear()
  })

  it('shows cards by default', () => {
    renderGrid()

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(resultsRow().getByRole('button', { name: 'Cards' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('opens the calendar from the address', () => {
    setUrl('view=calendar')
    renderGrid()

    expect(rows()).toHaveLength(67)
    expect(screen.queryByTestId('plant-card')).not.toBeInTheDocument()
  })

  it('keeps the filters when the view changes, and the view when filters clear', () => {
    setUrl('months=12&utm_source=news')
    renderGrid()

    press(resultsRow(), 'Calendar')
    expect(rows()).toHaveLength(2)
    expect(window.location.search).toBe('?months=12&utm_source=news&view=calendar')

    press(resultsRow(), 'Clear all')
    expect(rows()).toHaveLength(67)
    expect(window.location.search).toBe('?utm_source=news&view=calendar')

    press(resultsRow(), 'Cards')
    expect(window.location.search).toBe('?utm_source=news')
  })

  it('scrolls to the results after switching from the pinned bar only', () => {
    renderGrid()

    press(resultsRow(), 'Calendar')
    expect(window.scrollTo).not.toHaveBeenCalled()

    press(pinnedBar(), 'Cards')
    expect(window.scrollTo).toHaveBeenCalledTimes(1)
    expect(screen.getAllByTestId('plant-card')).toHaveLength(67)
  })

  it('keeps month headings and chips on the same selection', () => {
    setUrl('view=calendar')
    renderGrid()

    fireEvent.click(heading('April'))
    expect(chip('April')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(chip('May'))
    expect(heading('May')).toHaveAttribute('aria-pressed', 'true')
    expect(window.location.search).toBe('?view=calendar&months=4,5')

    fireEvent.click(heading('April'))
    expect(chip('April')).toHaveAttribute('aria-pressed', 'false')
  })

  it('counts the plants in bloom each month in a row of its own', () => {
    setUrl('view=calendar')
    renderGrid()

    const row = within(table()).getByRole('row', { name: /^Plants in bloom/ })
    const counts = [...row.querySelectorAll('.plant-cal-month')].map((c) => Number(c.textContent))
    expect(counts).toEqual(
      Array.from(
        { length: 12 },
        (_, i) => plants.filter((p) => p.floweringMonths.includes(i + 1)).length,
      ),
    )
    expect(heading('December')).toHaveTextContent(/^Dec$/)
    expect(heading('December')).toHaveAccessibleName(/current month/)
  })

  it('shows plants that bloom in any chosen month', () => {
    setUrl('view=calendar&months=4,5')
    renderGrid()

    const expected = plants.filter((p) => p.floweringMonths.some((m) => m === 4 || m === 5))
    expect(rows()).toHaveLength(expected.length)
  })

  it('turns "In bloom now" into chosen months when a heading is pressed', () => {
    setUrl('view=calendar&bloom=now')
    renderGrid()
    expect(heading('December')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(heading('April'))
    expect(window.location.search).toBe('?view=calendar&months=4,12')
  })

  it('draws a separate bar for each run of months, and says which months', () => {
    setUrl('view=calendar&q=hyacinth')
    renderGrid()
    const row = rowFor('Wild hyacinth')

    // April to May, then August
    expect(row.querySelectorAll('.plant-cal-bar.is-start')).toHaveLength(2)
    expect(row.querySelectorAll('.plant-cal-bar.is-end')).toHaveLength(2)
    expect(within(row).getAllByText('In bloom')).toHaveLength(3)
    expect(screen.getByText('Blooms in April, May, and August')).toBeInTheDocument()
  })

  it('orders by first bloom, or by name', () => {
    setUrl('view=calendar')
    renderGrid()
    const firstName = () => within(rows()[0]).getByRole('link').textContent

    expect(firstName()).toMatch(/^Bloodroot|^Rose Verbena/)

    fireEvent.change(screen.getByLabelText('Order'), { target: { value: 'name' } })
    expect(firstName()).toMatch(/^Arkansas calamint/)
  })

  it('opens plant links in a new tab, and card links in the same one', () => {
    renderGrid()
    screen.getAllByTestId('plant-card').forEach((card) => {
      expect(card.closest('a')).not.toHaveAttribute('target')
    })

    press(resultsRow(), 'Calendar')
    const link = within(rowFor('Ashy sunflower')).getByRole('link')
    expect(link).toHaveAttribute('href', '/native-plants/plant-1')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAccessibleName('Ashy sunflower (opens in a new tab)')
  })

  it('shows the no matches message under the month headings', () => {
    setUrl('view=calendar&q=zzz')
    renderGrid()

    expect(rows()).toHaveLength(0)
    expect(screen.getByText(/No plants match all of these/)).toBeInTheDocument()
  })

  it('keeps focus on a month heading that matches nothing', () => {
    setUrl('view=calendar')
    renderGrid()
    const january = heading('January')
    january.focus()
    fireEvent.click(january)

    expect(rows()).toHaveLength(0)
    expect(document.activeElement).toBe(january)
    expect(january).toHaveAttribute('aria-pressed', 'true')
  })
})
