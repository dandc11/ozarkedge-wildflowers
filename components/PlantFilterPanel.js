'use client'
import React, { useRef, useState } from 'react'
import cx from 'classnames'

import { toggleBloomNow } from '../utilities/plantFilterUtil'

import { ColorFilter, HabitatFilter, MonthFilter } from './PlantFilterGroups'

const MORE_FILTERS_ID = 'plant-more-filters'

/**
 * The search field and filter controls above the plant list.
 *
 * @param {Object} props - The props object.
 * @param {Object} props.filters - The applied filters.
 * @param {number} props.currentMonth - Today's month number.
 * @param {Array} props.colorOptions - Colors at least one plant has.
 * @param {string} props.countLabel - The result count, shown while "More filters" is open.
 * @param {boolean} props.isMoreOpen - Whether color and habitat are showing.
 * @param {(isOpen: boolean) => void} props.onMoreOpenChange - Opens or closes them.
 * @param {(filters: Object) => void} props.onChange - Receives the new filters.
 * @returns {JSX.Element}
 */
const PlantFilterPanel = ({
  filters,
  currentMonth,
  colorOptions,
  countLabel,
  isMoreOpen,
  onMoreOpenChange,
  onChange,
}) => {
  const moreButtonRef = useRef(null)
  const hiddenCount = filters.colors.length + filters.habitats.length

  const closeOnEscape = (event) => {
    if (event.key !== 'Escape' || !isMoreOpen) return
    event.preventDefault()
    onMoreOpenChange(false)
    moreButtonRef.current?.focus()
  }

  return (
    <div className="plant-filters" role="search" onKeyDown={closeOnEscape}>
      <div className="plant-filters-row">
        <div className="plant-search">
          <div className="plant-search-label">
            <label htmlFor="plant-search">Search by name</label>
            {isMoreOpen && <span className="plant-search-count">{countLabel}</span>}
          </div>
          <input
            id="plant-search"
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Try mint, liatris or sunflower"
            value={filters.q}
            onChange={(event) => onChange({ ...filters, q: event.target.value })}
          />
        </div>
        <button
          type="button"
          className="filter-chip filter-bloom"
          aria-pressed={filters.bloomNow}
          onClick={() => onChange(toggleBloomNow(filters))}
        >
          In bloom now
        </button>
        <button
          ref={moreButtonRef}
          type="button"
          className={cx('filter-chip filter-more', { 'has-choices': hiddenCount > 0 })}
          aria-expanded={isMoreOpen}
          aria-controls={MORE_FILTERS_ID}
          onClick={() => onMoreOpenChange(!isMoreOpen)}
        >
          More filters{hiddenCount > 0 && ` (${hiddenCount})`}
        </button>
      </div>
      <MonthFilter filters={filters} currentMonth={currentMonth} onChange={onChange} />
      <div id={MORE_FILTERS_ID} className="plant-filters-more" hidden={!isMoreOpen}>
        <ColorFilter filters={filters} colorOptions={colorOptions} onChange={onChange} />
        <HabitatFilter filters={filters} onChange={onChange} />
      </div>
    </div>
  )
}

export default PlantFilterPanel
