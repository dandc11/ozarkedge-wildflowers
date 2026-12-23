'use client'

import React, { Suspense } from 'react'

import PlantListGrid from './PlantListGrid'
import PlantListSkeleton from './PlantListSkeleton'

/**
 * PlantListGridWrapper component that wraps PlantListGrid with Suspense boundary
 * to handle useSearchParams() hook properly
 */
const PlantListGridWrapper = ({ nativePlantList, currentMonth }) => {
  const skeletonCount = nativePlantList?.length ? Math.min(nativePlantList.length, 12) : 12

  return (
    <Suspense fallback={<PlantListSkeleton count={skeletonCount} />}>
      <PlantListGrid nativePlantList={nativePlantList} currentMonth={currentMonth} />
    </Suspense>
  )
}

export default PlantListGridWrapper
