import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AmbientAudioEngine } from '@/components/audio/AmbientAudioEngine'
import { StudioConcierge } from '@/components/chat/StudioConcierge'
import { WaterRippleCanvas } from '@/components/effects/WaterRippleCanvas'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SmoothScrollProvider } from '@/components/layout/SmoothScrollProvider'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'
import { AboutSection } from '@/components/sections/AboutSection'
import { BlueprintRoomVideo } from '@/components/sections/BlueprintRoomVideo'
import { CareersAdmin } from '@/components/sections/CareersAdmin'
import { CareersPortal } from '@/components/sections/CareersPortal'
import { ContactSection } from '@/components/sections/ContactSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { HeroIntro, type RippleOrigin } from '@/components/sections/HeroIntro'
import { HomeStaticHero } from '@/components/sections/HomeStaticHero'
import { MoreServicesSection } from '@/components/sections/MoreServicesSection'
import { ProjectsShowcase } from '@/components/sections/ProjectsShowcase'
import { RoomShowcase } from '@/components/sections/RoomShowcase'
import { SecondRoomVideo } from '@/components/sections/SecondRoomVideo'
import { ServiceEnquirySection } from '@/components/sections/ServiceEnquirySection'
import { StatsSection } from '@/components/sections/StatsSection'

type TransitionPhase = 'idle' | 'rippling' | 'revealing' | 'entered'

const INTRO_SEEN_KEY = 'ira_intro_seen_v1'

function hasSeenIntro(): boolean {
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroSeen() {
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    // Ignore storage quota or privacy-mode failures
  }
}

function ScrollToTop() {
  const { pathname } = useLocation()
  const { scrollTo } = useSmoothScroll()
  const prevPathnameRef = useRef(pathname)

  useEffect(() => {
    // Preserve scroll position on browser reload; only reset on actual route changes
    if (prevPathnameRef.current === pathname) return
    prevPathnameRef.current = pathname
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    scrollTo(document.documentElement, { duration: 0 })
  }, [pathname, scrollTo])

  return null
}

function HomePage() {
  const prefersReducedMotion = useReducedMotion()
  const [rippleOrigin, setRippleOrigin] = useState<RippleOrigin | null>(null)
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null)
  const [phase, setPhase] = useState<TransitionPhase>(() => (hasSeenIntro() ? 'entered' : 'idle'))
  const [showHeroChrome, setShowHeroChrome] = useState(() => hasSeenIntro())

  useEffect(() => {
    if (phase !== 'revealing') return

    markIntroSeen()
    const fadeOutWhiteMs = prefersReducedMotion ? 320 : 950
    const doneTimer = window.setTimeout(() => {
      setPhase('entered')
    }, fadeOutWhiteMs)

    return () => window.clearTimeout(doneTimer)
  }, [phase, prefersReducedMotion])

  const handleEnter = (origin: RippleOrigin, video: HTMLVideoElement | null) => {
    if (phase !== 'idle') return
    markIntroSeen()
    setRippleOrigin(origin)
    setVideoEl(video)
    setPhase('rippling')
  }

  return (
    <main id="top" className="relative">
      {/* First-time visit opening video (never replayed on reloads or return visits) */}
      {(phase === 'idle' || phase === 'rippling') && (
        <HeroIntro
          onEnter={handleEnter}
          onChromeReveal={() => setShowHeroChrome(true)}
          isTransitioning={phase === 'rippling'}
        />
      )}

      {/* Static hero -> About -> Rooms -> Projects -> Stats -> Light Services -> FAQ -> Footer */}
      {(phase === 'revealing' || phase === 'entered') && (
        <>
          <Navbar />
          <HomeStaticHero />
          <AboutSection />
          <div data-rooms-start className="relative z-30">
            <BlueprintRoomVideo />
            <SecondRoomVideo />
            <RoomShowcase />
          </div>
          <ProjectsShowcase />
          <StatsSection />
          <MoreServicesSection />
          <FaqSection />
          <Footer />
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
      <Footer />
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
      <Footer />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

function ServicesPage() {
  return (
    <main className="relative min-h-screen bg-[#f4efe6] pt-16">
      <Navbar />
      <MoreServicesSection />
      <ServiceEnquirySection />
      <Footer />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

function CareersPage() {
  return (
    <main className="relative min-h-screen bg-[#f4efe6]">
      <Navbar />
      <CareersPortal />
      <Footer />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

function CareersAdminPage() {
  return (
    <main className="relative min-h-screen bg-[#f4efe6]">
      <Navbar />
      <CareersAdmin />
      <Footer />
    </main>
  )
}

function ContactPage() {
  return (
    <main className="relative min-h-screen bg-[#0b0a09]">
      <Navbar />
      <ContactSection />
      <Footer />
      <StudioConcierge />
      <AmbientAudioEngine isHero={false} />
    </main>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  const prefersReducedMotion = useReducedMotion()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.14, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/careers/admin" element={<CareersAdminPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <SmoothScrollProvider>
        <ScrollToTop />
        <AnimatedRoutes />
      </SmoothScrollProvider>
    </BrowserRouter>
  )
}

export default App
