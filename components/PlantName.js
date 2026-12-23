import React from 'react'
import cx from 'classnames'

import { titleCase } from '../utilities/helperUtil'

const toNames = (value) => [value].flat().filter(Boolean)

const AlsoNames = ({ names }) =>
  names.length > 0 && <p className="also-names">also {names.map(titleCase).join(', ')}</p>

const PlantName = (props) => {
  const {
    bottomNameClassName,
    className,
    headingLevel = 1,
    plantName,
    showBotanicalName = true,
    showCommonName = true,
    showSeparator = true,
    topNameClassName,
  } = props
  const headingClassNames = cx(`common-name text-display`, topNameClassName)
  const [commonName = '', ...otherCommonNames] = toNames(plantName?.commonName)
  const [botanicalName = '', ...otherBotanicalNames] = toNames(plantName?.botanicalName)

  function getHeadingElement(headingLevel) {
    switch (headingLevel) {
      case 1:
        return <h1 className={headingClassNames}>{titleCase(commonName)}</h1>
      case 2:
        return <h2 className={headingClassNames}>{titleCase(commonName)}</h2>
      case 3:
        return <h3 className={headingClassNames}>{titleCase(commonName)}</h3>
      default:
        return null
    }
  }
  const BotanicalHeading = `h${Math.min(headingLevel + 1, 6)}`

  return (
    <div className={cx(`plant-name-wrapper `, className)}>
      {showCommonName && (
        <>
          {getHeadingElement(headingLevel)}
          <AlsoNames names={otherCommonNames} />
        </>
      )}

      {showSeparator && <hr className={`h-rule w-full`}></hr>}

      {showBotanicalName && (
        <>
          <BotanicalHeading className={cx(`botanical-name`, bottomNameClassName)}>
            {titleCase(botanicalName)}
          </BotanicalHeading>
          <AlsoNames names={otherBotanicalNames} />
        </>
      )}
    </div>
  )
}

export default PlantName
