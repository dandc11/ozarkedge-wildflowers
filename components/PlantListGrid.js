'use client'
import React, { useMemo, useRef, useState } from 'react'
import cx from 'classnames'

import { getCurrentMonthNumber } from '../utilities/helperUtil'
import {
  EMPTY_FILTERS,
  filterPlants,
  getActiveTags,
  getAvailableColors,
  getCountLabel,
  hasActiveFilters,
} from '../utilities/plantFilterUtil'
import usePinnedFilters from '../hooks/usePinnedFilters'
import useUrlFilters from '../hooks/useUrlFilters'

import CustomLink from './CustomLink'
import PlantFilterPanel from './PlantFilterPanel'
import PlantImageCard from './PlantImageCard'

/**
 * The filter panel, result count and every matching plant.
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
  const resultsRef = useRef(null)
  const { barRef, sentinelRef, dockRef, isPinned } = usePinnedFilters()

  const colorOptions = useMemo(() => getAvailableColors(nativePlantList), [nativePlantList])
  const plants = filterPlants(nativePlantList, filters, currentMonth)
  const isFiltered = hasActiveFilters(filters)
  const countLabel = getCountLabel(plants.length, nativePlantList.length, isFiltered)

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

      <div
        ref={barRef}
        className={cx('plant-pinned-bar', { 'is-pinned': isPinned })}
        aria-hidden="true"
      >
        <span className="plant-pinned-title">Native Wildflowers</span>
        <span className="plant-pinned-count">{countLabel}</span>
      </div>

      <div ref={sentinelRef} />
      <div ref={dockRef} className={cx('plant-filter-dock', { 'is-pinned': isPinned })}>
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
        </div>

        {plants.length === 0 ? (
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
        ) : (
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
