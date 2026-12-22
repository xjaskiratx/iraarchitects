import { createContext, useContext } from 'react'

export interface SmoothScrollContextValue {
  lockScroll: () => void
  unlockScroll: () => void
}

export const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lockScroll: () => {},
  unlockScroll: () => {},
})

export function useSmoothScroll() {
  return useContext(SmoothScrollContext)
}
