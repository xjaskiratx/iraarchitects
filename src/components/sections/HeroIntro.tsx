import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUpRight, Pause, Play } from 'lucide-react'

export interface RippleOrigin {
  x: number
  y: number
}

interface HeroIntroProps {
  onEnter: (origin: RippleOrigin, videoEl: HTMLVideoElement | null) => void
  isTransitioning: boolean
}

export function HeroIntro({ onEnter, isTransitioning }: HeroIntroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  // Start playback (and keep playing even if user clicks early)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motionQuery.matches) {
      video.pause()
      return
    }

    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise.catch(() => setIsPlaying(false))
    }
  }, [])

  // Strong ease-out on playbackRate toward the end of the video so it slows gently to a stop
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let rafId = 0

    const updatePlaybackEase = () => {
      if (!video.paused && !video.ended && video.duration > 0) {
        const progress = video.currentTime / video.duration
        if (progress < 0.5) {
          // Initially sped up (1.75x) easing smoothly down to 1.0x by midpoint
          const head = progress / 0.5
          const eased = 1 - Math.pow(head, 1.4)
          video.playbackRate = 1.0 + 0.75 * eased
        } else {
          // Final half eases out strongly from 1.0x down to 0.2x
          const tail = Math.min(1, (progress - 0.5) / 0.5)
          const eased = 1 - Math.pow(tail, 1.65)
          video.playbackRate = Math.max(0.2, 0.2 + 0.8 * eased)
        }
      }
      rafId = requestAnimationFrame(updatePlaybackEase)
    }

    rafId = requestAnimationFrame(updatePlaybackEase)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const togglePlayback = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      void video.play()
      setIsPlaying(true)
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  const handleSurfaceClick = (e: MouseEvent<HTMLElement>) => {
    if (isTransitioning) return
    const target = e.target as HTMLElement
    if (target.closest('a, button, nav')) return

    const video = videoRef.current
    if (video && video.paused && !video.ended) {
      void video.play().catch(() => {})
    }

    const x = e.clientX || window.innerWidth / 2
    const y = e.clientY || window.innerHeight / 2
    onEnter({ x, y }, video)
  }

  const handleEnterButton = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (isTransitioning) return
    const rect = e.currentTarget.getBoundingClientRect()
    onEnter(
      {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      },
      videoRef.current
    )
  }

  return (
    <section
      aria-label="Studio introduction"
      onClick={handleSurfaceClick}
      className={`relative flex min-h-screen w-full cursor-pointer flex-col justify-between overflow-hidden bg-[var(--arch-charcoal)] text-[var(--arch-ivory)] ${
        isTransitioning ? 'pointer-events-none' : ''
      }`}
    >
      {/* Background WebM video with poster fallback (plays once, never replayed) */}
      <video
        ref={videoRef}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        width={1920}
        height={1080}
        poster="/media/images/hero-intro-poster.jpg"
        autoPlay={isPlaying}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src="/media/videos/hero-intro.mp4" type="video/mp4" />
      </video>

      {/* Subtle scrim for editorial legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/65"
      />

      {/* Top minimal navigation */}
      <header
        className={`relative z-30 flex items-center justify-between px-6 py-6 transition-opacity duration-700 md:px-12 md:py-8 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <a
          href="#top"
          className="text-xs font-medium uppercase tracking-[0.28em] text-[var(--arch-ivory)] transition-opacity hover:opacity-80"
        >
          Arch01
        </a>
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
      </header>

      {/* Bottom editorial headline & accessible controls */}
      <div
        className={`relative z-30 flex flex-col justify-between gap-6 px-6 pb-10 transition-opacity duration-700 md:flex-row md:items-end md:px-12 md:pb-12 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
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

        <div className="flex items-center gap-3 self-start md:self-end">
          <button
            type="button"
            onClick={handleEnterButton}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 py-2.5 text-[11px] uppercase tracking-[0.22em] text-[var(--arch-ivory)] backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Click anywhere to enter</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/35 text-[var(--arch-ivory)] backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  )
}
