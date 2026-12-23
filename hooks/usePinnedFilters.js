'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Tracks whether the filter panel has reached the pinned bar. While pinned, the
 * panel's wrapper keeps the height it had, so the compact panel doesn't move the
 * cards and an opened "More filters" covers them.
 *
 * @returns {{barRef: Object, sentinelRef: Object, dockRef: Object, isPinned: boolean}}
 */
const usePinnedFilters = () => {
  const barRef = useRef(null)
  const sentinelRef = useRef(null)
  const dockRef = useRef(null)
  const [isPinned, setIsPinned] = useState(false)

  useEffect(() => {
    const update = () => {
      const top = sentinelRef.current.getBoundingClientRect().top
      setIsPinned(top < barRef.current.offsetHeight)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const dock = dockRef.current
    const panel = dock.firstElementChild
    const root = document.documentElement
    if (!isPinned) return undefined

    const measure = () => {
      // Read the panel's resting height with the compact styles lifted
      dock.classList.remove('is-pinned')
      dock.style.removeProperty('--dock-height')
      const restingHeight = dock.offsetHeight
      dock.classList.add('is-pinned')
      dock.style.setProperty('--dock-height', `${restingHeight}px`)
      // Keeps a focused card out from under the pinned bars
      const sticks = getComputedStyle(dock).position === 'sticky'
      const covered = barRef.current.offsetHeight + (sticks ? panel.offsetHeight : 0)
      root.style.setProperty('--pinned-offset', `${covered}px`)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('resize', measure)
      dock.style.removeProperty('--dock-height')
      root.style.removeProperty('--pinned-offset')
    }
  }, [isPinned])

  return { barRef, sentinelRef, dockRef, isPinned }
}

export default usePinnedFilters
