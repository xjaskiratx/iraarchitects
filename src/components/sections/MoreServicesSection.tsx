import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

interface FeaturedService {
  id: string
  number: string
  name: string
  description: string
  src: string
  alt: string
  width: number
  height: number
}

interface AdditionalService {
  id: string
  number: string
  name: string
  description: string
}

// Highlighted services: 01, 02, 05, 09, 10 (each with one curated thumbnail image)
const FEATURED_SERVICES: FeaturedService[] = [
  {
    id: 'srv-architectural-design',
    number: '01',
    name: 'Architectural Design',
    description:
      'Innovative architectural solutions for residential, commercial, and institutional spaces, balancing aesthetics, functionality, and context.',
    src: '/media/images/landscape6.jpeg',
    alt: 'Architectural exterior pavilion design',
    width: 1280,
    height: 984,
  },
  {
    id: 'srv-interior-design',
    number: '02',
    name: 'Interior Design',
    description:
      'Bespoke interiors that reflect individuality through thoughtful spatial planning, material selection, textures, lighting, and detailing.',
    src: '/media/images/landscape1.jpeg',
    alt: 'Bespoke minimalist living pavilion interior',
    width: 1280,
    height: 913,
  },
  {
    id: 'srv-3d-visualization',
    number: '03',
    name: '3D Visualization',
    description:
      'Realistic architectural renderings and conceptual visualizations that bring design ideas to life before execution.',
    src: '/media/images/landscape7.jpeg',
    alt: 'Architectural interior light visualization',
    width: 1280,
    height: 913,
  },
  {
    id: 'srv-turnkey-solutions',
    number: '04',
    name: 'Turnkey Solutions',
    description:
      'End-to-end design and execution services, from initial concept development to final project handover.',
    src: '/media/images/landscape4.jpeg',
    alt: 'Fully finished residence delivered turnkey',
    width: 1280,
    height: 913,
  },
  {
    id: 'srv-urban-planning',
    number: '05',
    name: 'Urban Planning',
    description:
      'Context-led urban planning frameworks shaping resilient neighborhoods, public realms, and cohesive spatial systems.',
    src: '/media/images/landscape8.jpeg',
    alt: 'Urban planning and spatial framework study',
    width: 1280,
    height: 800,
  },
]

// Complementary text-only services: 06 – 10
const ADDITIONAL_SERVICES: AdditionalService[] = [
  {
    id: 'srv-space-planning',
    number: '06',
    name: 'Space Planning',
    description:
      'Efficient and purposeful layouts that enhance functionality, circulation, comfort, and spatial experience.',
  },
  {
    id: 'srv-landscape-design',
    number: '07',
    name: 'Landscape Design',
    description:
      'Designing harmonious outdoor environments that establish a meaningful connection between architecture and nature.',
  },
  {
    id: 'srv-renovation-remodeling',
    number: '08',
    name: 'Renovation & Remodeling',
    description:
      'Reimagining existing spaces with contemporary design solutions while enhancing their functionality and character.',
  },
  {
    id: 'srv-furniture-lighting',
    number: '09',
    name: 'Furniture & Lighting Design',
    description:
      'Customized furniture, lighting concepts, and design details that complement the overall spatial identity.',
  },
  {
    id: 'srv-project-management',
    number: '10',
    name: 'Project Management & Site Supervision',
    description:
      'Design coordination, technical guidance, and site supervision to maintain quality and design integrity throughout execution.',
  },
]

function ExpandedServiceModal({
  service,
  onClose,
}: {
  service: FeaturedService
  onClose: () => void
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({ container: scrollContainerRef })
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.18])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -70])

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
      aria-label={service.name}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#f4efe6] text-[#5c1223]"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-5 md:px-12">
        <span className="rounded-full bg-[#5c1223]/90 px-4 py-1.5 text-xs uppercase tracking-[0.26em] text-[#fbf4e4] backdrop-blur-md">
          {service.number} — {service.name}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close service detail"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#5c1223]/30 bg-[#f4efe6]/90 text-[#5c1223] shadow-lg backdrop-blur-md transition-colors hover:bg-[#5c1223] hover:text-[#fbf4e4]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative -mt-20 h-[78vh] w-full overflow-hidden">
        <motion.div
          layoutId={`service-card-${service.id}`}
          style={{ scale: imageScale }}
          className="h-full w-full will-change-transform"
        >
          <img
            src={service.src}
            alt={service.alt}
            width={service.width}
            height={service.height}
            className="h-full w-full object-cover"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
        />
      </div>

      <motion.div
        style={{ y: textY }}
        className="mx-auto grid min-h-[60vh] max-w-6xl gap-10 px-6 py-20 will-change-transform md:grid-cols-12 md:px-12 md:py-28"
      >
        <div className="md:col-span-6">
          <p className="text-xs uppercase tracking-[0.26em] text-[#8a263d]">
            Signature Discipline · {service.number}
          </p>
          <h3 className="mt-3 font-display text-4xl font-light tracking-tight text-[#4d0f1d] md:text-6xl">
            {service.name}
          </h3>
        </div>

        <div className="space-y-6 md:col-span-6 md:border-l md:border-[#5c1223]/15 md:pl-10">
          <p className="text-lg font-light leading-relaxed text-[#5c1223]/90">
            {service.description}
          </p>
          <p className="text-sm font-light leading-relaxed text-[#5c1223]/70">
            Executed end-to-end by our in-house specialists — from material sourcing and shop
            drawings to on-site installation and final finishing.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-2 border-b border-[#5c1223]/45 pb-1 text-xs uppercase tracking-[0.22em] text-[#5c1223] transition-opacity hover:opacity-70"
          >
            Back to services
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function MoreServicesSection() {
  const [selectedService, setSelectedService] = useState<FeaturedService | null>(null)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const { lockScroll, unlockScroll } = useSmoothScroll()

  const highlightParam = searchParams.get('highlight')

  useEffect(() => {
    if (selectedService) {
      lockScroll()
      return () => unlockScroll()
    }
    return undefined
  }, [selectedService, lockScroll, unlockScroll])

  // Vertically center the targeted service card and spotlight it for 1s by dimming the rest of the screen
  useEffect(() => {
    if (!highlightParam) return undefined

    let clearTimer: number | undefined
    const scrollTimer = window.setTimeout(() => {
      const targetEl = document.getElementById(highlightParam)
      if (!targetEl) return

      const rect = targetEl.getBoundingClientRect()
      const centeredTop = Math.max(
        0,
        rect.top + window.scrollY - (window.innerHeight - rect.height) / 2
      )
      window.scrollTo({ top: centeredTop, behavior: 'auto' })
      setHighlightedId(highlightParam)

      clearTimer = window.setTimeout(() => {
        setHighlightedId(null)
        setSearchParams({}, { replace: true })
      }, 1000)
    }, 100)

    return () => {
      window.clearTimeout(scrollTimer)
      if (clearTimer) window.clearTimeout(clearTimer)
    }
  }, [highlightParam, setSearchParams])

  const primaryPair = FEATURED_SERVICES.slice(0, 2) // 01, 02
  const secondaryTrio = FEATURED_SERVICES.slice(2) // 03, 04, 05

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative z-30 overflow-x-clip bg-[#f4efe6] px-6 py-24 text-[#5c1223] md:px-12 lg:px-16 lg:py-32"
    >
      {/* 1s spotlight dim overlay when landing via an About pillar link */}
      {createPortal(
        <AnimatePresence>
          {highlightedId && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none fixed inset-0 z-40 bg-black/68"
            />
          )}
        </AnimatePresence>,
        document.body
      )}

      <div className="mx-auto max-w-7xl">
        {/* Clean header (About intro moved to dedicated AboutSection before Rooms) */}
        <div className="mb-14 flex flex-col justify-between gap-4 border-b border-[#5c1223]/18 pb-8 md:mb-16 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#8a263d]">
              Capabilities
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-4xl font-light tracking-tight text-[#4d0f1d] sm:text-5xl md:text-6xl"
            >
              Our Services
            </h2>
          </div>
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8a263d]/80">
            05 Signature · 05 Supporting
          </p>
        </div>

        {/* Highlighted Row 1: Services 01 & 02 (Large editorial pair) */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
          {primaryPair.map((service) => {
            const isHighlighted = highlightedId === service.id
            return (
              <button
                key={service.id}
                id={service.id}
                type="button"
                onClick={() => setSelectedService(service)}
                className={`group flex h-full cursor-pointer flex-col text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c1223] ${
                  isHighlighted
                    ? 'relative z-50 rounded-sm bg-[#f4efe6] p-3 shadow-2xl ring-2 ring-[#e2b076]'
                    : ''
                }`}
              >
                <motion.div
                  layoutId={`service-card-${service.id}`}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8dfd1]"
                >
                  <img
                    src={service.src}
                    alt={service.alt}
                    width={service.width}
                    height={service.height}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-4 top-4 bg-[#f4efe6]/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[#5c1223] backdrop-blur-sm">
                    {service.number}
                  </span>
                </motion.div>

                <div className="mt-5 flex items-start justify-between gap-4 border-b border-[#5c1223]/18 pb-6">
                  <div>
                    <h3 className="font-display text-3xl font-light tracking-tight text-[#4d0f1d] transition-colors group-hover:text-[#8a263d] md:text-4xl">
                      {service.name}
                    </h3>
                    <p className="mt-2.5 max-w-lg text-sm font-light leading-relaxed text-[#5c1223]/75">
                      {service.description}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="mt-1.5 h-5 w-5 shrink-0 text-[#8a263d] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </div>
              </button>
            )
          })}
        </div>

        {/* Highlighted Row 2: Services 03, 04 & 05 (Balanced 3-column showcase) */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:mt-14 md:grid-cols-3 lg:gap-10">
          {secondaryTrio.map((service) => {
            const isHighlighted = highlightedId === service.id
            return (
              <button
                key={service.id}
                id={service.id}
                type="button"
                onClick={() => setSelectedService(service)}
                className={`group flex h-full cursor-pointer flex-col text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c1223] ${
                  isHighlighted
                    ? 'relative z-50 rounded-sm bg-[#f4efe6] p-3 shadow-2xl ring-2 ring-[#e2b076]'
                    : ''
                }`}
              >
                <motion.div
                  layoutId={`service-card-${service.id}`}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8dfd1]"
                >
                  <img
                    src={service.src}
                    alt={service.alt}
                    width={service.width}
                    height={service.height}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <span className="absolute left-4 top-4 bg-[#f4efe6]/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[#5c1223] backdrop-blur-sm">
                    {service.number}
                  </span>
                </motion.div>

                <div className="mt-4 flex flex-1 flex-col justify-between border-b border-[#5c1223]/18 pb-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-2xl font-light tracking-tight text-[#4d0f1d] transition-colors group-hover:text-[#8a263d] lg:text-[1.85rem]">
                        {service.name}
                      </h3>
                      <ArrowUpRight
                        className="mt-1 h-4 w-4 shrink-0 text-[#8a263d] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2 text-xs font-light leading-relaxed text-[#5c1223]/75 sm:text-sm">
                      {service.description}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Remaining 5 services (03, 04, 06, 07, 08): Clean typographic text-only index */}
        <div className="mt-20 pt-4 lg:mt-24">
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#8a263d]">
              Also Offered
            </p>
            <span className="h-px flex-1 bg-[#5c1223]/15" aria-hidden="true" />
          </div>

          <ul className="divide-y divide-[#5c1223]/15 border-b border-[#5c1223]/15">
            {ADDITIONAL_SERVICES.map((service) => (
              <li
                key={service.id}
                className="group grid grid-cols-1 items-baseline gap-2 py-6 transition-colors hover:bg-[#5c1223]/[0.03] md:grid-cols-12 md:gap-8 md:px-2"
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8a263d]/80 md:col-span-1">
                  {service.number}
                </span>
                <h3 className="font-display text-2xl font-light tracking-tight text-[#4d0f1d] md:col-span-4 md:text-[1.75rem]">
                  {service.name}
                </h3>
                <p className="text-sm font-light leading-relaxed text-[#5c1223]/75 md:col-span-7">
                  {service.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {selectedService && (
            <ExpandedServiceModal
              service={selectedService}
              onClose={() => setSelectedService(null)}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  )
}
