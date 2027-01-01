import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

gsap.registerPlugin(ScrollTrigger)

const PILLARS = [
  {
    number: '01',
    label: 'Bespoke Architecture',
    to: '/services?highlight=srv-architectural-design',
  },
  {
    number: '02',
    label: 'Luxury Interiors',
    to: '/services?highlight=srv-interior-design',
  },
  {
    number: '03',
    label: 'Spatial Design & Turnkey',
    to: '/services?highlight=srv-turnkey-solutions',
  },
]

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const bgImg = section.querySelector<HTMLElement>('.about-bg-img')
      if (!bgImg) return

      // Dramatic zoom-in -> zoom-out scrub strictly on the backdrop image, anchored at bottom center
      gsap.fromTo(
        bgImg,
        { scale: 1.28 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
          },
        }
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative z-30 flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#1b1307] text-[#fff8ea]"
    >
      {/* Full-bleed responsive founders backdrop — anchored strictly to bottom so only the top crops */}
      <picture className="pointer-events-none absolute inset-0 block h-full w-full">
        <source
          media="(min-width: 768px)"
          srcSet="/media/images/founders-about-bg-desktop.jpg"
        />
        <img
          src="/media/images/founders-about-bg.jpg"
          alt="Ar. Keshav Gupta and Sakshi Gupta of IRA Space Architects"
          loading="lazy"
          className="about-bg-img h-full w-full origin-bottom object-cover object-bottom brightness-[0.6] contrast-[1.05] saturate-[1.1] sepia-[0.38] will-change-transform"
        />
      </picture>

      {/* Warm dimmed golden-yellow tint + top editorial gradient for crisp text contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#5c3f0e]/35 mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a1206]/85 via-[#241908]/58 via-[52%] to-[#120c04]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e2b076]/55 to-transparent"
      />

      {/* Combined About content positioned over the upper mural */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-10 pt-20 md:px-12 md:pt-24 lg:px-16 lg:pt-28">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#f0c574]">
              The Practice · About Us
            </p>
            <h2
              id="about-heading"
              className="mt-3 font-display text-4xl font-normal leading-[1.02] tracking-tight text-[#fff9ec] sm:text-5xl lg:text-6xl"
            >
              IRA Space Architects
            </h2>
            <p className="mt-4 max-w-sm font-display text-2xl font-normal italic leading-snug text-[#f7e4b2] sm:text-[1.7rem]">
              Quiet precision, shaped around how you live.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-7 lg:border-l lg:border-[#f0c574]/40 lg:pl-12">
            <p className="text-justify text-base font-medium leading-relaxed text-[#fff9ec] sm:text-lg">
              IRA Space Architects is a multidisciplinary architecture and interior design studio
              offering end-to-end design services in the realm of bespoke architecture, luxury
              interiors, and spatial design.
            </p>
            <p className="text-justify text-sm font-normal leading-relaxed text-[#fbf1d8]/92 sm:text-[15px]">
              With a distinctive design sensibility, the studio endeavours to create refined
              residential and commercial spaces that embody individuality, functionality, and
              timeless elegance. Our practice is defined by a meticulous approach to design, an
              appreciation for materiality, and a commitment to architectural excellence.
            </p>
            <p className="text-justify text-sm font-normal leading-relaxed text-[#fbf1d8]/90 sm:text-[15px]">
              At IRA Space Architects, we transform our clients&apos; visions into functional,
              aesthetically refined, and thoughtfully designed environments. From conceptualisation
              to execution, we curate cohesive spatial experiences that reflect the aspirations and
              lifestyles of our clientele.
            </p>

            {/* Clickable service pillar links → /services with centered 1s spotlight highlight */}
            <div className="grid grid-cols-1 gap-4 border-t border-[#f0c574]/35 pt-6 sm:grid-cols-3">
              {PILLARS.map((pillar) => (
                <Link
                  key={pillar.number}
                  to={pillar.to}
                  className="group flex flex-col items-start transition-opacity hover:opacity-100"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#f0c574]">
                    {pillar.number}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-sm font-medium tracking-wide text-[#fff9ec] transition-colors group-hover:border-[#f0c574] group-hover:text-[#f7e4b2]">
                    <span>{pillar.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[#f0c574] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom breathing space keeping founders unobstructed */}
      <div className="relative z-10 flex min-h-[26svh] items-end justify-between bg-gradient-to-t from-black/65 via-transparent to-transparent px-6 pb-7 md:px-12 md:pb-9 lg:px-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#f7e4b2]">
          Ar. Keshav Gupta &amp; Sakshi Gupta
        </p>
        <p className="hidden text-[10px] font-semibold uppercase tracking-[0.28em] text-[#f0c574] sm:block">
          Founders · Est. 2015
        </p>
      </div>
    </section>
  )
}
