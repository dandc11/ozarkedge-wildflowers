/**
 * @jest-environment jsdom
 */

import React from 'react'

import {
  renderWithoutProviders as render,
  screen,
  fireEvent,
  act,
  within,
} from '../tests/utils/test-utils'
import plants from '../tests/mocks/plant-index.json'
import { EMPTY_FILTERS, filterPlants } from '../utilities/plantFilterUtil'

import PlantListGrid from './PlantListGrid'

jest.mock('./PlantImageCard', () => ({ plantName }) => (
  <div data-testid="plant-card">{plantName.commonName[0]}</div>
))

// useSearchParams reads the jsdom URL, as Next.js does after history.replaceState,
// so the grid's own URL writes are visible on the next render.
jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}))

// Stand-in for a navigation to /native-plants with the given query string
const setUrl = (query) =>
  window.history.replaceState(null, '', `/native-plants${query ? `?${query}` : ''}`)

const plantList = plants.map((plant, index) => ({ ...plant, slug: { current: `plant-${index}` } }))

const renderGrid = () => render(<PlantListGrid nativePlantList={plantList} />)

const cardCount = () => screen.queryAllByTestId('plant-card').length
const press = (name) => fireEvent.click(screen.getByRole('button', { name }))
const search = (value) =>
  fireEvent.change(screen.getByLabelText('Search by name'), { target: { value } })
const openMore = () => press(/^More filters/)

describe('PlantListGrid', () => {
  beforeEach(() => {
    setUrl('')
  })

  it('lists every plant and announces the count from one place', () => {
    renderGrid()

    expect(cardCount()).toBe(67)
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('67 plants')
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument()
  })

  it('links every card to its plant page', () => {
    renderGrid()

    const hrefs = screen
      .getAllByTestId('plant-card')
      .map((card) => card.closest('a').getAttribute('href'))
    const expected = filterPlants(plantList, EMPTY_FILTERS, 1).map(
      (plant) => `/native-plants/${plant.slug.current}`,
    )
    expect(hrefs).toEqual(expected)
  })

  it('updates the list with every letter typed', () => {
    renderGrid()
    search('mint')

    expect(cardCount()).toBe(5)
    expect(screen.getByRole('status')).toHaveTextContent('5 of 67 plants')
  })

  it('combines filters from the panel and removes one by its tag', () => {
    renderGrid()
    openMore()
    press('Purple')
    press('Glade')
    expect(cardCount()).toBe(18)

    press('October')
    expect(cardCount()).toBe(4)
    expect(screen.getByRole('button', { name: 'More filters (2)' })).toBeInTheDocument()

    press('Remove October')
    expect(cardCount()).toBe(18)
    expect(document.activeElement).toHaveClass('plant-results')
  })

  it('marks the count beside the search label while More filters is open', () => {
    const { container } = renderGrid()
    const count = container.querySelector('.plant-search-count')
    expect(count).toHaveTextContent('67 plants')
    expect(count).not.toHaveClass('is-open')

    openMore()
    expect(count).toHaveClass('is-open')
  })

  it("uses the server's month for In bloom now", () => {
    render(<PlantListGrid nativePlantList={plantList} currentMonth={12} />)
    press('In bloom now')

    expect(screen.getByRole('button', { name: 'December' })).toHaveAttribute('aria-pressed', 'true')
    expect(cardCount()).toBe(2)
  })

  it('keeps other address parameters when filters change or clear', () => {
    setUrl('utm_source=newsletter')
    renderGrid()
    press('December')
    expect(window.location.search).toBe('?utm_source=newsletter&months=12')

    press('Clear all')
    expect(window.location.search).toBe('?utm_source=newsletter')
  })

  it('drops a pending search write once the address has moved on', () => {
    jest.useFakeTimers()
    renderGrid()
    search('mint')
    // Back or Forward, before the grid has re-rendered
    setUrl('months=12')
    act(() => jest.runAllTimers())

    expect(window.location.search).toBe('?months=12')
    jest.useRealTimers()
  })

  it('closes More filters with Escape and returns focus to its button', () => {
    renderGrid()
    openMore()
    fireEvent.keyDown(screen.getByRole('button', { name: 'Purple' }), { key: 'Escape' })

    const moreButton = screen.getByRole('button', { name: 'More filters' })
    expect(moreButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.activeElement).toBe(moreButton)
  })

  it('offers no color that no plant has', () => {
    renderGrid()
    openMore()

    expect(screen.queryByRole('button', { name: 'Brown' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Green' })).not.toBeInTheDocument()
  })

  it('marks the current month while "In bloom now" is on', () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 7, 15))
    renderGrid()
    press('In bloom now')

    expect(screen.getByRole('button', { name: 'August' })).toHaveAttribute('aria-pressed', 'true')
    expect(cardCount()).toBe(38)
    jest.useRealTimers()
  })

  it('applies the filters in the address', () => {
    setUrl('months=12')
    renderGrid()

    expect(cardCount()).toBe(2)
    expect(screen.getByRole('button', { name: 'December' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('writes the filters to the address without adding history entries', () => {
    jest.useFakeTimers()
    const historyLength = window.history.length
    renderGrid()
    search('m')
    search('mint')
    act(() => jest.runAllTimers())

    expect(window.location.search).toBe('?q=mint')
    expect(window.history.length).toBe(historyLength)
    jest.useRealTimers()
  })

  describe('phone filter sheet', () => {
    beforeAll(() => {
      // jsdom has no modal dialogs
      HTMLDialogElement.prototype.showModal = function showModal() {
        this.open = true
      }
      HTMLDialogElement.prototype.close = function close() {
        this.open = false
        this.dispatchEvent(new Event('close'))
      }
    })

    it('filters inside the dialog, then returns focus to its button', () => {
      renderGrid()
      press('Filters')
      const sheet = screen.getByRole('dialog', { name: 'Filters' })
      fireEvent.click(within(sheet).getByRole('button', { name: 'December' }))
      fireEvent.click(within(sheet).getByRole('button', { name: 'Show 2 plants' }))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(cardCount()).toBe(2)
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filters (1)' }))
    })

    it('clears the sheet filters but keeps the search text', () => {
      renderGrid()
      search('mint')
      press('Filters')
      const sheet = screen.getByRole('dialog')
      fireEvent.click(within(sheet).getByRole('button', { name: 'December' }))
      fireEvent.click(within(sheet).getByRole('button', { name: 'Clear' }))

      expect(cardCount()).toBe(5)
    })
  })

  it('follows later URL changes while staying mounted, clearing filters the URL drops', () => {
    setUrl('months=10&colors=purple')
    const { rerender } = renderGrid()

    // The menu's "All n" link for a new month
    setUrl('months=12')
    rerender(<PlantListGrid nativePlantList={plantList} />)
    expect(cardCount()).toBe(2)

    // The menu's "All plants A–Z" link
    setUrl('')
    rerender(<PlantListGrid nativePlantList={plantList} />)
    expect(cardCount()).toBe(67)
  })

  it('resets picked filters and their controls when a menu link opens the bare page', () => {
    const { rerender } = renderGrid()
    openMore()
    press('Purple')
    press('Glade')

    const params = new URLSearchParams(window.location.search)
    expect(params.get('colors')).toBe('purple')
    expect(params.get('habitats')).toBe('Glade')
    // The grid sees its own write before any link is followed
    rerender(<PlantListGrid nativePlantList={plantList} />)

    setUrl('')
    rerender(<PlantListGrid nativePlantList={plantList} />)

    expect(cardCount()).toBe(67)
    expect(screen.getByRole('button', { name: 'Purple' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Glade' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('writes pending search text before a click can navigate', () => {
    jest.useFakeTimers()
    renderGrid()
    search('mint')
    expect(window.location.search).toBe('')

    fireEvent.click(screen.getAllByTestId('plant-card')[0])
    expect(window.location.search).toBe('?q=mint')
    jest.useRealTimers()
  })

  it('offers Clear all when nothing matches', () => {
    renderGrid()
    search('zzz')

    expect(screen.getByText(/No plants match all of these/)).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear all' })[0])
    expect(cardCount()).toBe(67)
  })
})
