type NetworkInformation = { saveData?: boolean }

/** No typing animation, no scroll film: the page shows finished states instead. */
export const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || (navigator as Navigator & { connection?: NetworkInformation }).connection?.saveData === true

export const isTouch = window.matchMedia('(hover: none)').matches

export const ASSETS = '/nl/v1/img'

export const wait = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms) })
export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const ease = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t) }
