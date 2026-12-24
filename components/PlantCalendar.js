'use client'
import React from 'react'
import cx from 'classnames'
import { HiOutlineArrowTopRightOnSquare } from 'react-icons/hi2'

import { MONTH_NAMES_MAP } from '../utilities/constants'
import { titleCase } from '../utilities/helperUtil'
import { formatBloomMonths } from '../utilities/menuUtil'
import { getBloomMonths } from '../utilities/plantFilterUtil'

import CustomLink from './CustomLink'

const MONTHS = [...MONTH_NAMES_MAP].map(([value, names]) => ({ value, ...names }))
const listFormat = new Intl.ListFormat('en-US', { style: 'long', type: 'conjunction' })

const toNames = (value) => [value].flat().filter(Boolean)

const toRow = (plant, index) => {
  const [name = '', ...otherNames] = toNames(plant.plantName?.commonName).map(titleCase)
  const [botanicalName = ''] = toNames(plant.plantName?.botanicalName).map(titleCase)
  return {
    key: plant.slug?.current ?? index,
    slug: plant.slug?.current,
    name,
    otherNames: otherNames.join(', '),
    botanicalName,
    months: getBloomMonths(plant),
  }
}

const PlantLink = ({ slug, name }) => (
  <CustomLink className="plant-cal-link" docType="nativePlant" slug={slug} newTab>
    <span>
      {name}
      <span className="sr-only"> (opens in a new tab)</span>
    </span>
    <HiOutlineArrowTopRightOnSquare aria-hidden="true" />
  </CustomLink>
)

// Consecutive months join into one bar: only the ends of a run are rounded
const Bar = ({ month, months, chosen }) =>
  months.includes(month) && (
    <span
      className={cx('plant-cal-bar', {
        'is-start': !months.includes(month - 1),
        'is-end': !months.includes(month + 1),
        'is-pale': chosen.length > 0 && !chosen.includes(month),
      })}
      aria-hidden="true"
    />
  )

const MonthToggle = ({ month, count, isPressed, isNow, onToggle, children }) => (
  <button
    type="button"
    className="plant-month-toggle"
    aria-pressed={isPressed}
    aria-label={`${month.fullName}, ${count} ${count === 1 ? 'plant' : 'plants'} in bloom${isNow ? ', current month' : ''}`}
    onClick={() => onToggle(month.value)}
  >
    {children}
  </button>
)

/**
 * The plant list as a bloom calendar: a table on wide screens and a list on
 * phones. CSS shows one of the two.
 *
 * @param {Object} props - The props object.
 * @param {Array} props.plants - The matching plants, in display order.
 * @param {Map<number, number>} props.monthCounts - Plants in bloom each month.
 * @param {number[]} props.chosenMonths - The months being filtered on.
 * @param {number} props.currentMonth - Today's month number.
 * @param {(month: number) => void} props.onToggleMonth - Turns a month filter on or off.
 * @returns {JSX.Element}
 */
const PlantCalendar = ({ plants, monthCounts, chosenMonths, currentMonth, onToggleMonth }) => {
  const rows = plants.map(toRow)
  const toggleProps = (month) => ({
    month,
    count: monthCounts.get(month.value),
    isPressed: chosenMonths.includes(month.value),
    isNow: month.value === currentMonth,
    onToggle: onToggleMonth,
  })

  return (
    <div className="plant-calendar">
      <table className="plant-cal-table">
        <caption className="sr-only">Months each plant blooms</caption>
        <thead>
          <tr>
            <th scope="col" className="plant-cal-name-col">
              Plant
              <span className="plant-cal-counts-label" aria-hidden="true">
                Plants in bloom
              </span>
            </th>
            <th scope="col" className="plant-cal-botanical-col">
              Botanical name
              <span className="plant-cal-counts-label" aria-hidden="true">
                Plants in bloom
              </span>
            </th>
            {MONTHS.map((month) => (
              // The short name keeps cells from repeating the button's long label
              <th key={month.value} scope="col" aria-label={month.fullName}>
                <MonthToggle {...toggleProps(month)}>
                  {month.abbreviation}
                  <span className="plant-month-count">{monthCounts.get(month.value)}</span>
                  {/* Empty in other months, so every name and count sits at the same height */}
                  <span className="plant-month-now">{month.value === currentMonth && 'now'}</span>
                </MonthToggle>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, slug, name, otherNames, botanicalName, months }) => (
            <tr key={key}>
              <th scope="row">
                <PlantLink slug={slug} name={name} />
                {otherNames && <span className="plant-cal-sub">also {otherNames}</span>}
                <span className="plant-cal-sub plant-cal-inline-botanical">{botanicalName}</span>
              </th>
              <td className="plant-cal-botanical-col">{botanicalName}</td>
              {MONTHS.map(({ value }) => (
                <td
                  key={value}
                  className={cx('plant-cal-month', { 'is-chosen': chosenMonths.includes(value) })}
                >
                  <Bar month={value} months={months} chosen={chosenMonths} />
                  {months.includes(value) && <span className="sr-only">In bloom</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="plant-cal-phone">
        <div className="plant-cal-months" role="group" aria-label="Filter by month">
          {MONTHS.map((month) => (
            <MonthToggle key={month.value} {...toggleProps(month)}>
              {month.fullName[0]}
            </MonthToggle>
          ))}
        </div>
        <ul role="list">
          {rows.map(({ key, slug, name, otherNames, botanicalName, months }) => (
            <li key={key}>
              <div className="plant-cal-item-head">
                <PlantLink slug={slug} name={name} />
                {months.length > 0 && (
                  <>
                    <span className="plant-cal-range" aria-hidden="true">
                      {formatBloomMonths(months)}
                    </span>
                    <span className="sr-only">
                      Blooms in{' '}
                      {listFormat.format(months.map((m) => MONTH_NAMES_MAP.get(m).fullName))}
                    </span>
                  </>
                )}
              </div>
              {otherNames && <span className="plant-cal-sub">also {otherNames}</span>}
              <span className="plant-cal-sub">{botanicalName}</span>
              <div className="plant-cal-strip" aria-hidden="true">
                {MONTHS.map(({ value }) => (
                  <span key={value} className={cx({ 'is-chosen': chosenMonths.includes(value) })}>
                    <Bar month={value} months={months} chosen={chosenMonths} />
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default PlantCalendar
