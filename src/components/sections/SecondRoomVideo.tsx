import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

// Timestamp where the hands hold the blueprint steady before the second room assembles
const HOLD_TIME_SEC = 1.05
const PROMPT_TIME_SEC = 0.18

export function SecondRoomVideo() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const hasStartedRef = useRef(false)
  const hasTriggeredRef = useRef(false)
  const hasCompletedRef = useRef(false)
  const { lockScroll, unlockScroll, scrollTo } = useSmoothScroll()

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!section || !video) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      video.currentTime = HOLD_TIME_SEC
      return
    }

    let easeRafId = 0
    let unlockTimerId: number | null = null
    let armTimerId: number | null = null
    let lockTimerId: number | null = null
    let hasUnlocked = false
    let isArmed = false

    const releaseScroll = () => {
      if (hasUnlocked) return
      hasUnlocked = true
      if (unlockTimerId !== null) {
        window.clearTimeout(unlockTimerId)
        unlockTimerId = null
      }
      unlockScroll()
    }

    const handleEnded = () => {
      if (hasCompletedRef.current) return
      hasCompletedRef.current = true
      releaseScroll()
    }

    const triggerRestOfVideo = () => {
      if (!isArmed || hasTriggeredRef.current || !hasStartedRef.current) return
      hasTriggeredRef.current = true
      cancelAnimationFrame(easeRafId)
      setShowPrompt(false)
      unlockTimerId = window.setTimeout(releaseScroll, 1000)

      // Play the rest steadily with no easing slowdown
      video.playbackRate = 1.85
      void video.play().catch(() => {
        handleEnded()
      })

      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchmove', triggerRestOfVideo)
      window.removeEventListener('keydown', handleKey)
    }

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 4) {
        triggerRestOfVideo()
      }
    }

    const handleKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) {
        triggerRestOfVideo()
      }
    }

    const armScrollTrigger = () => {
      if (armTimerId !== null || hasTriggeredRef.current) return
      // Brief delay after pausing so leftover scroll inertia entering this section does not auto-skip the pause
      armTimerId = window.setTimeout(() => {
        if (hasTriggeredRef.current) return
        isArmed = true
        window.addEventListener('wheel', handleWheel, { passive: true })
        window.addEventListener('touchmove', triggerRestOfVideo, { passive: true })
        window.addEventListener('keydown', handleKey)
      }, 220)
    }

    const watchApproach = () => {
      if (hasTriggeredRef.current) return
      const t = video.currentTime

      if (t >= PROMPT_TIME_SEC) {
        setShowPrompt(true)
      }

      if (t >= HOLD_TIME_SEC) {
        video.pause()
        video.currentTime = HOLD_TIME_SEC
        setShowPrompt(true)
        armScrollTrigger()
        return
      }

      easeRafId = requestAnimationFrame(watchApproach)
    }

    const startSection = () => {
      if (hasStartedRef.current || hasCompletedRef.current) return
      hasStartedRef.current = true
      // Smoothly glide the second room flush to the top, then lock scroll cleanly
      scrollTo(section, { duration: 0.35 })
      lockTimerId = window.setTimeout(() => {
        if (!hasCompletedRef.current && !hasUnlocked) {
          lockScroll()
        }
      }, 360)
      video.currentTime = 0
      video.playbackRate = 1
      const playPromise = video.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            easeRafId = requestAnimationFrame(watchApproach)
          })
          .catch(() => {
            setShowPrompt(true)
            armScrollTrigger()
          })
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.85)) {
          observer.disconnect()
          startSection()
        }
      },
      { threshold: [0.85] }
    )

    observer.observe(section)
    video.addEventListener('ended', handleEnded)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(easeRafId)
      if (unlockTimerId !== null) {
        window.clearTimeout(unlockTimerId)
      }
      if (armTimerId !== null) {
        window.clearTimeout(armTimerId)
      }
      if (lockTimerId !== null) {
        window.clearTimeout(lockTimerId)
      }
      video.removeEventListener('ended', handleEnded)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchmove', triggerRestOfVideo)
      window.removeEventListener('keydown', handleKey)
      if (hasStartedRef.current && !hasCompletedRef.current && !hasUnlocked) {
        unlockScroll()
      }
    }
  }, [lockScroll, unlockScroll, scrollTo])

  return (
    <section
      ref={sectionRef}
      id="second-room"
      aria-label="Second room blueprint transformation"
      className="relative flex h-screen w-full flex-col justify-between overflow-hidden bg-[var(--arch-charcoal)] text-[var(--arch-ivory)]"
    >
      <video
        ref={videoRef}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        width={1280}
        height={720}
        poster="/media/images/second-room-poster.jpg"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src="/media/videos/second-room-scroll.mp4" type="video/mp4" />
      </video>

      {/* Subtle editorial scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/30"
      />

      {/* Top label */}
      <div className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12 md:py-8">
        <span className="text-xs uppercase tracking-[0.28em] text-[var(--arch-ivory)]/85">
          Ira Space Architects — Private Suite
        </span>
      </div>

      {/* Prompt shown when holding at the blueprint */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center pb-14 text-center transition-opacity duration-500 ${
          showPrompt ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <p className="text-xs uppercase tracking-[0.32em] text-[var(--arch-ivory)] drop-shadow-md md:text-sm">
          Scroll to construct the room
        </p>
        <ArrowDown
          className="mt-3 h-4 w-4 animate-bounce text-[#e2b076]"
          aria-hidden="true"
        />
      </div>
    </section>
  )
}
