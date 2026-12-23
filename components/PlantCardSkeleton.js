import React from 'react'
import cx from 'classnames'

/**
 * A loading placeholder with the same shape as PlantImageCard.
 *
 * @param {Object} props - The props object.
 * @param {string} [props.className=''] - Additional class names for the card.
 * @returns {JSX.Element}
 */
const PlantCardSkeleton = ({ className = '' }) => (
  <div className={cx('img-card skeleton-card', className)}>
    <div className="img-card-img">
      <div className="skeleton-shimmer skeleton-image"></div>
    </div>
    <div className="img-card-description">
      <div className="plant-name-wrapper">
        <div className="skeleton-shimmer skeleton-common-name mb-xs"></div>
        <div className="skeleton-shimmer skeleton-botanical-name"></div>
      </div>
      <div className="img-card-facts">
        <div className="skeleton-shimmer skeleton-details"></div>
        <div className="skeleton-shimmer skeleton-details"></div>
      </div>
    </div>
  </div>
)

export default PlantCardSkeleton
