import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

// Timestamp where the hands hold the blueprint steady before the second room assembles
const HOLD_TIME_SEC = 0.9

export function SecondRoomVideo() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const hasStartedRef = useRef(false)
  const hasTriggeredRef = useRef(false)
  const hasCompletedRef = useRef(false)
  const { lockScroll, unlockScroll } = useSmoothScroll()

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

    const handleEnded = () => {
      if (hasCompletedRef.current) return
      hasCompletedRef.current = true
      unlockScroll()
    }

    const triggerRestOfVideo = () => {
      if (hasTriggeredRef.current || !hasStartedRef.current) return
      hasTriggeredRef.current = true
      cancelAnimationFrame(easeRafId)
      setShowPrompt(false)

      // Slightly slower construction speed (1.85x) with strong ease-out near the end
      const baseRate = 1.85
      video.playbackRate = baseRate
      const tailEase = () => {
        if (hasCompletedRef.current || video.paused || video.ended) return
        if (video.duration > 0) {
          const remaining = video.duration - video.currentTime
          if (remaining < 2.4) {
            const ratio = Math.max(0, remaining / 2.4)
            const eased = Math.pow(ratio, 2.2)
            const nextRate = Math.max(0.3, 0.3 + (baseRate - 0.3) * eased)
            if (Math.abs(video.playbackRate - nextRate) > 0.05) {
              video.playbackRate = nextRate
            }
          }
        }
        easeRafId = requestAnimationFrame(tailEase)
      }
      void video
        .play()
        .then(() => {
          easeRafId = requestAnimationFrame(tailEase)
        })
        .catch(() => {
          handleEnded()
        })

      window.removeEventListener('wheel', triggerRestOfVideo)
      window.removeEventListener('touchmove', triggerRestOfVideo)
      window.removeEventListener('keydown', handleKey)
    }

    const handleKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) {
        triggerRestOfVideo()
      }
    }

    const watchApproach = () => {
      if (hasTriggeredRef.current) return
      const t = video.currentTime
      if (t >= HOLD_TIME_SEC) {
        video.pause()
        setShowPrompt(true)
        window.addEventListener('wheel', triggerRestOfVideo, { passive: true })
        window.addEventListener('touchmove', triggerRestOfVideo, { passive: true })
        window.addEventListener('keydown', handleKey)
        return
      }
      easeRafId = requestAnimationFrame(watchApproach)
    }

    const startSection = () => {
      if (hasStartedRef.current || hasCompletedRef.current) return
      hasStartedRef.current = true
      // Align the second room flush to the viewport top before locking scroll so the full video is visible
      window.scrollTo({ top: section.offsetTop, behavior: 'auto' })
      lockScroll()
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
            window.addEventListener('wheel', triggerRestOfVideo, { passive: true })
            window.addEventListener('touchmove', triggerRestOfVideo, { passive: true })
            window.addEventListener('keydown', handleKey)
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
      video.removeEventListener('ended', handleEnded)
      window.removeEventListener('wheel', triggerRestOfVideo)
      window.removeEventListener('touchmove', triggerRestOfVideo)
      window.removeEventListener('keydown', handleKey)
      if (hasStartedRef.current && !hasCompletedRef.current) {
        unlockScroll()
      }
    }
  }, [lockScroll, unlockScroll])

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
