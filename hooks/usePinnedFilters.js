'use client'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * Tracks whether the filter panel has reached the pinned bar. While pinned, the
 * panel's wrapper keeps the height it had, so the compact panel doesn't move the
 * cards and an opened "More filters" covers them.
 *
 * @param {string} [layoutKey] - Changes when the compact panel's contents do, so
 *   its height is measured again.
 * @returns {{barRef: Object, sentinelRef: Object, dockRef: Object, isPinned: boolean}}
 */
const usePinnedFilters = (layoutKey) => {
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

  useLayoutEffect(() => {
    const dock = dockRef.current
    const panel = dock.firstElementChild
    const root = document.documentElement
    if (!isPinned) return undefined

    const more = panel.querySelector('.plant-filters-more')
    let width = window.innerWidth
    let sticks = false

    const measure = () => {
      // Read the panel's resting height with the compact styles lifted
      dock.classList.remove('is-pinned')
      dock.style.removeProperty('--dock-height')
      // An open "More filters" covers the cards, so it adds nothing to the held height
      const moreHeight = more?.offsetHeight ?? 0
      const gap = moreHeight ? parseFloat(getComputedStyle(panel).rowGap) || 0 : 0
      const restingHeight = dock.offsetHeight - moreHeight - gap
      dock.classList.add('is-pinned')
      dock.style.setProperty('--dock-height', `${restingHeight}px`)
      // Keeps a focused card out from under the pinned bars. "More filters" is left
      // out because it closes when focus reaches the cards.
      sticks = getComputedStyle(dock).position === 'sticky'
      const compactMore = more?.offsetHeight ?? 0
      const covered = barRef.current.offsetHeight + (sticks ? panel.offsetHeight - compactMore : 0)
      root.style.setProperty('--pinned-offset', `${covered}px`)
    }
    // Mobile browsers also resize as their toolbars move, which changes nothing
    // here unless it stops or starts the filters sticking
    const remeasure = () => {
      const nowSticks = getComputedStyle(dock).position === 'sticky'
      if (window.innerWidth === width && nowSticks === sticks) return
      width = window.innerWidth
      measure()
    }

    measure()
    window.addEventListener('resize', remeasure)
    return () => {
      window.removeEventListener('resize', remeasure)
      dock.style.removeProperty('--dock-height')
      root.style.removeProperty('--pinned-offset')
    }
  }, [isPinned, layoutKey])

  return { barRef, sentinelRef, dockRef, isPinned }
}

export default usePinnedFilters
