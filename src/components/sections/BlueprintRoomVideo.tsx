import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'
import { roomShowcaseItems } from '@/data/studioData'

// Timestamp where the hands hold the blueprint steady before the room assembly starts
const HOLD_TIME_SEC = 1.4
const PROMPT_TIME_SEC = 0.25

const FIRST_ROOM = roomShowcaseItems[0]

export function BlueprintRoomVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [showRoomInfo, setShowRoomInfo] = useState(false)
  const hasStartedIntroRef = useRef(false)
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

    // Lock page scroll only if the construction scroll hasn't been triggered yet
    if (!hasTriggeredRef.current && !hasCompletedRef.current) {
      lockScroll()
    }

    let easeRafId = 0
    let unlockTimerId: number | null = null
    let hasUnlocked = false

    const releaseScroll = () => {
      if (hasUnlocked) return
      hasUnlocked = true
      if (unlockTimerId !== null) {
        window.clearTimeout(unlockTimerId)
        unlockTimerId = null
      }
      unlockScroll()
    }

    // Play steadily at 1.0x, show the hint early, and stop cleanly at HOLD_TIME_SEC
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
        return
      }

      easeRafId = requestAnimationFrame(watchApproach)
    }

    const startIntro = () => {
      if (hasTriggeredRef.current || hasCompletedRef.current) return
      // Prevent React StrictMode double-mount or re-runs from restarting the video from 0
      if (!hasStartedIntroRef.current) {
        hasStartedIntroRef.current = true
        if (video.currentTime < 0.05) {
          video.currentTime = 0
        }
      }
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
      setShowRoomInfo(true)
      releaseScroll()
    }

    video.addEventListener('ended', handleEnded)

    // One-shot trigger: any wheel/touch/key scroll starts the rest of the video and unlocks scroll after 1s
    const triggerRestOfVideo = () => {
      if (hasTriggeredRef.current) return
      hasTriggeredRef.current = true
      cancelAnimationFrame(easeRafId)
      setShowPrompt(false)
      unlockTimerId = window.setTimeout(() => {
        setShowRoomInfo(true)
        releaseScroll()
      }, 1000)

      // Play the rest steadily with no easing slowdown
      video.playbackRate = 1.75
      void video.play().catch(() => {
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
      if (unlockTimerId !== null) {
        window.clearTimeout(unlockTimerId)
      }
      video.removeEventListener('loadeddata', startIntro)
      video.removeEventListener('ended', handleEnded)
      window.removeEventListener('wheel', triggerRestOfVideo)
      window.removeEventListener('touchmove', triggerRestOfVideo)
      window.removeEventListener('keydown', handleKey)
      if (!hasCompletedRef.current && !hasUnlocked) {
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
        <span className="text-xs uppercase tracking-[0.24em] text-[var(--arch-ivory)]/75">
          {FIRST_ROOM.number} / 0{roomShowcaseItems.length}
        </span>
      </div>

      {/* Prompt shown at the blueprint hold */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center pb-14 text-center transition-opacity duration-700 ${
          showPrompt && !showRoomInfo ? 'opacity-100' : 'pointer-events-none opacity-0'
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

      {/* Matching room caption revealed as the room finishes constructing */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 grid gap-6 px-6 pb-12 transition-opacity duration-700 md:grid-cols-12 md:items-end md:px-12 md:pb-14 ${
          showRoomInfo ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="md:col-span-7">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--arch-ivory)]/75">
            {FIRST_ROOM.projectName} — {FIRST_ROOM.location}
          </p>
          <h2 className="mt-3 text-4xl font-light tracking-tight text-[var(--arch-ivory)] md:text-6xl">
            {FIRST_ROOM.roomName}
          </h2>
        </div>
        <div className="md:col-span-5 md:text-right">
          <p className="max-w-md text-sm leading-relaxed text-[var(--arch-ivory)]/85 md:ml-auto">
            {FIRST_ROOM.description}
          </p>
          <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-[var(--arch-ivory)]/65">
            Scroll for next room
          </p>
        </div>
      </div>
    </section>
  )
}
