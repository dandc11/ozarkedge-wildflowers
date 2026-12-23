import React from 'react'

import PlantCardSkeleton from './PlantCardSkeleton'

/**
 * PlantListSkeleton - the filter panel and card grid while the list loads.
 *
 * @param {Object} props - The props object.
 * @param {number} [props.count=12] - How many placeholder cards to show.
 * @returns {JSX.Element}
 */
const PlantListSkeleton = ({ count = 12 }) => (
  <div className="plant-list-layout-wrapper">
    <div className="plant-filters">
      <div className="skeleton-shimmer skeleton-filter-input"></div>
      <div className="skeleton-shimmer skeleton-filter-input"></div>
    </div>
    <section className="plant-list-container">
      <ul className="plant-card-grid" role="list">
        {Array.from({ length: count }, (_, index) => (
          <li key={index}>
            <PlantCardSkeleton className="skeleton-pulse" />
          </li>
        ))}
      </ul>
    </section>
  </div>
)

export default PlantListSkeleton
