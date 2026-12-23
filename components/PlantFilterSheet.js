'use client'
import React, { useEffect, useRef } from 'react'

import { ColorFilter, HabitatFilter, MonthFilter } from './PlantFilterGroups'

/**
 * The phone filter sheet: month, color and habitat in a modal dialog, which
 * traps focus and closes with Escape.
 *
 * @param {Object} props - The props object.
 * @param {Object} props.filters - The applied filters.
 * @param {number} props.currentMonth - Today's month number.
 * @param {Array} props.colorOptions - Colors at least one plant has.
 * @param {number} props.matchCount - How many plants match.
 * @param {string} props.countLabel - The result count, announced while the sheet is open.
 * @param {(filters: Object) => void} props.onChange - Receives the new filters.
 * @param {() => void} props.onClose - Called once the sheet has closed.
 * @returns {JSX.Element}
 */
const PlantFilterSheet = ({
  filters,
  currentMonth,
  colorOptions,
  matchCount,
  countLabel,
  onChange,
  onClose,
}) => {
  const dialogRef = useRef(null)
  const close = () => dialogRef.current.close()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()

    // The wide layout shows these filters in the panel
    const wide = window.matchMedia?.('(width >= 600px)')
    const closeWhenWide = () => wide.matches && dialog.close()
    wide?.addEventListener('change', closeWhenWide)
    return () => wide?.removeEventListener('change', closeWhenWide)
  }, [])

  // A click on the backdrop lands on the dialog element itself
  const closeOnBackdrop = (event) => {
    if (event.target === dialogRef.current) close()
  }

  const clear = () =>
    onChange({ ...filters, months: [], colors: [], habitats: [], bloomNow: false })

  return (
    <dialog
      ref={dialogRef}
      className="plant-sheet"
      aria-labelledby="plant-sheet-title"
      onClick={closeOnBackdrop}
      onClose={onClose}
    >
      <div className="plant-sheet-content">
        {/* The page's own announcement is unreachable behind a modal dialog */}
        <p className="sr-only" role="status">
          {countLabel}
        </p>
        <div className="plant-sheet-header">
          <h2 id="plant-sheet-title" className="text-display">
            Filters
          </h2>
          <button
            type="button"
            className="plant-sheet-close"
            aria-label="Close filters"
            onClick={close}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="plant-sheet-body">
          <MonthFilter filters={filters} currentMonth={currentMonth} onChange={onChange} />
          <ColorFilter filters={filters} colorOptions={colorOptions} onChange={onChange} />
          <HabitatFilter filters={filters} onChange={onChange} />
        </div>
        <div className="plant-sheet-footer">
          <button type="button" className="filter-chip" onClick={clear}>
            Clear
          </button>
          <button type="button" className="plant-sheet-show" onClick={close}>
            Show {matchCount} {matchCount === 1 ? 'plant' : 'plants'}
          </button>
        </div>
      </div>
    </dialog>
  )
}

export default PlantFilterSheet
