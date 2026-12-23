'use client'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

import { mergeFilterQuery, parseFilters, serializeFilters } from '../utilities/plantFilterUtil'

// Safari rejects rapid history updates, so wait for typing to pause
const WRITE_DELAY_MS = 250

const normalizeQuery = (query) => serializeFilters(parseFilters(new URLSearchParams(query)))

const isOnlySearchTextNew = (filters, writtenQuery) => {
  const written = parseFilters(new URLSearchParams(writtenQuery))
  return serializeFilters({ ...filters, q: '' }) === serializeFilters({ ...written, q: '' })
}

/**
 * Keeps the plant filters and the page address in step. Changes replace the
 * current history entry, so typing adds no Back-button steps.
 * @returns {[Object, (filters: Object) => void]} The filters and their setter
 */
const useUrlFilters = () => {
  const searchParams = useSearchParams()
  const urlQuery = searchParams.toString()
  const [filters, setFilters] = useState(() => parseFilters(searchParams))
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery)
  const [writtenQuery, setWrittenQuery] = useState(() => serializeFilters(filters))

  // The address changed from outside, for example a menu link to this page
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery)
    const incoming = normalizeQuery(urlQuery)
    if (incoming !== writtenQuery) {
      setWrittenQuery(incoming)
      setFilters(parseFilters(new URLSearchParams(urlQuery)))
    }
  }

  useEffect(() => {
    const query = serializeFilters(filters)
    if (query === writtenQuery) return undefined

    let timer = null
    const address = () => `${window.location.pathname}${window.location.search}`
    const scheduledFrom = address()
    const write = () => {
      clearTimeout(timer)
      window.removeEventListener('click', write, true)
      // Back or Forward got there first: leave the entry it opened alone
      if (address() !== scheduledFrom) return
      setWrittenQuery(query)
      const { pathname, search, hash } = window.location
      const merged = mergeFilterQuery(search, filters)
      window.history.replaceState(null, '', `${pathname}${merged ? `?${merged}` : ''}${hash}`)
    }

    if (isOnlySearchTextNew(filters, writtenQuery)) {
      timer = setTimeout(write, WRITE_DELAY_MS)
      // Write before a link click starts navigating: a later history update cancels it
      window.addEventListener('click', write, true)
    } else {
      write()
    }

    return () => {
      clearTimeout(timer)
      window.removeEventListener('click', write, true)
    }
  }, [filters, writtenQuery])

  return [filters, useCallback((next) => setFilters(next), [])]
}

export default useUrlFilters
