'use client'
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'
import cx from 'classnames'

import { getCurrentMonthNumber } from '../utilities/helperUtil'
import {
  EMPTY_FILTERS,
  filterPlants,
  getActiveTags,
  getAvailableColors,
  getCountLabel,
  getMonthCounts,
  hasActiveFilters,
  sortByFirstBloom,
  toggleMonth,
} from '../utilities/plantFilterUtil'
import usePinnedFilters from '../hooks/usePinnedFilters'
import useUrlFilters from '../hooks/useUrlFilters'
import useUrlView from '../hooks/useUrlView'

import CustomLink from './CustomLink'
import PlantCalendar from './PlantCalendar'
import PlantFilterPanel from './PlantFilterPanel'
import PlantImageCard from './PlantImageCard'
import PlantViewSwitch from './PlantViewSwitch'

/**
 * The filter panel, result count and every matching plant, as cards or a calendar.
 *
 * @param {Object} props - The props object.
 * @param {Array} props.nativePlantList - The list of native plants.
 * @param {number} [props.currentMonth] - The server's month, so server and browser
 *   renders agree.
 * @returns {JSX.Element}
 */
const PlantListGrid = ({ nativePlantList, currentMonth = getCurrentMonthNumber() }) => {
  const [filters, setFilters] = useUrlFilters()
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const [view, setView] = useUrlView()
  const [order, setOrder] = useState('bloom')
  const resultsRef = useRef(null)
  const scrollToResultsRef = useRef(false)
  const { barRef, sentinelRef, dockRef, isPinned } = usePinnedFilters(view)
  const isCalendar = view === 'calendar'

  const colorOptions = useMemo(() => getAvailableColors(nativePlantList), [nativePlantList])
  const plants = filterPlants(nativePlantList, filters, currentMonth)
  const isFiltered = hasActiveFilters(filters)
  const countLabel = getCountLabel(plants.length, nativePlantList.length, isFiltered)

  // Runs after usePinnedFilters has measured the new view's panel
  useLayoutEffect(() => {
    if (!scrollToResultsRef.current) return
    scrollToResultsRef.current = false
    const covered =
      parseFloat(document.documentElement.style.getPropertyValue('--pinned-offset')) || 0
    const gap = parseFloat(getComputedStyle(resultsRef.current).marginTop) || 0
    const top = resultsRef.current.getBoundingClientRect().top + window.scrollY - covered - gap
    window.scrollTo({ top, behavior: 'instant' })
  }, [view])

  // The new view is a different height, so the old scroll position means nothing
  const switchFromPinnedBar = (next) => {
    if (next === view) return
    scrollToResultsRef.current = true
    setIsMoreOpen(false)
    setView(next)
  }

  // The pressed tag or button disappears, so focus would otherwise drop to the page
  const removeFilters = (next) => {
    setFilters(next)
    resultsRef.current?.focus()
  }

  return (
    <div className="plant-list-layout-wrapper">
      <p className="sr-only" role="status">
        {countLabel}
      </p>

      {/* Hidden with `visibility` until pinned, which also takes the switch out of reach */}
      <div ref={barRef} className={cx('plant-pinned-bar', { 'is-pinned': isPinned })}>
        <span className="plant-pinned-title" aria-hidden="true">
          Native Wildflowers
        </span>
        <span className="plant-pinned-count" aria-hidden="true">
          {countLabel}
        </span>
        <PlantViewSwitch view={view} onChange={switchFromPinnedBar} />
      </div>

      <div ref={sentinelRef} />
      <div
        ref={dockRef}
        className={cx('plant-filter-dock', {
          'is-pinned': isPinned,
          'is-calendar': isCalendar,
        })}
      >
        <PlantFilterPanel
          filters={filters}
          currentMonth={currentMonth}
          colorOptions={colorOptions}
          matchCount={plants.length}
          countLabel={countLabel}
          isMoreOpen={isMoreOpen}
          onMoreOpenChange={setIsMoreOpen}
          onChange={setFilters}
        />
      </div>

      <section
        id="plantListSection"
        className="plant-list-container"
        onFocus={isPinned ? () => setIsMoreOpen(false) : undefined}
      >
        <h2 className="sr-only">Plants</h2>
        <div ref={resultsRef} className="plant-results" tabIndex={-1}>
          <p className="plant-count">{countLabel}</p>
          {getActiveTags(filters).map(({ key, label, next }) => (
            <button
              key={key}
              type="button"
              className="filter-tag"
              aria-label={`Remove ${label}`}
              onClick={() => removeFilters(next)}
            >
              {label} <span aria-hidden="true">×</span>
            </button>
          ))}
          {isFiltered && (
            <button
              type="button"
              className="filter-clear"
              onClick={() => removeFilters(EMPTY_FILTERS)}
            >
              Clear all
            </button>
          )}
          {isCalendar && (
            <label className="plant-order">
              Order
              <select value={order} onChange={(event) => setOrder(event.target.value)}>
                <option value="bloom">First to bloom</option>
                <option value="name">Name, A–Z</option>
              </select>
            </label>
          )}
          <PlantViewSwitch view={view} onChange={setView} />
        </div>

        {/* The calendar stays with no matches: its headings may hold focus and undo the choice */}
        {isCalendar && (
          <PlantCalendar
            plants={order === 'bloom' ? sortByFirstBloom(plants) : plants}
            monthCounts={getMonthCounts(nativePlantList, filters, currentMonth)}
            chosenMonths={filters.bloomNow ? [currentMonth] : filters.months}
            currentMonth={currentMonth}
            onToggleMonth={(month) => setFilters(toggleMonth(filters, month, currentMonth))}
          />
        )}
        {plants.length === 0 && (
          <div className="plant-no-matches">
            <p>No plants match all of these. Try removing a filter.</p>
            <button
              type="button"
              className="filter-chip"
              onClick={() => removeFilters(EMPTY_FILTERS)}
            >
              Clear all
            </button>
          </div>
        )}
        {!isCalendar && plants.length > 0 && (
          <ul className="plant-card-grid" role="list">
            {plants.map((plant, index) => (
              <li key={plant.slug?.current ?? index}>
                <CustomLink
                  className="plant-card-link"
                  docType="nativePlant"
                  slug={plant.slug?.current}
                >
                  <PlantImageCard
                    image={plant.previewImage}
                    plantName={plant.plantName}
                    floweringMonths={plant.floweringMonths}
                    habitatType={plant.habitatType}
                  />
                </CustomLink>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default PlantListGrid
