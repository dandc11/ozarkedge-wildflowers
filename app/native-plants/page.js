import React from 'react'
import { draftMode } from 'next/headers'
import { stegaClean } from '@sanity/client/stega'
import dynamic from 'next/dynamic'

import ResponsiveImage from '../../components/ResponsiveImage'
const PlantListGridWrapper = dynamic(() => import('../../components/PlantListGridWrapper'))
import {
  GET_NATIVE_PLANT_LIST_DATA_QUERY,
  GET_PLANT_LIST_PAGE_DATA_QUERY,
} from '../../sanity/lib/queries'
import { sanityFetch } from '../../sanity/lib/sanity.live'
import { urlForImage } from '../../sanity/lib/sanity.image'
import { editAttribute } from '../../sanity/lib/editAttribute'
import { getCurrentMonthNumber } from '../../utilities/helperUtil'

/**
 * Generates metadata for the native plants list page.
 */
export async function generateMetadata() {
  const { data } = await sanityFetch({
    query: GET_PLANT_LIST_PAGE_DATA_QUERY,
    stega: false,
  })
  const pageData = data?.[0] ?? null
  const title = stegaClean(pageData?.pageTitle) || 'Native Wildflowers at Ozarkedge'
  const description = stegaClean(pageData?.metaDescription) || undefined
  const ogImage = pageData?.mainImage
    ? urlForImage(pageData.mainImage, { width: 1200, height: 630 })?.url()
    : undefined

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(ogImage && { images: [{ url: ogImage, width: 1200, height: 630 }] }),
    },
  }
}

const NativePlantPage = async () => {
  const { isEnabled: isDraftMode } = await draftMode()
  const nativePlantPageQueryResponse = await sanityFetch({
    query: GET_PLANT_LIST_PAGE_DATA_QUERY,
    perspective: isDraftMode ? 'drafts' : 'published',
    stega: isDraftMode,
  })
  const nativePlantPageData = nativePlantPageQueryResponse?.data?.[0] ?? null

  const nativePlantListQueryResponse = await sanityFetch({
    query: GET_NATIVE_PLANT_LIST_DATA_QUERY,
    perspective: isDraftMode ? 'drafts' : 'published',
    stega: isDraftMode,
  })
  const nativePlantList = nativePlantListQueryResponse?.data ?? []

  return (
    <div className="plant-list-page-content">
      <div className="plant-banner">
        <ResponsiveImage
          alt={nativePlantPageData?.pageTitle}
          disableHover
          disablePointer
          fetchPriority="high"
          image={nativePlantPageData?.mainImage}
          priority
          quality={95}
          sizes="(width < 600px) 0px, 100vw"
          wrapperClassName="plant-banner-img is-wide"
          data-sanity-edit-target="true"
          data-sanity={editAttribute(nativePlantPageData?._id, 'plantListPage', 'mainImage')}
        />
        <ResponsiveImage
          alt={nativePlantPageData?.pageTitle}
          disableHover
          disablePointer
          fetchPriority="high"
          image={nativePlantPageData?.mobileImage ?? nativePlantPageData?.mainImage}
          priority
          quality={95}
          sizes="(width >= 600px) 0px, 100vw"
          wrapperClassName="plant-banner-img is-narrow"
          data-sanity-edit-target="true"
          data-sanity={editAttribute(nativePlantPageData?._id, 'plantListPage', 'mobileImage')}
        />
        <h1 className="plant-banner-title text-display">
          <span>Native Wildflowers</span>{' '}
          <span>
            <em>at</em> Ozarkedge
          </span>
        </h1>
      </div>
      <PlantListGridWrapper
        nativePlantList={nativePlantList}
        currentMonth={getCurrentMonthNumber()}
      />
    </div>
  )
}

export default NativePlantPage
