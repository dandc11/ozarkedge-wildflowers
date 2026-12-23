'use client'
import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { stegaClean } from 'next-sanity'

import { MONTH_OPTIONS, FLOWER_COLOR_OPTIONS, HABITAT_OPTIONS } from '../utilities/constants'

import PlantListFieldset from './PlantListFieldset'
import Button from './Button'
import CustomLink from './CustomLink'
import PlantImageCard from './PlantImageCard'
import PortTextWrapper from './PortTextWrapper'

/**
 * PlantListGrid component renders a grid layout of plant items with filtering and pagination capabilities.
 *
 * @param {Object} props - The props object.
 * @param {Object} props.nativePlantPageData - The data for the native plant page.
 * @param {Object} props.nativePlantList - The list of native plants.
 * @param {Object} props.plantListInformation - The information about the plant list.
 *
 * @returns {JSX.Element} The rendered PlantListGrid component.
 */
const PlantListGrid = ({ nativePlantList, nativePlantPageData, plantListInformation }) => {
  const [maxItemsDisplayed, setMaxItemsDisplayed] = useState(30)
  const [nameSelected, setNameSelected] = useState('')
  const [habitatsSelected, setHabitatsSelected] = useState('')
  const [monthsSelected, setMonthsSelected] = useState('')
  const [colorsSelected, setColorsSelected] = useState('')
  const [animatedComponents, setAnimatedComponents] = useState({})
  const searchParams = useSearchParams()

  // Lazily load react-select animated components on the client after mount
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const mod = await import('react-select/animated')
        if (!cancelled && typeof mod?.default === 'function') {
          setAnimatedComponents(mod.default())
        }
      } catch (_e) {
        // no-op: keep empty components map
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // Filters live in the URL (months, names, colors, habitats) so the URL always
  // matches what is shown. Every change is written with history.replaceState, which
  // Next.js reflects in useSearchParams without a server request or a new history entry.
  // Because the URL always holds the current filters, any link to /native-plants (such
  // as the main menu's "All plants A–Z") changes the URL when filters are active, and
  // the effect below then resets them.
  const writeFilterToUrl = useCallback((param, selectedOptions) => {
    const params = new URLSearchParams(window.location.search)
    const values = (selectedOptions ?? []).map((option) => stegaClean(option.value))
    if (values.length > 0) params.set(param, values.join(','))
    else params.delete(param)
    const query = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
  }, [])

  const nameChangeHandler = useCallback(
    (selectedOptions) => {
      setNameSelected(selectedOptions)
      writeFilterToUrl('names', selectedOptions)
    },
    [writeFilterToUrl],
  )

  const monthsChangeHandler = useCallback(
    (selectedOptions) => {
      setMonthsSelected(selectedOptions)
      writeFilterToUrl('months', selectedOptions)
    },
    [writeFilterToUrl],
  )

  const colorChangeHandler = useCallback(
    (selectedOptions) => {
      setColorsSelected(selectedOptions)
      writeFilterToUrl('colors', selectedOptions)
    },
    [writeFilterToUrl],
  )

  const habitatChangeHandler = useCallback(
    (selectedOptions) => {
      setHabitatsSelected(selectedOptions)
      writeFilterToUrl('habitats', selectedOptions)
    },
    [writeFilterToUrl],
  )

  // Read the filters from the URL on every query-string change. The grid stays mounted
  // across client-side navigation within /native-plants, so a link from the main menu
  // only changes the query string. A filter missing from the URL is cleared.
  const searchParamsKey = searchParams.toString()
  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey)
    const readOptions = (param, options) =>
      params.get(param)
        ? params
            .get(param)
            .split(',')
            .map((value) => options.find((option) => String(option.value) === value))
            .filter(Boolean)
        : ''
    const namesQuery = params.get('names')

    setMonthsSelected(readOptions('months', MONTH_OPTIONS))
    setNameSelected(
      namesQuery ? namesQuery.split(',').map((name) => ({ value: name, label: name })) : '',
    )
    setColorsSelected(readOptions('colors', FLOWER_COLOR_OPTIONS))
    setHabitatsSelected(readOptions('habitats', HABITAT_OPTIONS))
  }, [searchParamsKey])

  // Create the name options for the filter, sorted alphabetically by common name
  const NAME_OPTIONS = useMemo(() => {
    // Flatten array names into individual entries
    const allNames = nativePlantList.flatMap((plant) => {
      const commonNames = Array.isArray(plant.plantName.commonName)
        ? plant.plantName.commonName
        : [plant.plantName.commonName]
      const botanicalNames = Array.isArray(plant.plantName.botanicalName)
        ? plant.plantName.botanicalName
        : [plant.plantName.botanicalName]
      return [...commonNames, ...botanicalNames]
    })

    const uniqueNames = [...new Set(allNames)]
    const nameOptions = uniqueNames.map((name) => ({ value: name, label: name }))

    const alphaNames = nameOptions.sort((a, b) => {
      if (a.label < b.label) {
        return -1
      }

      if (a.label > b.label) {
        return 1
      }
      return 0
    })
    return alphaNames
  }, [nativePlantList])

  // JS Doc for getMatched
  /**
   * @param {Array} selectedFieldValues - The selected options from the filter
   * @param {Array|String|Number} plantProperty - The property of the plant to compare to the selected options
   * @returns {Boolean} - Whether the plant matches the selected options
   * @description - This function compares the selected options to the plant property and returns a boolean value
   */
  const getMatched = (selectedFieldValues, plantProperty) => {
    if (selectedFieldValues.length < 1) {
      return true
    }

    let plantValues

    // check whether there are multiple values to match, ensure type safety
    if (Array.isArray(plantProperty)) {
      if (plantProperty.every((item) => typeof item === 'number')) {
        plantValues = plantProperty.map(Number)
      } else {
        plantValues = plantProperty.map(String)
      }
    } else {
      plantValues = [plantProperty]
    }
    plantValues = plantValues.map((value) => stegaClean(value))
    const selectedValues = selectedFieldValues.map((item) => stegaClean(item.value))
    const isMatched = selectedValues.some((value) => plantValues.includes(value))
    return isMatched
  }

  // Filter the plant list displayed based on the selected options, then sort alphabetically
  const filteredNativePlantList = nativePlantList
    .filter((plant) => {
      const isFloweringMonthMatched = getMatched(monthsSelected, plant.floweringMonths)
      const isHabitatTypeMatched = getMatched(habitatsSelected, plant.habitatType)
      const isFlowerColorMatched = getMatched(colorsSelected, plant.flowerColor)
      // Flatten both name arrays into a single array for matching
      const allPlantNames = [
        ...(Array.isArray(plant.plantName.commonName)
          ? plant.plantName.commonName
          : [plant.plantName.commonName]),
        ...(Array.isArray(plant.plantName.botanicalName)
          ? plant.plantName.botanicalName
          : [plant.plantName.botanicalName]),
      ]
      const isNameMatched = getMatched(nameSelected, allPlantNames)
      return (
        isNameMatched && isHabitatTypeMatched && isFloweringMonthMatched && isFlowerColorMatched
      )
    })
    .map((plant) => plant)
    .sort((a, b) => {
      // Sort by first common name
      const aCommonName = Array.isArray(a.plantName.commonName)
        ? a.plantName.commonName[0]
        : a.plantName.commonName
      const bCommonName = Array.isArray(b.plantName.commonName)
        ? b.plantName.commonName[0]
        : b.plantName.commonName

      if (aCommonName < bCommonName) {
        return -1
      }
      if (aCommonName > bCommonName) {
        return 1
      }
      return 0
    })

  return (
    <div className="plant-list-layout-wrapper relative">
      {nativePlantPageData && (
        <>
          <section id={'infoSection'} className={`info-section w-full`}>
            <PortTextWrapper
              className={`description `}
              value={plantListInformation}
            ></PortTextWrapper>
            <PlantListFieldset
              animatedComponents={animatedComponents}
              monthsChangeHandler={monthsChangeHandler}
              nameValue={nameSelected}
              nameOptions={NAME_OPTIONS}
              nameChangeHandler={nameChangeHandler}
              colorChangeHandler={colorChangeHandler}
              habitatChangeHandler={habitatChangeHandler}
              monthsValue={monthsSelected}
              maxItemsDisplayed={maxItemsDisplayed}
              filteredCount={filteredNativePlantList.length}
              totalCount={nativePlantList.length}
              colorsValue={colorsSelected}
              habitatsValue={habitatsSelected}
              setMaxItemsDisplayed={setMaxItemsDisplayed}
              totalPlantCount={nativePlantList.length}
            />
          </section>
          <section id={'plantListSection'} className="plant-list-container w-full">
            <div className="plant-card-grid w-full">
              {filteredNativePlantList.slice(0, maxItemsDisplayed).map((plant, index) => (
                <CustomLink
                  className="plant-card-link"
                  docType={'nativePlant'}
                  slug={plant.slug?.current}
                  key={plant.slug?.current ?? plant.plantName?.botanicalName ?? index}
                >
                  <PlantImageCard
                    className="max-w-xs"
                    image={plant.previewImage}
                    plantName={plant.plantName}
                    floweringMonths={plant.floweringMonths}
                    flowerColor={plant.flowerColor}
                    habitatType={plant.habitatType}
                    imagePosition="left"
                  />
                </CustomLink>
              ))}
            </div>
            {maxItemsDisplayed < nativePlantList.length && (
              <Button
                className={`btn-2 grid-show-more-button`}
                callBack={() => setMaxItemsDisplayed(maxItemsDisplayed + 20)}
              >
                Show more
              </Button>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default PlantListGrid
