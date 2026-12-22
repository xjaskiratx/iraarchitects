import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, X } from 'lucide-react'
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
      aria-label={project.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#e8dfd1] text-[#181715]"
    >
      {/* Top close bar */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-5 md:px-12">
        <span className="rounded-full bg-black/50 px-3.5 py-1.5 text-xs uppercase tracking-[0.26em] text-[#f6f4ef] backdrop-blur-md">
          {project.category} — {project.year}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/65 text-[#f6f4ef] shadow-lg backdrop-blur-md transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Expanded hero photo with scroll-driven zoom-in */}
      <div className="relative -mt-20 h-[80vh] w-full overflow-hidden">
        <motion.div
          layoutId={`project-media-${project.id}`}
          style={{ scale: imageScale }}
          className="h-full w-full will-change-transform"
        >
          <img
            src={project.heroMedia.src}
            alt={project.heroMedia.alt}
            width={project.heroMedia.width}
            height={project.heroMedia.height}
            className="h-full w-full object-cover"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25"
        />
      </div>

      {/* Parallaxed project narrative (with generous scroll room) */}
      <motion.div
        style={{ y: textY }}
        className="mx-auto grid min-h-[65vh] max-w-6xl gap-10 px-6 py-20 will-change-transform md:grid-cols-12 md:px-12 md:py-28"
      >
        <div className="md:col-span-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[#7a6b57]">
            {project.location} — {project.year}
          </p>
          <h3 className="mt-3 text-4xl font-light tracking-tight md:text-6xl">
            {project.title}
          </h3>
        </div>

        <div className="space-y-6 md:col-span-6 md:border-l md:border-[#181715]/15 md:pl-10">
          <p className="text-lg font-light leading-relaxed text-[#181715]/90">
            {project.summary}
          </p>
          <p className="text-sm font-light leading-relaxed text-[#181715]/70">
            Every material junction was detailed to age gracefully—balancing natural daylight,
            cross-ventilation, and quiet spatial proportions tailored to its site.
          </p>
          <p className="text-sm font-light leading-relaxed text-[#181715]/70">
            From structural framing to bespoke millwork, the spatial sequence choreographs stillness,
            shadow, and tactile warmth across every threshold.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 border-b border-[#181715]/40 pb-1 text-xs uppercase tracking-[0.22em] text-[#181715] transition-opacity hover:opacity-70"
          >
            Back to all projects
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function ProjectsShowcase() {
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
      const headerDesc = section.querySelector<HTMLElement>('.projects-header-desc')
      const headerRule = section.querySelector<HTMLElement>('.projects-header-rule')
      const cards = gsap.utils.toArray<HTMLElement>('.project-card', section)
      const dimLayer = document.querySelector<HTMLElement>('.room-dim-layer')

      const hideAllContent = () => {
        gsap.killTweensOf('.projects-heading-letter')
        gsap.set('.projects-heading-letter', { rotateY: 45, autoAlpha: 0 })
        if (headerDesc) {
          gsap.killTweensOf(headerDesc)
          gsap.set(headerDesc, { autoAlpha: 0 })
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
        if (headerDesc) {
          gsap.to(headerDesc, {
            autoAlpha: 1,
            duration: 0.75,
            delay: 0.22,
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
            { y: 44 },
            {
              y: -44,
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

      // Fade both the dimmed Room 5 backdrop and #projects simultaneously so there is zero boundary line
      const bgTargets = dimLayer ? [section, dimLayer] : section
      gsap.fromTo(
        bgTargets,
        { backgroundColor: '#050504' },
        {
          backgroundColor: '#e8dfd1',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 45%',
            end: 'top 10%',
            scrub: true,
            onLeave: triggerBeigeContentReveal,
            onEnterBack: resetOnScrollBack,
            onLeaveBack: resetOnScrollBack,
          },
        }
      )
    }, section)

    return () => ctx.revert()
  }, [])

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
      className="relative z-30 bg-[#050504] text-[#181715]"
    >
      <div className="mx-auto max-w-7xl px-6 pb-28 pt-24 md:px-12 md:pb-36 md:pt-28">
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
                      className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#181715]"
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

                        {/* Strong default bottom-edge vignette; fades away on hover */}
                        <div
                          aria-hidden="true"
                          className="project-card-vignette pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-0"
                        />
                      </motion.div>

                      <div className="project-card-meta mt-5 flex items-start justify-between gap-4 opacity-0">
                        <div>
                          <h3 className="project-card-title-scrub text-xl font-light tracking-tight will-change-transform md:text-2xl">
                            {project.title}
                          </h3>
                          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#7a6b57]">
                            {project.location} · {project.year}
                          </p>
                        </div>
                        <span className="project-card-title-scrub inline-flex items-center gap-1 pt-1 text-[11px] uppercase tracking-[0.2em] text-[#181715]/70 transition-transform duration-300 will-change-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          View
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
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

      <AnimatePresence>
        {selectedProject && (
          <ExpandedProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
