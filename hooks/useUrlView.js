'use client'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'next/navigation'

const readView = (params) => (params.get('view') === 'calendar' ? 'calendar' : 'cards')

/**
 * Keeps the chosen view of the plant list in the page address as `view=calendar`.
 * Cards is the default and is left out. It is separate from the filters, so
 * clearing them keeps the view.
 * @returns {['cards'|'calendar', (view: 'cards'|'calendar') => void]} The view and its setter
 */
const useUrlView = () => {
  const searchParams = useSearchParams()
  const urlView = readView(searchParams)
  const [view, setView] = useState(urlView)
  const [seenUrlView, setSeenUrlView] = useState(urlView)

  // The address changed from outside, for example a menu link to this page
  if (urlView !== seenUrlView) {
    setSeenUrlView(urlView)
    setView(urlView)
  }

  const changeView = useCallback((next) => {
    setView(next)
    const { pathname, search, hash } = window.location
    const params = new URLSearchParams(search)
    if (next === 'calendar') params.set('view', next)
    else params.delete('view')
    const query = params.toString().replaceAll('%2C', ',')
    window.history.replaceState(null, '', `${pathname}${query ? `?${query}` : ''}${hash}`)
  }, [])

  return [view, changeView]
}

export default useUrlView
