import React from 'react'
import cx from 'classnames'
import { stegaClean } from '@sanity/client/stega'

import { formatBloomMonths } from '../utilities/menuUtil'

import ResponsiveImage from './ResponsiveImage'
import PlantName from './PlantName'

// Shorter label on the card only, so four habitats fit on one line
const SHORT_HABITAT_LABELS = { 'Grassland/Prairie': 'Prairie' }

// Only the visible words are replaced, so the Visual Editing marker survives
const shortHabitat = (habitat) => {
  const text = stegaClean(habitat)
  return SHORT_HABITAT_LABELS[text] ? habitat.replace(text, SHORT_HABITAT_LABELS[text]) : habitat
}

const PlantImageCard = React.memo(
  ({ className = '', image, floweringMonths, habitatType, plantName }) => {
    const months = formatBloomMonths(floweringMonths ?? [])
    const habitats = [habitatType].flat().filter(Boolean).map(shortHabitat).join(' · ')

    return (
      <div className={cx('img-card', className)}>
        <div className="img-card-img">
          {image?.asset?._ref && (
            <ResponsiveImage
              alt=""
              disableHover
              figureClassName="w-full h-full"
              image={image}
              showCaption={false}
              sizes="(width >= 600px) 126px, 96px"
              height={400}
              width={300}
            />
          )}
        </div>
        <div className="img-card-description">
          <PlantName
            plantName={plantName}
            headingLevel={3}
            showBotanicalName={true}
            showSeparator={false}
          />
          <div className="img-card-facts">
            {months && <p className="img-card-months">{months}</p>}
            {habitats && <p className="img-card-habitats">{habitats}</p>}
          </div>
        </div>
      </div>
    )
  },
)

export default PlantImageCard
