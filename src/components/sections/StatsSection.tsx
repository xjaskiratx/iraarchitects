import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

gsap.registerPlugin(ScrollTrigger)

interface StatItem {
  id: string
  finalValue: string
  label: string
}

interface RecognitionItem {
  id: string
  publication: string
  year: string
  title: string
  detail: string
}

const STATS: StatItem[] = [
  { id: 'stat-1', finalValue: '48+', label: 'Completed Spaces' },
  { id: 'stat-2', finalValue: '12', label: 'Years of Practice' },
  { id: 'stat-3', finalValue: '140K', label: 'Sq. Ft. Crafted' },
]

const RECOGNITIONS: RecognitionItem[] = [
  {
    id: 'rec-1',
    publication: 'Architectural Digest',
    year: '2025',
    title: 'AD100 — Emerging Architecture & Interiors',
    detail:
      'Recognized among the most influential practices redefining contemporary residential architecture across India.',
  },
  {
    id: 'rec-2',
    publication: 'Elle Decor India',
    year: '2024',
    title: 'Best Residential Spatial Design',
    detail:
      'Honored for calm daylight choreography, bespoke joinery, and seamless indoor-outdoor thresholds.',
  },
  {
    id: 'rec-3',
    publication: 'Wallpaper*',
    year: '2024',
    title: 'Architects’ Directory Feature',
    detail:
      'Featured for disciplined modernist geometry grounded in regional stone, timber, and lime plaster.',
  },
  {
    id: 'rec-4',
    publication: 'IIA National Awards',
    year: '2023',
    title: 'Commendation — Material Craftsmanship',
    detail:
      'Awarded for precision detailing and enduring material honesty across coastal and urban projects.',
  },
]

export function StatsSection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [shineTriggered, setShineTriggered] = useState(false)
  const [selectedAward, setSelectedAward] = useState<RecognitionItem | null>(null)
  const [modalShine, setModalShine] = useState(false)
  const { lockScroll, unlockScroll } = useSmoothScroll()

  useEffect(() => {
    if (!selectedAward) return undefined
    lockScroll()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAward(null)
    }
    window.addEventListener('keydown', onKeyDown)

    const shineTimer = window.setTimeout(() => setModalShine(true), 520)

    return () => {
      window.clearTimeout(shineTimer)
      window.removeEventListener('keydown', onKeyDown)
      setModalShine(false)
      unlockScroll()
    }
  }, [selectedAward, lockScroll, unlockScroll])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const projectsEl = document.getElementById('projects')
      const bgTargets = projectsEl ? [projectsEl, section] : section
      const spotlights = gsap.utils.toArray<HTMLElement>('.stat-spotlight', section)
      const statWraps = gsap.utils.toArray<HTMLElement>('.stat-swap-wrap', section)
      const awardWraps = gsap.utils.toArray<HTMLElement>('.award-tile-wrap', section)

      gsap.set(spotlights, { autoAlpha: 0, maskPosition: '0% 0%', webkitMaskPosition: '0% 0%' })
      gsap.set(statWraps, { rotateY: 0, autoAlpha: 1, transformPerspective: 1000 })
      gsap.set(awardWraps, { autoAlpha: 0, rotateY: -45, transformPerspective: 1000 })

      // 1. Seamless beige (#e8dfd1) -> black (#050504) fade
      gsap.fromTo(
        bgTargets,
        { backgroundColor: '#e8dfd1' },
        {
          backgroundColor: '#050504',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 65%',
            end: 'top 15%',
            scrub: true,
          },
        }
      )

      // 2. Single deterministic, fully reversible scrub timeline
      let hasShined = false
      const awardGridEl = section.querySelector<HTMLElement>('.award-grid-layer')

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 15%',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (awardGridEl) {
              awardGridEl.style.pointerEvents = self.progress >= 0.48 ? 'auto' : 'none'
            }
            if (self.progress >= 0.68 && !hasShined) {
              hasShined = true
              setShineTriggered(true)
            } else if (self.progress < 0.55 && hasShined) {
              hasShined = false
              setShineTriggered(false)
            }
          },
        },
      })

      // Stats spotlight reveal (bottom-to-top, left-to-right)
      spotlights.forEach((el, idx) => {
        tl.to(
          el,
          {
            autoAlpha: 1,
            maskPosition: '0% 100%',
            webkitMaskPosition: '0% 100%',
            duration: 0.1,
            ease: 'power1.out',
          },
          idx * 0.04
        )
      })

      // Hold stats visible briefly
      tl.to({}, { duration: 0.06 }, 0.18)

      // Stats rotate 45deg and fade completely out before awards enter
      tl.to(
        statWraps,
        {
          rotateY: 45,
          autoAlpha: 0,
          stagger: 0.025,
          duration: 0.14,
          ease: 'power2.in',
        },
        0.24
      )

      // Award tile wrappers rotate & fade in cleanly (decoupled from Framer Motion buttons)
      tl.to(
        awardWraps,
        {
          rotateY: 0,
          autoAlpha: 1,
          stagger: 0.04,
          duration: 0.15,
          ease: 'power2.out',
        },
        0.46
      )

      // Hold while diagonal shine runs across all 4 tiles before scrolling past
      tl.to({}, { duration: 0.32 }, 0.68)
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="stats"
      ref={sectionRef}
      aria-label="Studio figures and recognition"
      className="relative z-30 h-[210vh] w-full bg-[#e8dfd1] text-[var(--arch-ivory)]"
    >
      <div
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden px-6 md:px-12"
        style={{ perspective: '1000px' }}
      >
        {/* Stats grid */}
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-16 md:grid-cols-3 md:gap-10">
          {STATS.map((stat) => (
            <div
              key={stat.id}
              className="stat-swap-wrap flex flex-col items-center text-center will-change-transform"
            >
              <div className="stat-spotlight swoosh-btt-mask flex flex-col items-center text-center">
                <span className="bronze-gold-text text-6xl font-light tracking-tight sm:text-7xl md:text-8xl">
                  {stat.finalValue}
                </span>

                <p className="mt-4 text-xs uppercase tracking-[0.26em] text-[var(--arch-ivory)]/75">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 4 Award / Magazine mention tiles (GSAP animates wrapper; Framer Motion owns inner button) */}
        <div className="award-grid-layer pointer-events-none absolute inset-0 flex items-center justify-center px-6 md:px-12">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RECOGNITIONS.map((item, idx) => {
              const isOtherDimmed = selectedAward !== null && selectedAward.id !== item.id
              return (
                <div
                  key={item.id}
                  className={`award-tile-wrap transition-[filter,opacity] duration-300 will-change-transform ${
                    isOtherDimmed ? 'opacity-55 blur-[4px]' : ''
                  }`}
                >
                  <motion.button
                    type="button"
                    layoutId={`award-tile-${item.id}`}
                    onClick={() => setSelectedAward(item)}
                    className="award-tile relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden border border-white/25 bg-white/[0.07] p-6 text-left transition-colors hover:border-[#b8793b]/70 hover:bg-white/[0.11] md:p-7"
                  >
                    {/* Diagonal shine sweeping through all tiles once shown */}
                    <span
                      aria-hidden="true"
                      className={`shine-overlay pointer-events-none absolute inset-0 ${
                        shineTriggered ? 'shine-overlay-active' : ''
                      }`}
                      style={{ animationDelay: `${idx * 90}ms` }}
                    />
                    <div className="relative z-10 flex w-full items-center justify-between text-[11px] uppercase tracking-[0.24em] text-[#b8793b]">
                      <span>{item.publication}</span>
                      <span>{item.year}</span>
                    </div>
                    <h3 className="relative z-10 mt-10 text-lg font-light leading-snug text-[var(--arch-ivory)]/90">
                      {item.title}
                    </h3>
                  </motion.button>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Centered Award Modal — spins 360° to the front while the other awards stay blurred behind */}
      <AnimatePresence>
        {selectedAward && (
          <motion.div
            key="award-backdrop"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedAward(null)}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            style={{ perspective: 1200 }}
            className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-black/35 px-6 backdrop-blur-md"
          >
            <motion.div
              layoutId={`award-tile-${selectedAward.id}`}
              initial={{ rotateY: 0, scale: 0.92 }}
              animate={{ rotateY: 360, scale: 1 }}
              exit={{ rotateY: 0, scale: 0.92, opacity: 0 }}
              transition={{
                layout: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                rotateY: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
                scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              }}
              style={{ transformPerspective: 1200, transformStyle: 'preserve-3d' }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl cursor-default overflow-hidden border border-[#b8793b]/45 bg-[#11100e] p-8 text-[var(--arch-ivory)] shadow-2xl will-change-transform md:p-12"
            >
              {/* Diagonal light striking through on arrival */}
              <span
                aria-hidden="true"
                className={`shine-overlay pointer-events-none absolute inset-0 ${
                  modalShine ? 'shine-overlay-active' : ''
                }`}
              />
              <div className="relative z-10 flex items-center justify-between text-xs uppercase tracking-[0.26em] text-[#b8793b]">
                <span>{selectedAward.publication}</span>
                <span>{selectedAward.year}</span>
              </div>
              <h3 className="relative z-10 mt-6 text-3xl font-light leading-tight tracking-tight md:text-4xl">
                {selectedAward.title}
              </h3>
              <p className="relative z-10 mt-5 text-sm font-light leading-relaxed text-[var(--arch-ivory)]/75 md:text-base">
                {selectedAward.detail}
              </p>
              <p className="relative z-10 mt-8 text-[11px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/45">
                Click outside to close
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
