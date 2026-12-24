import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'

export interface RippleOrigin {
  x: number
  y: number
}

interface HeroIntroProps {
  onEnter: (origin: RippleOrigin, videoEl: HTMLVideoElement | null) => void
  onChromeReveal?: () => void
  isTransitioning: boolean
}

export function HeroIntro({ onEnter, onChromeReveal, isTransitioning }: HeroIntroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const startedRef = useRef(false)
  const revealedRef = useRef(false)
  const chromeRevealedRef = useRef(false)
  const soundEnabledRef = useRef(true)
  const touchStartYRef = useRef<number | null>(null)

  const [isReadyToReveal, setIsReadyToReveal] = useState(false)
  const [showChromeState, setShowChromeState] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)

  const startWithSound = useCallback(
    (allowUnmute = true) => {
      const video = videoRef.current
      if (!video || startedRef.current || isTransitioning) return

      startedRef.current = true
      revealedRef.current = true
      setIsReadyToReveal(true)
      video.playbackRate = 1.0
      if (allowUnmute && soundEnabledRef.current) {
        video.muted = false
        video.volume = 0.85
        setIsMuted(false)
      } else {
        video.muted = true
        setIsMuted(true)
      }

      const playPromise = video.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            video.muted = true
            setIsMuted(true)
            void video
              .play()
              .then(() => setIsPlaying(true))
              .catch(() => {
                revealedRef.current = true
                setIsReadyToReveal(true)
                chromeRevealedRef.current = true
                setShowChromeState(true)
                onChromeReveal?.()
              })
          })
      }
    },
    [isTransitioning, onChromeReveal]
  )

  // Initialize muted imperatively, wait until real motion (~0.35s) to fade curtain,
  // and blur/fade in UI during the final 3 seconds of the video.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true

    const onTimeUpdate = () => {
      if (
        !chromeRevealedRef.current &&
        video.duration > 0 &&
        video.currentTime >= Math.max(0, video.duration - 3)
      ) {
        chromeRevealedRef.current = true
        setShowChromeState(true)
        onChromeReveal?.()
      }
    }

    const onPlaying = () => setIsPlaying(true)

    const onEnded = () => {
      setIsPlaying(false)
      if (!chromeRevealedRef.current) {
        chromeRevealedRef.current = true
        setShowChromeState(true)
        onChromeReveal?.()
      }
    }

    video.addEventListener('timeupdate', onTimeUpdate)
    video.addEventListener('playing', onPlaying)
    video.addEventListener('ended', onEnded)
    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate)
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('ended', onEnded)
    }
  }, [onChromeReveal])

  // First wheel scroll, touch swipe, or key starts the 2K video
  useEffect(() => {
    if (isReadyToReveal || isTransitioning) return

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 6) return
      e.preventDefault()
      startWithSound(false)
    }

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null
    }

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current
      if (Math.abs(touchStartYRef.current - currentY) > 10) {
        e.preventDefault()
        touchStartYRef.current = null
        startWithSound(true)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter') {
        const target = e.target as HTMLElement | null
        if (target && target.closest('input, textarea, button, a')) return
        e.preventDefault()
        startWithSound(true)
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isReadyToReveal, isTransitioning, startWithSound])

  const togglePlayback = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    const video = videoRef.current
    if (!video) return

    if (!startedRef.current) {
      startWithSound(true)
      return
    }

    if (video.paused) {
      void video.play().then(() => setIsPlaying(true)).catch(() => {})
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  const toggleMute = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    const video = videoRef.current
    if (!video) return

    const nextMuted = !isMuted
    soundEnabledRef.current = !nextMuted
    video.muted = nextMuted
    if (!nextMuted) {
      video.volume = 0.85
    }
    setIsMuted(nextMuted)
  }

  const handleSurfaceClick = (e: MouseEvent<HTMLElement>) => {
    if (isTransitioning) return
    const target = e.target as HTMLElement
    if (target.closest('a, button, nav')) return

    if (!startedRef.current) {
      startWithSound(true)
      return
    }

    const x = e.clientX || window.innerWidth / 2
    const y = e.clientY || window.innerHeight / 2
    onEnter({ x, y }, videoRef.current)
  }

  const showChrome = showChromeState && !isTransitioning

  return (
    <section
      aria-label="Studio introduction"
      onClick={handleSurfaceClick}
      className={`relative flex min-h-screen w-full cursor-pointer flex-col justify-between overflow-hidden bg-[#050504] text-[var(--arch-ivory)] ${
        isTransitioning ? 'pointer-events-none' : ''
      }`}
    >
      {/* Background 2K video — static props, muted controlled imperatively */}
      <video
        ref={videoRef}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
        style={{ transform: 'translateZ(0)' }}
        width={2560}
        height={1440}
        poster="/media/images/hero-intro-poster.jpg"
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src="/media/videos/hero-intro.mp4" type="video/mp4" />
      </video>

      {/* Subtle scrim for editorial legibility */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/65 transition-opacity duration-1000 ${
          showChrome ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Pure blank obsidian entry canvas — ONLY the animated headline */}
      <AnimatePresence>
        {!isReadyToReveal && !isTransitioning && (
          <motion.div
            key="entry-curtain"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
            }}
            className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#050504] px-6 text-center"
          >
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.3, ease: 'easeIn' } }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="bronze-gold-text text-xl font-light uppercase tracking-[0.18em] sm:text-2xl md:text-3xl"
            >
              the house of your dreams
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.25, ease: 'easeIn' } }}
              transition={{ duration: 0.9, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-xs uppercase tracking-[0.34em] text-[var(--arch-ivory)]/65 md:text-sm"
            >
              is a click away
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sleek frosted glass navbar (no bottom edge border) — blurs & fades in during the last 3s of the video */}
      <motion.header
        initial={{ opacity: 0, filter: 'blur(12px)', y: -6 }}
        animate={
          showChrome
            ? { opacity: 1, filter: 'blur(0px)', y: 0 }
            : { opacity: 0, filter: 'blur(12px)', y: -6 }
        }
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-30 flex w-full items-center justify-end bg-black/20 px-6 py-4 backdrop-blur-md md:px-12 md:py-5 ${
          showChrome ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <nav aria-label="Primary" className="hidden items-center gap-8 text-xs uppercase tracking-[0.2em] md:flex">
          <a href="#rooms" className="transition-opacity hover:opacity-75">
            Rooms
          </a>
          <a href="#services" className="transition-opacity hover:opacity-75">
            Services
          </a>
          <a href="#studio" className="transition-opacity hover:opacity-75">
            Studio
          </a>
          <a href="#contact" className="transition-opacity hover:opacity-75">
            Contact
          </a>
        </nav>
      </motion.header>

      {/* Bottom editorial headline & minimal sound/pause controls — blurs & fades in during last 3s */}
      <motion.div
        initial={{ opacity: 0, filter: 'blur(12px)', y: 12 }}
        animate={
          showChrome
            ? { opacity: 1, filter: 'blur(0px)', y: 0 }
            : { opacity: 0, filter: 'blur(12px)', y: 12 }
        }
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-30 flex flex-col justify-between gap-6 px-6 pb-10 md:flex-row md:items-end md:px-12 md:pb-12 ${
          showChrome ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.26em] text-[var(--arch-ivory)]/80">
            Architecture &amp; Spatial Design
          </p>
          <h1 className="mt-3 text-4xl font-light leading-[1.08] tracking-tight text-[var(--arch-ivory)] md:text-6xl">
            From raw ground to quiet, enduring form.
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start md:self-end md:pr-20">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute intro audio' : 'Mute intro audio'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/35 text-[var(--arch-ivory)] backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/35 text-[var(--arch-ivory)] backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>
      </motion.div>
    </section>
  )
}
