'use client'
import React, { useRef, useState } from 'react'
import cx from 'classnames'

import { toggleBloomNow } from '../utilities/plantFilterUtil'

import { ColorFilter, HabitatFilter, MonthFilter } from './PlantFilterGroups'
import PlantFilterSheet from './PlantFilterSheet'

const MORE_FILTERS_ID = 'plant-more-filters'

/**
 * The search field and filter controls above the plant list.
 *
 * @param {Object} props - The props object.
 * @param {Object} props.filters - The applied filters.
 * @param {number} props.currentMonth - Today's month number.
 * @param {Array} props.colorOptions - Colors at least one plant has.
 * @param {number} props.matchCount - How many plants match.
 * @param {string} props.countLabel - The result count, shown beside the search
 *   label while "More filters" is open, or on phones while typing.
 * @param {boolean} props.isMoreOpen - Whether color and habitat are showing.
 * @param {(isOpen: boolean) => void} props.onMoreOpenChange - Opens or closes them.
 * @param {(filters: Object) => void} props.onChange - Receives the new filters.
 * @returns {JSX.Element}
 */
const PlantFilterPanel = ({
  filters,
  currentMonth,
  colorOptions,
  matchCount,
  countLabel,
  isMoreOpen,
  onMoreOpenChange,
  onChange,
}) => {
  const moreButtonRef = useRef(null)
  const sheetButtonRef = useRef(null)
  const searchRef = useRef(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const hiddenCount = filters.colors.length + filters.habitats.length
  const sheetCount = hiddenCount + filters.months.length

  const closeOnEscape = (event) => {
    // The sheet handles its own Escape
    if (event.key !== 'Escape' || !isMoreOpen || event.target.closest('dialog')) return
    event.preventDefault()
    onMoreOpenChange(false)
    moreButtonRef.current?.focus()
  }

  const closeSheet = () => {
    setIsSheetOpen(false)
    sheetButtonRef.current?.focus()
    // The button is hidden if the screen widened while the sheet was open
    if (document.activeElement !== sheetButtonRef.current) searchRef.current?.focus()
  }

  return (
    <div className="plant-filters" role="search" onKeyDown={closeOnEscape}>
      <div className="plant-filters-row">
        <div className="plant-search">
          <div className="plant-search-label">
            <label htmlFor="plant-search">Search by name</label>
            <span className={cx('plant-search-count', { 'is-open': isMoreOpen })}>
              {countLabel}
            </span>
          </div>
          <input
            ref={searchRef}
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
        <button
          ref={sheetButtonRef}
          type="button"
          className={cx('filter-chip filter-sheet-button', { 'has-choices': sheetCount > 0 })}
          aria-haspopup="dialog"
          onClick={() => setIsSheetOpen(true)}
        >
          Filters{sheetCount > 0 && ` (${sheetCount})`}
        </button>
      </div>
      <MonthFilter filters={filters} currentMonth={currentMonth} onChange={onChange} />
      <div id={MORE_FILTERS_ID} className="plant-filters-more" hidden={!isMoreOpen}>
        <ColorFilter filters={filters} colorOptions={colorOptions} onChange={onChange} />
        <HabitatFilter filters={filters} onChange={onChange} />
      </div>
      {isSheetOpen && (
        <PlantFilterSheet
          filters={filters}
          currentMonth={currentMonth}
          colorOptions={colorOptions}
          matchCount={matchCount}
          countLabel={countLabel}
          onChange={onChange}
          onClose={closeSheet}
        />
      )}
    </div>
  )
}

export default PlantFilterPanel
