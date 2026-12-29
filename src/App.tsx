import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AmbientAudioEngine } from '@/components/audio/AmbientAudioEngine'
import { StudioConcierge } from '@/components/chat/StudioConcierge'
import { WaterRippleCanvas } from '@/components/effects/WaterRippleCanvas'
import { Navbar } from '@/components/layout/Navbar'
import { SmoothScrollProvider } from '@/components/layout/SmoothScrollProvider'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'
import { BlueprintRoomVideo } from '@/components/sections/BlueprintRoomVideo'
import { ContactSection } from '@/components/sections/ContactSection'
import { HeroIntro, type RippleOrigin } from '@/components/sections/HeroIntro'
import { MoreServicesSection } from '@/components/sections/MoreServicesSection'
import { ProjectsShowcase } from '@/components/sections/ProjectsShowcase'
import { RoomShowcase } from '@/components/sections/RoomShowcase'
import { SecondRoomVideo } from '@/components/sections/SecondRoomVideo'
import { StatsSection } from '@/components/sections/StatsSection'

type TransitionPhase = 'idle' | 'rippling' | 'revealing' | 'entered'

function ScrollToTop() {
  const { pathname } = useLocation()
  const { scrollTo } = useSmoothScroll()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    scrollTo(document.documentElement, { duration: 0 })
  }, [pathname, scrollTo])

  return null
}

function HomePage() {
  const prefersReducedMotion = useReducedMotion()
  const [rippleOrigin, setRippleOrigin] = useState<RippleOrigin | null>(null)
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null)
  const [phase, setPhase] = useState<TransitionPhase>('idle')
  const [showHeroChrome, setShowHeroChrome] = useState(false)

  useEffect(() => {
    if (phase !== 'revealing') return

    const fadeOutWhiteMs = prefersReducedMotion ? 320 : 950
    const doneTimer = window.setTimeout(() => {
      setPhase('entered')
    }, fadeOutWhiteMs)

    return () => window.clearTimeout(doneTimer)
  }, [phase, prefersReducedMotion])

  const handleEnter = (origin: RippleOrigin, video: HTMLVideoElement | null) => {
    if (phase !== 'idle') return
    setRippleOrigin(origin)
    setVideoEl(video)
    setPhase('rippling')
  }

  return (
    <main id="top" className="relative">
      {/* Opening video (keeps playing during ripple, never replayed once entered) */}
      {(phase === 'idle' || phase === 'rippling') && (
        <HeroIntro
          onEnter={handleEnter}
          onChromeReveal={() => setShowHeroChrome(true)}
          isTransitioning={phase === 'rippling'}
        />
      )}

      {/* Blueprint video -> Room showcase -> dimming finale -> projects -> stats -> services -> contact */}
      {(phase === 'revealing' || phase === 'entered') && (
        <>
          <Navbar />
          <BlueprintRoomVideo />
          <SecondRoomVideo />
          <RoomShowcase />
          <ProjectsShowcase />
          <StatsSection />
          <MoreServicesSection />
          <ContactSection />
        </>
      )}

      {/* Pre-compiled WebGL water ripple canvas (zero compile pause on click) */}
      {(phase === 'idle' || phase === 'rippling') && !prefersReducedMotion && (
        <WaterRippleCanvas
          video={videoEl}
          origin={rippleOrigin}
          active={phase === 'rippling'}
          onWhiteReached={() => setPhase('revealing')}
        />
      )}

      {/* Reduced-motion fallback: gentle crossfade to white */}
      {phase === 'rippling' && prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          onAnimationComplete={() => setPhase('revealing')}
        />
      )}

      {/* Gradual fade from white to the first room photograph */}
      {phase === 'revealing' && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 bg-white"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.3 : 0.95,
            ease: 'easeOut',
          }}
        />
      )}

      {/* Interactive 3D Studio Concierge (blurs in during the last 3s of the intro video) */}
      <StudioConcierge
        hidden={phase === 'rippling' || phase === 'revealing' || (phase === 'idle' && !showHeroChrome)}
      />

      {/* Section-reactive ambient soundscape with persistent toggle button */}
      <AmbientAudioEngine
        isHero={phase === 'idle' || phase === 'rippling'}
        hideToggle={phase === 'rippling' || phase === 'revealing' || (phase === 'idle' && !showHeroChrome)}
      />
    </main>
  )
}

function RoomsPage() {
  return (
    <main className="relative bg-[#050504]">
      <Navbar />
      <BlueprintRoomVideo />
      <SecondRoomVideo />
      <RoomShowcase showTeamSpotlight={false} />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

function ProjectsPage() {
  return (
    <main className="relative min-h-screen bg-[#e8dfd1] pt-16">
      <Navbar />
      <ProjectsShowcase standalone />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

function ServicesPage() {
  return (
    <main className="relative min-h-screen bg-[#050504] pt-16">
      <Navbar />
      <MoreServicesSection />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

function ContactPage() {
  return (
    <main className="relative min-h-screen bg-[#0b0a09]">
      <Navbar />
      <ContactSection />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <SmoothScrollProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </SmoothScrollProvider>
    </BrowserRouter>
  )
}

export default App
