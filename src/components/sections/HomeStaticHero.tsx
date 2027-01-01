import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

gsap.registerPlugin(ScrollTrigger)

export function HomeStaticHero() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const { scrollTo } = useSmoothScroll()

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const heroImg = section.querySelector<HTMLElement>('.home-hero-img')
      if (!heroImg) return

      gsap.to(heroImg, {
        yPercent: 14,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, section)

    return () => ctx.revert()
  }, [])

  const handleScrollDown = () => {
    const nextSection = document.querySelector<HTMLElement>('#about, [data-rooms-start], #rooms')
    if (nextSection) {
      scrollTo(nextSection, { duration: 1.0 })
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
    }
  }

  return (
    <section
      ref={sectionRef}
      aria-label="IRA Space Architects"
      className="relative z-10 h-[100svh] w-full overflow-hidden bg-[#0b0a09]"
    >
      <img
        src="/media/images/home-hero-static.webp"
        alt="Completed contemporary architectural residence at dusk"
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        className="home-hero-img h-full w-full object-cover object-center will-change-transform"
      />

      {/* Subtle top and bottom scrims for crisp navbar and hero legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/35"
      />

      {/* Quiet editorial title anchored at bottom */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start justify-between gap-6 px-6 pb-10 sm:flex-row sm:items-end md:px-12 md:pb-14">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#e2b076]">
            IRA Space Architects
          </p>
          <h1 className="mt-3 font-display text-4xl font-light leading-[1.04] tracking-tight text-[#f6f4ef] sm:text-5xl md:text-6xl">
            Bespoke architecture &amp; timeless interiors.
          </h1>
        </div>

        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="Scroll to rooms showcase"
          className="group inline-flex cursor-pointer items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#f6f4ef]/85 transition-colors hover:text-[#e2b076]"
        >
          <span>Scroll</span>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 transition-colors group-hover:border-[#e2b076]">
            <ArrowDown
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
    </section>
  )
}
