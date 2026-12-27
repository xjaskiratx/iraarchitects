import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { SmoothScrollContext } from '@/components/layout/smoothScrollContext'

gsap.registerPlugin(ScrollTrigger)

interface SmoothScrollProviderProps {
  children: ReactNode
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(update)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const lockScroll = useCallback(() => {
    lenisRef.current?.stop()
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
  }, [])

  const unlockScroll = useCallback(() => {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    lenisRef.current?.start()
  }, [])

  const scrollTo = useCallback((target: string | HTMLElement, options?: { duration?: number }) => {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    const lenis = lenisRef.current
    if (lenis) {
      lenis.start()
      lenis.scrollTo(target, {
        duration: options?.duration ?? 1.0,
        force: true,
      })
      return
    }
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const contextValue = useMemo(
    () => ({ lockScroll, unlockScroll, scrollTo }),
    [lockScroll, unlockScroll, scrollTo]
  )

  return (
    <SmoothScrollContext.Provider value={contextValue}>
      {children}
    </SmoothScrollContext.Provider>
  )
}
