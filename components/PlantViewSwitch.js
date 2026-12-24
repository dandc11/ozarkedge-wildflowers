'use client'
import React from 'react'
import { HiOutlineCalendar, HiOutlineSquares2X2 } from 'react-icons/hi2'

const VIEWS = [
  { value: 'cards', label: 'Cards', Icon: HiOutlineSquares2X2 },
  { value: 'calendar', label: 'Calendar', Icon: HiOutlineCalendar },
]

/**
 * The two buttons that change how the plant list is shown.
 *
 * @param {Object} props - The props object.
 * @param {'cards'|'calendar'} props.view - The current view.
 * @param {(view: 'cards'|'calendar') => void} props.onChange - Receives the chosen view.
 * @returns {JSX.Element}
 */
const PlantViewSwitch = ({ view, onChange }) => (
  <div className="plant-view-switch" role="group" aria-label="View">
    {VIEWS.map(({ value, label, Icon }) => (
      <button
        key={value}
        type="button"
        aria-pressed={view === value}
        onClick={() => onChange(value)}
      >
        <Icon aria-hidden="true" />
        {label}
      </button>
    ))}
  </div>
)

export default PlantViewSwitch
