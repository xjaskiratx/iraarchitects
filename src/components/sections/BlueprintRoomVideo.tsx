import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

// Timestamp where the hands hold the blueprint steady before the room assembly starts
const HOLD_TIME_SEC = 1.25

export function BlueprintRoomVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const hasTriggeredRef = useRef(false)
  const hasCompletedRef = useRef(false)
  const { lockScroll, unlockScroll } = useSmoothScroll()

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      video.currentTime = HOLD_TIME_SEC
      return
    }

    // Lock page scroll so the user stays on the blueprint video until the room finishes building
    lockScroll()

    let easeRafId = 0

    // Smoothly slow down from 1.0x to a gentle glide (0.14x) approaching HOLD_TIME_SEC
    const watchApproach = () => {
      if (hasTriggeredRef.current) return

      const t = video.currentTime
      if (t >= HOLD_TIME_SEC) {
        video.pause()
        video.currentTime = HOLD_TIME_SEC
        setShowPrompt(true)
        return
      }

      if (t > 0.45) {
        const progress = Math.min(1, (t - 0.45) / (HOLD_TIME_SEC - 0.45))
        const eased = 1 - Math.pow(progress, 1.45)
        video.playbackRate = Math.max(0.14, 0.14 + 0.86 * eased)
        if (progress > 0.55) {
          setShowPrompt(true)
        }
      } else {
        video.playbackRate = 1
      }

      easeRafId = requestAnimationFrame(watchApproach)
    }

    const startIntro = () => {
      video.currentTime = 0
      video.playbackRate = 1
      const playPromise = video.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            easeRafId = requestAnimationFrame(watchApproach)
          })
          .catch(() => {
            video.currentTime = HOLD_TIME_SEC
            setShowPrompt(true)
          })
      }
    }

    if (video.readyState >= 2) {
      startIntro()
    } else {
      video.addEventListener('loadeddata', startIntro, { once: true })
    }

    const handleEnded = () => {
      if (hasCompletedRef.current) return
      hasCompletedRef.current = true
      unlockScroll()
    }

    video.addEventListener('ended', handleEnded)

    // One-shot trigger: any wheel/touch/key scroll starts the rest of the video while keeping page locked until done
    const triggerRestOfVideo = () => {
      if (hasTriggeredRef.current) return
      hasTriggeredRef.current = true
      cancelAnimationFrame(easeRafId)
      setShowPrompt(false)

      // Slightly slower construction speed (1.75x) with strong ease-out near the end
      const baseRate = 1.75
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
          // Fallback: unlock scroll if playback fails for any reason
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

    window.addEventListener('wheel', triggerRestOfVideo, { passive: true })
    window.addEventListener('touchmove', triggerRestOfVideo, { passive: true })
    window.addEventListener('keydown', handleKey)

    return () => {
      cancelAnimationFrame(easeRafId)
      video.removeEventListener('loadeddata', startIntro)
      video.removeEventListener('ended', handleEnded)
      window.removeEventListener('wheel', triggerRestOfVideo)
      window.removeEventListener('touchmove', triggerRestOfVideo)
      window.removeEventListener('keydown', handleKey)
      if (!hasCompletedRef.current) {
        unlockScroll()
      }
    }
  }, [lockScroll, unlockScroll])

  return (
    <section
      id="blueprint-room"
      aria-label="Blueprint to room transformation"
      className="relative flex h-screen w-full flex-col justify-between overflow-hidden bg-[var(--arch-charcoal)] text-[var(--arch-ivory)]"
    >
      {/* Blueprint-to-room MP4 video */}
      <video
        ref={videoRef}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        width={1920}
        height={1080}
        poster="/media/images/new-room-poster.jpg"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src="/media/videos/new-room-scroll.mp4" type="video/mp4" />
      </video>

      {/* Subtle editorial scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/30"
      />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12 md:py-8">
        <span className="text-xs uppercase tracking-[0.28em] text-[var(--arch-ivory)]/85">
          Ira Space Architects — Concept to Reality
        </span>
      </div>

      {/* Prompt shown as video slows gently at the blueprint hold */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center pb-14 text-center transition-opacity duration-700 ${
          showPrompt ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <p className="text-xs uppercase tracking-[0.32em] text-[var(--arch-ivory)] drop-shadow-md md:text-sm">
          Scroll to see the room
        </p>
        <ArrowDown
          className="mt-3 h-4 w-4 animate-bounce text-[#e2b076]"
          aria-hidden="true"
        />
      </div>
    </section>
  )
}
