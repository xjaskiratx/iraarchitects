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
  number: string
  name: string
  description?: string
  tiles: ServiceTile[]
}

const SERVICE_ROWS: ServiceRow[] = [
  {
    id: 'srv-architectural-design',
    number: '01',
    name: 'Architectural Design',
    description:
      'Innovative architectural solutions for residential, commercial, and institutional spaces, balancing aesthetics, functionality, and context.',
    tiles: [
      {
        id: 'tile-arch-1',
        serviceName: 'Architectural Design',
        title: 'Architectural Design',
        subtitle: '01 — Residential, Commercial & Institutional',
        description:
          'Innovative architectural solutions for residential, commercial, and institutional spaces, balancing aesthetics, functionality, and context.',
        src: '/media/images/landscape6.jpeg',
        alt: 'Architectural exterior pavilion design',
        width: 1280,
        height: 984,
      },
      {
        id: 'tile-arch-2',
        serviceName: 'Architectural Design',
        title: 'Contextual Built Form',
        subtitle: '01 — Architectural Design',
        description:
          'Innovative architectural solutions for residential, commercial, and institutional spaces, balancing aesthetics, functionality, and context.',
        src: '/media/images/landscape8.jpeg',
        alt: 'Contemporary architectural living volume',
        width: 1280,
        height: 800,
      },
    ],
  },
  {
    id: 'srv-interior-design',
    number: '02',
    name: 'Interior Design',
    description:
      'Bespoke interiors that reflect individuality through thoughtful spatial planning, material selection, textures, lighting, and detailing.',
    tiles: [
      {
        id: 'tile-int-1',
        serviceName: 'Interior Design',
        title: 'Living Pavilion Composition',
        subtitle: '02 — Interior Design',
        description:
          'Bespoke interiors that reflect individuality through thoughtful spatial planning, material selection, textures, lighting, and detailing.',
        src: '/media/images/landscape1.jpeg',
        alt: 'Bespoke minimalist living pavilion interior',
        width: 1280,
        height: 913,
      },
      {
        id: 'tile-int-2',
        serviceName: 'Interior Design',
        title: 'Private Suite Sanctuary',
        subtitle: '02 — Interior Design',
        description:
          'Bespoke interiors that reflect individuality through thoughtful spatial planning, material selection, textures, lighting, and detailing.',
        src: '/media/images/landscape4.jpeg',
        alt: 'Calm residential bedroom interior',
        width: 1280,
        height: 913,
      },
    ],
  },
  {
    id: 'srv-space-planning',
    number: '03',
    name: 'Space Planning',
    description:
      'Efficient and purposeful layouts that enhance functionality, circulation, comfort, and spatial experience.',
    tiles: [
      {
        id: 'tile-sp-1',
        serviceName: 'Space Planning',
        title: 'Spatial Flow & Zoning',
        subtitle: '03 — Space Planning',
        description:
          'Efficient and purposeful layouts that enhance functionality, circulation, comfort, and spatial experience.',
        src: '/media/images/landscape2.jpeg',
        alt: 'Open-plan courtyard dining layout',
        width: 1280,
        height: 913,
      },
      {
        id: 'tile-sp-2',
        serviceName: 'Space Planning',
        title: 'Functional Circulation',
        subtitle: '03 — Space Planning',
        description:
          'Efficient and purposeful layouts that enhance functionality, circulation, comfort, and spatial experience.',
        src: '/media/images/landscape9.jpeg',
        alt: 'Balanced interior circulation gallery',
        width: 1280,
        height: 853,
      },
    ],
  },
  {
    id: 'srv-landscape-design',
    number: '04',
    name: 'Landscape Design',
    description:
      'Designing harmonious outdoor environments that establish a meaningful connection between architecture and nature.',
    tiles: [
      {
        id: 'tile-land-1',
        serviceName: 'Landscape Design',
        title: 'Courtyard Threshold',
        subtitle: '04 — Landscape Design',
        description:
          'Designing harmonious outdoor environments that establish a meaningful connection between architecture and nature.',
        src: '/media/images/landscape2.jpeg',
        alt: 'Outdoor courtyard greenery connecting to interior',
        width: 1280,
        height: 913,
      },
      {
        id: 'tile-land-2',
        serviceName: 'Landscape Design',
        title: 'Architecture & Nature',
        subtitle: '04 — Landscape Design',
        description:
          'Designing harmonious outdoor environments that establish a meaningful connection between architecture and nature.',
        src: '/media/images/landscape6.jpeg',
        alt: 'Landscaped exterior pavilion view',
        width: 1280,
        height: 984,
      },
    ],
  },
  {
    id: 'srv-3d-visualization',
    number: '05',
    name: '3D Visualization',
    description:
      'Realistic architectural renderings and conceptual visualizations that bring design ideas to life before execution.',
    tiles: [
      {
        id: 'tile-3d-1',
        serviceName: '3D Visualization',
        title: 'Concept Rendering',
        subtitle: '05 — 3D Visualization',
        description:
          'Realistic architectural renderings and conceptual visualizations that bring design ideas to life before execution.',
        src: '/media/images/hero-intro-poster.jpg',
        alt: 'Photorealistic architectural 3D render',
        width: 1280,
        height: 720,
      },
      {
        id: 'tile-3d-2',
        serviceName: '3D Visualization',
        title: 'Material & Light Study',
        subtitle: '05 — 3D Visualization',
        description:
          'Realistic architectural renderings and conceptual visualizations that bring design ideas to life before execution.',
        src: '/media/images/landscape7.jpeg',
        alt: 'Architectural interior light visualization',
        width: 1280,
        height: 913,
      },
    ],
  },
  {
    id: 'srv-renovation-remodeling',
    number: '06',
    name: 'Renovation & Remodeling',
    description:
      'Reimagining existing spaces with contemporary design solutions while enhancing their functionality and character.',
    tiles: [
      {
        id: 'tile-ren-1',
        serviceName: 'Renovation & Remodeling',
        title: 'Contemporary Reimagination',
        subtitle: '06 — Renovation & Remodeling',
        description:
          'Reimagining existing spaces with contemporary design solutions while enhancing their functionality and character.',
        src: '/media/images/landscape3.jpeg',
        alt: 'Remodeled minimalist kitchen space',
        width: 1280,
        height: 852,
      },
      {
        id: 'tile-ren-2',
        serviceName: 'Renovation & Remodeling',
        title: 'Character & Function',
        subtitle: '06 — Renovation & Remodeling',
        description:
          'Reimagining existing spaces with contemporary design solutions while enhancing their functionality and character.',
        src: '/media/images/landscape5.jpeg',
        alt: 'Refined remodeled lounge interior',
        width: 1280,
        height: 984,
      },
    ],
  },
  {
    id: 'srv-furniture-lighting',
    number: '07',
    name: 'Furniture & Lighting Design',
    description:
      'Customized furniture, lighting concepts, and design details that complement the overall spatial identity.',
    tiles: [
      {
        id: 'tile-fl-1',
        serviceName: 'Furniture & Lighting Design',
        title: 'Bespoke Furniture & Millwork',
        subtitle: '07 — Furniture & Lighting Design',
        description:
          'Customized furniture, lighting concepts, and design details that complement the overall spatial identity.',
        src: '/media/images/landscape8.jpeg',
        alt: 'Custom architectural dining furniture',
        width: 1280,
        height: 800,
      },
      {
        id: 'tile-fl-2',
        serviceName: 'Furniture & Lighting Design',
        title: 'Layered Lighting Concepts',
        subtitle: '07 — Furniture & Lighting Design',
        description:
          'Customized furniture, lighting concepts, and design details that complement the overall spatial identity.',
        src: '/media/images/landscape5.jpeg',
        alt: 'Warm evening architectural lighting',
        width: 1280,
        height: 984,
      },
    ],
  },
  {
    id: 'srv-project-management',
    number: '08',
    name: 'Project Management & Site Supervision',
    description:
      'Design coordination, technical guidance, and site supervision to maintain quality and design integrity throughout execution.',
    tiles: [
      {
        id: 'tile-pm-1',
        serviceName: 'Project Management & Site Supervision',
        title: 'Technical Coordination',
        subtitle: '08 — Project Management & Site Supervision',
        description:
          'Design coordination, technical guidance, and site supervision to maintain quality and design integrity throughout execution.',
        src: '/media/images/new-room-poster.jpg',
        alt: 'Architectural construction and detailing coordination',
        width: 1280,
        height: 720,
      },
      {
        id: 'tile-pm-2',
        serviceName: 'Project Management & Site Supervision',
        title: 'Execution Quality Control',
        subtitle: '08 — Project Management & Site Supervision',
        description:
          'Design coordination, technical guidance, and site supervision to maintain quality and design integrity throughout execution.',
        src: '/media/images/landscape9.jpeg',
        alt: 'Precision stone and interior finish execution',
        width: 1280,
        height: 853,
      },
    ],
  },
  {
    id: 'srv-turnkey-solutions',
    number: '09',
    name: 'Turnkey Solutions',
    description:
      'End-to-end design and execution services, from initial concept development to final project handover.',
    tiles: [
      {
        id: 'tile-tk-1',
        serviceName: 'Turnkey Solutions',
        title: 'Concept to Handover',
        subtitle: '09 — Turnkey Solutions',
        description:
          'End-to-end design and execution services, from initial concept development to final project handover.',
        src: '/media/images/second-room-poster.jpg',
        alt: 'Completed turnkey interior suite',
        width: 1280,
        height: 720,
      },
      {
        id: 'tile-tk-2',
        serviceName: 'Turnkey Solutions',
        title: 'End-to-End Delivery',
        subtitle: '09 — Turnkey Solutions',
        description:
          'End-to-end design and execution services, from initial concept development to final project handover.',
        src: '/media/images/landscape1.jpeg',
        alt: 'Fully finished residence delivered turnkey',
        width: 1280,
        height: 913,
      },
    ],
  },
  {
    id: 'srv-urban-planning',
    number: '10',
    name: 'Urban Planning',
    tiles: [
      {
        id: 'tile-up-1',
        serviceName: 'Urban Planning',
        title: 'Urban Planning',
        subtitle: '10 — Urban Planning',
        description: 'Urban planning services by IRA Space Architects.',
        src: '/media/images/landscape7.jpeg',
        alt: 'Urban planning and spatial framework study',
        width: 1280,
        height: 913,
      },
      {
        id: 'tile-up-2',
        serviceName: 'Urban Planning',
        title: 'Spatial Context & Scale',
        subtitle: '10 — Urban Planning',
        description: 'Urban planning services by IRA Space Architects.',
        src: '/media/images/landscape6.jpeg',
        alt: 'Architectural context and site integration',
        width: 1280,
        height: 984,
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
      aria-label="Our services"
      className="relative z-30 overflow-x-clip bg-[#050504] px-6 py-16 text-[var(--arch-ivory)] md:px-12 md:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/15 pb-6 md:mb-12 md:flex-row md:items-end">
          <h2 className="text-3xl font-light tracking-tight md:text-5xl">
            Our Services
          </h2>
          <p className="max-w-xl text-sm font-light leading-relaxed text-[var(--arch-ivory)]/75 md:text-right">
            At IRA Space Architects, we offer comprehensive architectural and interior design
            solutions, transforming our clients’ visions into functional, aesthetically refined,
            and thoughtfully designed spaces.
          </p>
        </div>

        <div className="divide-y divide-white/10">
          {SERVICE_ROWS.map((row) => (
            <div
              key={row.id}
              className="service-row grid grid-cols-1 items-center gap-5 py-6 md:grid-cols-12 md:gap-8 md:py-7"
            >
              {/* Flush-left service number, name, and description */}
              <div className="service-row-name will-change-transform md:col-span-6">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#b8793b]">
                  {row.number}
                </p>
                <h3 className="mt-1.5 text-2xl font-light tracking-tight text-[var(--arch-ivory)] md:text-3xl">
                  {row.name}
                </h3>
                {row.description && (
                  <p className="mt-2 max-w-lg text-xs font-light leading-relaxed text-[var(--arch-ivory)]/70 md:text-sm">
                    {row.description}
                  </p>
                )}
              </div>

              {/* Row of clickable image tiles */}
              <div className="service-row-tiles grid grid-cols-2 gap-3 md:col-span-6 md:gap-4">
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
