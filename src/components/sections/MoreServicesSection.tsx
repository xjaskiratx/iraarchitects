import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { X } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

gsap.registerPlugin(ScrollTrigger)

interface ServiceTile {
  id: string
  serviceName: string
  title: string
  subtitle: string
  description: string
  src: string
  alt: string
  width: number
  height: number
}

interface ServiceRow {
  id: string
  name: string
  tiles: ServiceTile[]
}

const SERVICE_ROWS: ServiceRow[] = [
  {
    id: 'srv-interiors',
    name: 'Interiors',
    tiles: [
      {
        id: 'tile-int-1',
        serviceName: 'Interiors',
        title: 'Living Pavilion Composition',
        subtitle: 'Spatial Planning & Interior Architecture',
        description:
          'Balanced proportions, concealed storage, and warm timber ceilings engineered for calm daily living.',
        src: '/media/images/landscape1.jpeg',
        alt: 'Minimalist interior living pavilion',
        width: 1280,
        height: 913,
      },
      {
        id: 'tile-int-2',
        serviceName: 'Interiors',
        title: 'Courtyard Threshold',
        subtitle: 'Indoor-Outdoor Continuity',
        description:
          'Seamless lime-plastered walls opening directly onto shaded landscape courts.',
        src: '/media/images/landscape2.jpeg',
        alt: 'Courtyard dining interior',
        width: 1280,
        height: 913,
      },
      {
        id: 'tile-int-3',
        serviceName: 'Interiors',
        title: 'Private Suite Sanctuary',
        subtitle: 'Residential Interiors',
        description:
          'Low-slung teak joinery and soft acoustic drapery tailored for restful quietude.',
        src: '/media/images/landscape4.jpeg',
        alt: 'Calm residential bedroom interior',
        width: 1280,
        height: 913,
      },
    ],
  },
  {
    id: 'srv-lighting',
    name: 'Lighting',
    tiles: [
      {
        id: 'tile-lgt-1',
        serviceName: 'Lighting',
        title: 'Cove & Ambient Wash',
        subtitle: 'Architectural Lighting Design',
        description:
          'Indirect warm-dimming coves and concealed linear channels that sculpt ceiling geometry without glare.',
        src: '/media/images/landscape7.jpeg',
        alt: 'Architectural ambient ceiling lighting',
        width: 1280,
        height: 913,
      },
      {
        id: 'tile-lgt-2',
        serviceName: 'Lighting',
        title: 'Evening Lounge Glow',
        subtitle: 'Mood & Layered Illumination',
        description:
          'Layered task and accent luminaires calibrated to transition spaces effortlessly from dusk to night.',
        src: '/media/images/landscape5.jpeg',
        alt: 'Warm evening architectural lounge lighting',
        width: 1280,
        height: 984,
      },
    ],
  },
  {
    id: 'srv-furniture',
    name: 'Furniture',
    tiles: [
      {
        id: 'tile-fur-1',
        serviceName: 'Furniture',
        title: 'Bespoke Dining Millwork',
        subtitle: 'Custom Furniture & Joinery',
        description:
          'Hand-finished solid oak and brushed metal pieces designed specifically for each room’s scale.',
        src: '/media/images/landscape8.jpeg',
        alt: 'Custom architectural dining furniture',
        width: 1280,
        height: 800,
      },
      {
        id: 'tile-fur-2',
        serviceName: 'Furniture',
        title: 'Sculptural Lounge Seating',
        subtitle: 'Upholstery & Timber Craft',
        description:
          'Tactile bouclé and linen upholstery paired with mortise-and-tenon hardwood frames.',
        src: '/media/images/landscape6.jpeg',
        alt: 'Bespoke lounge seating arrangement',
        width: 1280,
        height: 984,
      },
      {
        id: 'tile-fur-3',
        serviceName: 'Furniture',
        title: 'Monolithic Kitchen Island',
        subtitle: 'Architectural Cabinetry',
        description:
          'Flush-integrated cabinetry and mitered stone islands crafted for visual stillness.',
        src: '/media/images/landscape3.jpeg',
        alt: 'Custom minimalist kitchen cabinetry',
        width: 1280,
        height: 852,
      },
    ],
  },
  {
    id: 'srv-marble',
    name: 'Marble',
    tiles: [
      {
        id: 'tile-mar-1',
        serviceName: 'Marble',
        title: 'Honed Travertine & Brass',
        subtitle: 'Natural Stone Selection',
        description:
          'Book-matched slabs and hand-honed stone surfaces sourced directly from quarries for natural patina.',
        src: '/media/images/landscape9.jpeg',
        alt: 'Honed stone and marble architectural detailing',
        width: 1280,
        height: 853,
      },
      {
        id: 'tile-mar-2',
        serviceName: 'Marble',
        title: 'Monolithic Stone Counter',
        subtitle: 'Stone Fabrication & Detailing',
        description:
          'Precision-mitered marble slabs with matte sealants that celebrate natural veining.',
        src: '/media/images/landscape3.jpeg',
        alt: 'Marble kitchen island detailing',
        width: 1280,
        height: 852,
      },
    ],
  },
]

function ExpandedServiceModal({
  tile,
  onClose,
}: {
  tile: ServiceTile
  onClose: () => void
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({ container: scrollContainerRef })
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.2])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -80])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <motion.div
      ref={scrollContainerRef}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={tile.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#e8dfd1] text-[#181715]"
    >
      {/* Top close bar (matches ProjectsShowcase modal) */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-5 md:px-12">
        <span className="rounded-full bg-black/50 px-3.5 py-1.5 text-xs uppercase tracking-[0.26em] text-[#f6f4ef] backdrop-blur-md">
          {tile.serviceName}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close service detail"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-black/65 text-[#f6f4ef] shadow-lg backdrop-blur-md transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Expanded hero photo with scroll-driven zoom-in */}
      <div className="relative -mt-20 h-[80vh] w-full overflow-hidden">
        <motion.div
          layoutId={`service-tile-${tile.id}`}
          style={{ scale: imageScale }}
          className="h-full w-full will-change-transform"
        >
          <img
            src={tile.src}
            alt={tile.alt}
            width={tile.width}
            height={tile.height}
            className="h-full w-full object-cover"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25"
        />
      </div>

      {/* Parallaxed service narrative */}
      <motion.div
        style={{ y: textY }}
        className="mx-auto grid min-h-[65vh] max-w-6xl gap-10 px-6 py-20 will-change-transform md:grid-cols-12 md:px-12 md:py-28"
      >
        <div className="md:col-span-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[#7a6b57]">
            {tile.subtitle}
          </p>
          <h3 className="mt-3 text-4xl font-light tracking-tight md:text-6xl">
            {tile.title}
          </h3>
        </div>

        <div className="space-y-6 md:col-span-6 md:border-l md:border-[#181715]/15 md:pl-10">
          <p className="text-lg font-light leading-relaxed text-[#181715]/90">
            {tile.description}
          </p>
          <p className="text-sm font-light leading-relaxed text-[#181715]/70">
            Executed end-to-end by our in-house specialists—from material sourcing and shop
            drawings to on-site installation and final finishing.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-2 border-b border-[#181715]/40 pb-1 text-xs uppercase tracking-[0.22em] text-[#181715] transition-opacity hover:opacity-70"
          >
            Back to services
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function MoreServicesSection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [selectedTile, setSelectedTile] = useState<ServiceTile | null>(null)
  const { lockScroll, unlockScroll } = useSmoothScroll()

  useEffect(() => {
    if (selectedTile) {
      lockScroll()
      return () => unlockScroll()
    }
    return undefined
  }, [selectedTile, lockScroll, unlockScroll])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>('.service-row', section)

      rows.forEach((row) => {
        const nameEl = row.querySelector<HTMLElement>('.service-row-name')
        const tiles = row.querySelectorAll<HTMLElement>('.service-row-tile')

        if (nameEl) gsap.set(nameEl, { y: 88, autoAlpha: 0 })
        gsap.set(tiles, { x: 110, autoAlpha: 0 })

        // Trigger each row's staggered slide-in as it approaches the middle of the screen (reversible on scrollback)
        const rowTl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 85%',
            end: 'top 42%',
            scrub: true,
          },
        })

        rowTl.to(
          tiles,
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.45,
            stagger: 0.14,
            ease: 'power2.out',
          },
          0
        )

        if (nameEl) {
          rowTl.to(nameEl, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out' }, 0.24)
        }
      })
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-label="More services"
      className="relative z-30 overflow-x-clip bg-[#050504] px-6 py-16 text-[var(--arch-ivory)] md:px-12 md:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 border-b border-white/15 pb-5 md:mb-10">
          <h2 className="text-3xl font-light tracking-tight md:text-5xl">
            More Services
          </h2>
        </div>

        <div className="divide-y divide-white/10">
          {SERVICE_ROWS.map((row) => (
            <div
              key={row.id}
              className="service-row grid grid-cols-1 items-center gap-5 py-4 md:grid-cols-12 md:gap-8 md:py-5"
            >
              {/* Flush-left service name */}
              <div className="md:col-span-3">
                <h3 className="service-row-name text-2xl font-light tracking-tight text-[var(--arch-ivory)] will-change-transform md:text-4xl">
                  {row.name}
                </h3>
              </div>

              {/* Row of 2-4 clickable image tiles */}
              <div className="service-row-tiles grid grid-cols-2 gap-3 sm:grid-cols-4 md:col-span-9 md:gap-4">
                {row.tiles.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setSelectedTile(tile)}
                    className="service-row-tile group block w-full cursor-pointer text-left will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    <motion.div
                      layoutId={`service-tile-${tile.id}`}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-white/5"
                    >
                      <img
                        src={tile.src}
                        alt={tile.alt}
                        width={tile.width}
                        height={tile.height}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                    </motion.div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedTile && (
          <ExpandedServiceModal
            tile={selectedTile}
            onClose={() => setSelectedTile(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
