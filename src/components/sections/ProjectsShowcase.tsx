import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'
import { localProjects } from '@/data/studioData'
import type { Project } from '@/types/architecture'

gsap.registerPlugin(ScrollTrigger)

const HEADING_WORDS = ['Built', 'Spaces']

function ExpandedProjectModal({
  project,
  onClose,
}: {
  project: Project
  onClose: () => void
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const carouselRef = useRef<HTMLDivElement | null>(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const slides = [project.heroMedia, ...project.gallery]
  const { scrollYProgress } = useScroll({ container: scrollContainerRef })
  const textY = useTransform(scrollYProgress, [0, 1], [0, -28])

  const isArrowScrollingRef = useRef(false)

  const scrollToSlide = (index: number) => {
    const el = carouselRef.current
    if (!el) return
    const clamped = Math.max(0, Math.min(slides.length - 1, index))
    const targetLeft = clamped * el.clientWidth

    gsap.killTweensOf(el)
    isArrowScrollingRef.current = true
    el.style.scrollSnapType = 'none'
    setActiveSlide(clamped)

    gsap.to(el, {
      scrollLeft: targetLeft,
      duration: 0.8,
      ease: 'power2.inOut',
      overwrite: true,
      onComplete: () => {
        el.style.scrollSnapType = ''
        isArrowScrollingRef.current = false
      },
    })
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') {
        const el = carouselRef.current
        if (!el || el.clientWidth === 0) return
        const nextIdx = Math.min(slides.length - 1, Math.round(el.scrollLeft / el.clientWidth) + 1)
        scrollToSlide(nextIdx)
      }
      if (e.key === 'ArrowLeft') {
        const el = carouselRef.current
        if (!el || el.clientWidth === 0) return
        const prevIdx = Math.max(0, Math.round(el.scrollLeft / el.clientWidth) - 1)
        scrollToSlide(prevIdx)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, slides.length])

  // Gentle horizontal scrub on incoming/outgoing carousel slides (no aggressive zoom)
  useEffect(() => {
    const scroller = carouselRef.current
    if (!scroller) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray<HTMLElement>('.modal-gallery-frame', scroller)
      frames.forEach((frame, idx) => {
        const img = frame.querySelector<HTMLElement>('.modal-gallery-img')
        if (!img) return

        if (idx > 0) {
          gsap.fromTo(
            img,
            { scale: 1.03, opacity: 0.85 },
            {
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                scroller,
                horizontal: true,
                start: 'left right',
                end: 'left left',
                scrub: true,
              },
            }
          )
        }

        gsap.fromTo(
          img,
          { opacity: 1 },
          {
            opacity: 0.82,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: frame,
              scroller,
              horizontal: true,
              start: 'left left',
              end: 'right left',
              scrub: true,
            },
          }
        )
      })
    }, scroller)

    return () => {
      gsap.killTweensOf(scroller)
      ctx.revert()
    }
  }, [project])

  const handleCarouselScroll = () => {
    if (isArrowScrollingRef.current) return
    const el = carouselRef.current
    if (!el || el.clientWidth === 0) return
    const idx = Math.round(el.scrollLeft / el.clientWidth)
    setActiveSlide((prev) => (idx !== prev ? idx : prev))
  }

  return (
    <motion.div
      ref={scrollContainerRef}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#e8dfd1] text-[#181715]"
    >
      {/* Close button outside the picture, right-aligned to the picture edge (top/bottom = half of side margin) */}
      <div className="flex items-center justify-end px-6 py-3 md:px-12 md:py-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-black/65 text-[#f6f4ef] shadow-lg backdrop-blur-md transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Horizontal photo carousel — narrower centered stage with full aspect ratio & arrows outside */}
      <div className="relative px-6 md:px-24">
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="relative h-[72vh] w-full overflow-hidden">
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              data-lenis-prevent
              className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
            >
              {slides.map((asset, idx) => (
                <figure
                  key={asset.id}
                  className="modal-gallery-frame relative flex h-full w-full shrink-0 snap-start items-center justify-center overflow-hidden bg-[#e8dfd1]"
                >
                  {idx === 0 ? (
                    <motion.div
                      layoutId={`project-media-${project.id}`}
                      className="modal-gallery-img flex h-full w-full items-center justify-center will-change-transform"
                    >
                      <img
                        src={asset.src}
                        alt={asset.alt}
                        width={asset.width}
                        height={asset.height}
                        className="max-h-full max-w-full object-contain"
                      />
                    </motion.div>
                  ) : (
                    <img
                      src={asset.src}
                      alt={asset.alt}
                      width={asset.width}
                      height={asset.height}
                      loading="lazy"
                      className="modal-gallery-img max-h-full max-w-full object-contain will-change-transform"
                    />
                  )}
                </figure>
              ))}
            </div>

            {/* Big golden slide counter in bottom-left */}
            {slides.length > 1 && (
              <span className="bronze-gold-text pointer-events-none absolute bottom-3 left-3 z-20 text-3xl font-light tracking-tight lining-nums tabular-nums md:bottom-4 md:left-4 md:text-5xl">
                {String(activeSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Side arrows positioned outside the photo frame on desktop */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide - 1)}
                disabled={activeSlide === 0}
                aria-label="Previous project photo"
                className="absolute left-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#181715]/25 bg-[#181715]/80 text-[#f6f4ef] backdrop-blur-md transition-colors hover:bg-[#181715] disabled:cursor-not-allowed disabled:opacity-30 md:-left-16"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide + 1)}
                disabled={activeSlide === slides.length - 1}
                aria-label="Next project photo"
                className="absolute right-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#181715]/25 bg-[#181715]/80 text-[#f6f4ef] backdrop-blur-md transition-colors hover:bg-[#181715] disabled:cursor-not-allowed disabled:opacity-30 md:-right-16"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Parallaxed project narrative below the top photo carousel — centered divider, equal spaces all around */}
      <motion.div
        style={{ y: textY }}
        className="grid w-full grid-cols-1 items-start gap-8 px-6 py-12 will-change-transform md:grid-cols-2 md:gap-0 md:px-12 md:py-16"
      >
        <div className="flex flex-col items-start p-0 text-left md:pr-6">
          <p className="text-xs leading-none uppercase tracking-[0.24em] text-[#7a6b57]">
            {project.category} — {slides.length} Photographs
          </p>
          <h3 className="mt-2 text-4xl font-light leading-[0.9] tracking-tight md:text-6xl">
            {project.title}
          </h3>
        </div>

        <div className="space-y-4 p-0 text-justify md:border-l md:border-[#181715]/15 md:pl-6">
          <p className="text-lg font-light leading-relaxed text-[#181715]/90">
            {project.summary}
          </p>
          <p className="text-sm font-light leading-relaxed text-[#181715]/70">
            Every material junction was detailed to age gracefully—balancing natural daylight,
            cross-ventilation, and quiet spatial proportions tailored to its site.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-2 border-b border-[#181715]/40 pb-1 text-xs uppercase tracking-[0.22em] text-[#181715] transition-opacity hover:opacity-70"
          >
            Back to all projects
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function ProjectsShowcase({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const { lockScroll, unlockScroll } = useSmoothScroll()

  // Lock background site scroll at the exact position when a project is opened
  useEffect(() => {
    if (selectedProject) {
      lockScroll()
      return () => unlockScroll()
    }
    return undefined
  }, [selectedProject, lockScroll, unlockScroll])

  // 1. Fade BOTH the dimmed Room 5 layer and #projects together from black -> beige (zero seam)
  // 2. Only when 100% beige, reveal heading, bloom photos, fade info; hide again if scrolled back up
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('.projects-heading-word', section)
      const headerDescs = gsap.utils.toArray<HTMLElement>('.projects-header-desc', section)
      const headerRule = section.querySelector<HTMLElement>('.projects-header-rule')
      const cards = gsap.utils.toArray<HTMLElement>('.project-card', section)
      const dimLayer = document.querySelector<HTMLElement>('.room-dim-layer')

      const hideAllContent = () => {
        gsap.killTweensOf('.projects-heading-letter')
        gsap.set('.projects-heading-letter', { rotateY: 45, autoAlpha: 0 })
        if (headerDescs.length > 0) {
          gsap.killTweensOf(headerDescs)
          gsap.set(headerDescs, { autoAlpha: 0 })
        }
        if (headerRule) {
          gsap.killTweensOf(headerRule)
          gsap.set(headerRule, { borderColor: 'rgba(24, 23, 21, 0)' })
        }
        cards.forEach((card) => {
          const photo = card.querySelector<HTMLElement>('.project-card-photo')
          const vignette = card.querySelector<HTMLElement>('.project-card-vignette')
          const meta = card.querySelector<HTMLElement>('.project-card-meta')
          if (photo) {
            gsap.killTweensOf(photo)
            gsap.set(photo, { autoAlpha: 0, scale: 0.92, filter: 'blur(6px)' })
          }
          if (vignette) {
            gsap.killTweensOf(vignette)
            gsap.set(vignette, { autoAlpha: 0 })
          }
          if (meta) {
            gsap.killTweensOf(meta)
            gsap.set(meta, { autoAlpha: 0 })
          }
        })
      }

      hideAllContent()

      const revealCard = (card: HTMLElement, delayBase = 0) => {
        const photo = card.querySelector<HTMLElement>('.project-card-photo')
        const vignette = card.querySelector<HTMLElement>('.project-card-vignette')
        const meta = card.querySelector<HTMLElement>('.project-card-meta')

        if (photo) {
          gsap.to(photo, {
            autoAlpha: 1,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.9,
            delay: delayBase,
            ease: 'power2.out',
          })
        }
        if (vignette) {
          gsap.to(vignette, {
            autoAlpha: 1,
            duration: 0.9,
            delay: delayBase,
            ease: 'power2.out',
          })
        }
        if (meta) {
          gsap.to(meta, {
            autoAlpha: 1,
            duration: 0.7,
            delay: delayBase + 0.14,
            ease: 'power2.out',
          })
        }
      }

      const lowerTriggers: ScrollTrigger[] = []

      const triggerBeigeContentReveal = () => {
        words.forEach((word, idx) => {
          const letters = word.querySelectorAll<HTMLElement>('.projects-heading-letter')
          gsap.to(letters, {
            rotateY: 0,
            autoAlpha: 1,
            duration: 0.75,
            delay: idx * 0.16,
            ease: 'power2.out',
          })
        })

        if (headerRule) {
          gsap.to(headerRule, {
            borderColor: 'rgba(24, 23, 21, 0.15)',
            duration: 0.7,
            delay: 0.15,
            ease: 'power2.out',
          })
        }
        if (headerDescs.length > 0) {
          gsap.to(headerDescs, {
            autoAlpha: 1,
            duration: 0.75,
            delay: 0.22,
            stagger: 0.08,
            ease: 'power2.out',
          })
        }

        cards.forEach((card, idx) => {
          if (idx < 2) {
            revealCard(card, 0.25 + idx * 0.1)
          } else {
            const st = ScrollTrigger.create({
              trigger: card,
              start: 'top 82%',
              once: true,
              onEnter: () => revealCard(card, 0),
            })
            lowerTriggers.push(st)
          }
        })
      }

      // Inner image parallax + outer title/button parallax on scroll (location stays static)
      cards.forEach((card) => {
        const innerImg = card.querySelector<HTMLElement>('.project-card-parallax-img')
        const titleScrub = card.querySelectorAll<HTMLElement>('.project-card-title-scrub')

        if (innerImg) {
          gsap.fromTo(
            innerImg,
            { yPercent: -14 },
            {
              yPercent: 14,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          )
        }

        if (titleScrub.length > 0) {
          gsap.fromTo(
            titleScrub,
            { y: 18 },
            {
              y: -18,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          )
        }
      })

      const resetOnScrollBack = () => {
        lowerTriggers.forEach((st) => st.kill())
        lowerTriggers.length = 0
        hideAllContent()
      }

      // Fade #rooms (the finale track & dimmed layer) + #projects together early & quickly (no seam, no delay)
      if (standalone) {
        gsap.set(section, { backgroundColor: '#e8dfd1' })
        triggerBeigeContentReveal()
      } else {
        const roomsEl = document.getElementById('rooms')
        const bgTargets = [section, roomsEl, dimLayer].filter(Boolean) as HTMLElement[]

        gsap.fromTo(
          bgTargets,
          { backgroundColor: '#050504' },
          {
            backgroundColor: '#e8dfd1',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'top 45%',
              scrub: true,
              onLeave: triggerBeigeContentReveal,
              onEnterBack: resetOnScrollBack,
              onLeaveBack: resetOnScrollBack,
            },
          }
        )
      }
    }, section)

    return () => ctx.revert()
  }, [standalone])

  // Group projects into rows of 2 columns
  const rows: Project[][] = []
  for (let i = 0; i < localProjects.length; i += 2) {
    rows.push(localProjects.slice(i, i + 2))
  }

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-label="Selected architectural projects"
      className={`relative z-30 text-[#181715] ${standalone ? 'bg-[#e8dfd1]' : 'bg-[#050504]'}`}
    >
      <div className="mx-auto max-w-7xl px-6 pb-28 pt-24 md:px-12 md:pb-36 md:pt-28">
        {/* Studio Practice Overview */}
        <div className="projects-header-desc mb-20 grid grid-cols-1 gap-8 border-b border-[#181715]/15 pb-14 opacity-0 md:mb-28 md:grid-cols-12 md:gap-12 md:pb-16">
          <div className="md:col-span-4">
            <p className="text-xs uppercase tracking-[0.28em] text-[#7a6b57]">
              The Practice
            </p>
            <h2 className="mt-3 text-3xl font-light tracking-tight md:text-5xl">
              IRA Space Architects
            </h2>
          </div>
          <div className="space-y-4 text-sm font-light leading-relaxed text-[#181715]/80 md:col-span-8 md:text-base">
            <p>
              IRA Space Architects is a multidisciplinary architecture and interior design studio
              offering end-to-end design services in the realm of bespoke architecture, luxury
              interiors, and spatial design.
            </p>
            <p>
              With a distinctive design sensibility, the studio endeavours to create refined
              residential and commercial spaces that embody individuality, functionality, and
              timeless elegance. Our practice is defined by a meticulous approach to design, an
              appreciation for materiality, and a commitment to architectural excellence. From
              conceptualisation to execution, we curate cohesive spatial experiences that reflect
              the aspirations and lifestyles of our clientele.
            </p>
          </div>
        </div>

        <div
          className="projects-header-rule mb-16 flex flex-col justify-between gap-4 border-b border-transparent pb-8 md:mb-24 md:flex-row md:items-end"
          style={{ perspective: '900px' }}
        >
          <h2 className="flex flex-wrap gap-x-4 text-4xl font-light tracking-tight md:text-6xl">
            {HEADING_WORDS.map((word) => (
              <span
                key={word}
                className="projects-heading-word inline-flex"
                style={{ perspective: '700px' }}
              >
                {word.split('').map((char, charIdx) => (
                  <span
                    key={`${word}-${charIdx}`}
                    className="projects-heading-letter inline-block origin-center opacity-0 will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </h2>
          <p className="projects-header-desc max-w-sm text-sm font-light leading-relaxed text-[#181715]/70 opacity-0">
            Click any project to expand its spatial narrative, photography, and architectural notes.
          </p>
        </div>

        {/* Multiple rows of 2 columns, top-aligned, one card taller than the other */}
        <div className="space-y-20 md:space-y-28">
          {rows.map((pair, rowIndex) => (
            <div
              key={`row-${rowIndex}`}
              className="grid grid-cols-1 items-start gap-10 md:grid-cols-2 md:gap-14"
            >
              {pair.map((project, colIndex) => {
                const isTaller = (rowIndex + colIndex) % 2 === 0
                return (
                  <article key={project.id} className="project-card group">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#181715]"
                    >
                      <motion.div
                        layoutId={`project-media-${project.id}`}
                        className={`relative w-full overflow-hidden ${
                          isTaller ? 'aspect-[4/5]' : 'aspect-[4/3]'
                        }`}
                      >
                        <div className="project-card-parallax-img h-full w-full scale-[1.3] will-change-transform">
                          <img
                            src={project.heroMedia.src}
                            alt={project.heroMedia.alt}
                            width={project.heroMedia.width}
                            height={project.heroMedia.height}
                            loading="lazy"
                            className="project-card-photo h-full w-full object-cover opacity-0 transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.06]"
                          />
                        </div>

                        {/* Strong default bottom-edge vignette; inner element handles hover fade cleanly without GSAP inline opacity conflict */}
                        <div
                          aria-hidden="true"
                          className="project-card-vignette pointer-events-none absolute inset-x-0 bottom-0 h-2/3 opacity-0"
                        >
                          <div className="h-full w-full bg-gradient-to-t from-black/60 via-black/22 to-transparent opacity-100 transition-opacity duration-500 ease-out group-hover:opacity-0" />
                        </div>
                      </motion.div>

                      <div className="project-card-meta mt-5 flex items-start justify-between gap-4 opacity-0">
                        <div className="project-card-title-scrub will-change-transform">
                          <h3 className="text-xl font-light tracking-tight md:text-2xl">
                            {project.title}
                          </h3>
                          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#7a6b57]">
                            {project.category} · {1 + project.gallery.length} Photos
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5 pt-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#6b1d2f] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 md:text-sm">
                          View
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </article>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {selectedProject && (
            <ExpandedProjectModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  )
}
