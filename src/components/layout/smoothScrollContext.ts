import { createContext, useContext } from 'react'

export interface SmoothScrollOptions {
  duration?: number
}

export interface SmoothScrollContextValue {
  lockScroll: () => void
  unlockScroll: () => void
  scrollTo: (target: string | HTMLElement, options?: SmoothScrollOptions) => void
}

export const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lockScroll: () => {},
  unlockScroll: () => {},
  scrollTo: () => {},
})

export function useSmoothScroll() {
  return useContext(SmoothScrollContext)
}
