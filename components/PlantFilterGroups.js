'use client'
import React from 'react'
import cx from 'classnames'

import { HABITAT_OPTIONS, MONTH_NAMES_MAP, MONTH_OPTIONS } from '../utilities/constants'
import { toggleMonth, toggleValue } from '../utilities/plantFilterUtil'

const ChipGroup = ({ legend, className, children }) => (
  <fieldset className={cx('filter-group', className)}>
    <legend>{legend}</legend>
    <div className="filter-chips">{children}</div>
  </fieldset>
)

const Chip = ({ pressed, onClick, children, ...props }) => (
  <button type="button" className="filter-chip" aria-pressed={pressed} onClick={onClick} {...props}>
    {children}
  </button>
)

export const MonthFilter = ({ filters, currentMonth, onChange }) => (
  <ChipGroup legend="Flowering month" className="filter-months">
    {MONTH_OPTIONS.map(({ label, value }) => (
      <Chip
        key={value}
        aria-label={label}
        pressed={filters.bloomNow ? value === currentMonth : filters.months.includes(value)}
        onClick={() => onChange(toggleMonth(filters, value, currentMonth))}
      >
        {MONTH_NAMES_MAP.get(value).abbreviation}
      </Chip>
    ))}
  </ChipGroup>
)

export const ColorFilter = ({ filters, colorOptions, onChange }) => (
  <ChipGroup legend="Flower color">
    {colorOptions.map(({ label, value }) => (
      <Chip
        key={value}
        pressed={filters.colors.includes(value)}
        onClick={() => onChange(toggleValue(filters, 'colors', value))}
      >
        <span className="filter-swatch" data-color={value} aria-hidden="true" />
        {label}
      </Chip>
    ))}
  </ChipGroup>
)

export const HabitatFilter = ({ filters, onChange }) => (
  <ChipGroup legend="Habitat">
    {HABITAT_OPTIONS.map(({ label, value }) => (
      <Chip
        key={value}
        pressed={filters.habitats.includes(value)}
        onClick={() => onChange(toggleValue(filters, 'habitats', value))}
      >
        {label}
      </Chip>
    ))}
  </ChipGroup>
)
