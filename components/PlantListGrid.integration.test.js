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

import PlantListGrid from './PlantListGrid'

jest.mock('./CustomLink', () => ({ children }) => <>{children}</>)

jest.mock('./PlantImageCard', () => ({ plantName }) => (
  <div data-testid="plant-card">{plantName.commonName[0]}</div>
))

let queryString = ''
jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(queryString),
}))

const plantList = plants.map((plant, index) => ({ ...plant, slug: { current: `plant-${index}` } }))

const renderGrid = () => render(<PlantListGrid nativePlantList={plantList} />)

const cardCount = () => screen.queryAllByTestId('plant-card').length
const press = (name) => fireEvent.click(screen.getByRole('button', { name }))
const search = (value) =>
  fireEvent.change(screen.getByLabelText('Search by name'), { target: { value } })
const openMore = () => press(/^More filters/)

describe('PlantListGrid', () => {
  beforeEach(() => {
    queryString = ''
    window.history.replaceState(null, '', '/native-plants')
  })

  it('lists every plant and announces the count from one place', () => {
    renderGrid()

    expect(cardCount()).toBe(67)
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('67 plants')
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument()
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

  it('shows the count beside the search label only while More filters is open', () => {
    const { container } = renderGrid()
    expect(container.querySelector('.plant-search-count')).not.toBeInTheDocument()

    openMore()
    expect(container.querySelector('.plant-search-count')).toHaveTextContent('67 plants')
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
    queryString = 'months=12'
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

  it('offers Clear all when nothing matches', () => {
    renderGrid()
    search('zzz')

    expect(screen.getByText(/No plants match all of these/)).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear all' })[0])
    expect(cardCount()).toBe(67)
  })
})
