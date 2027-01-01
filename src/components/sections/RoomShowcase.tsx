import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { roomShowcaseItems } from '@/data/studioData'
import { MediaFrame } from '@/components/media/MediaFrame'
import { TeamSpotlightStage } from '@/components/sections/TeamSpotlightStage'

gsap.registerPlugin(ScrollTrigger)

export function RoomShowcase({ showTeamSpotlight = true }: { showTeamSpotlight?: boolean }) {
  const containerRef = useRef<HTMLElement | null>(null)
  // First two rooms are replaced by BlueprintRoomVideo and SecondRoomVideo
  const remainingRooms = roomShowcaseItems.slice(2)
  const leadingRooms = showTeamSpotlight ? remainingRooms.slice(0, -1) : remainingRooms
  const lastRoom = showTeamSpotlight ? remainingRooms[remainingRooms.length - 1] : null

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.room-panel', container)

      panels.forEach((panel, index) => {
        const mediaWrap = panel.querySelector<HTMLElement>('.room-media-zoom')
        const caption = panel.querySelector<HTMLElement>('.room-caption')
        const underDim = panel.querySelector<HTMLElement>('.room-under-dim')
        const isLastRoom = index === panels.length - 1
        const slotIndex = index

        // Use container-based scroll offsets so CSS sticky stacking never breaks ScrollTrigger math
        if (mediaWrap) {
          gsap.fromTo(
            mediaWrap,
            { scale: 1.18 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: container,
                start: () => `top+=${(slotIndex - 1) * window.innerHeight} top`,
                end: () => `top+=${slotIndex * window.innerHeight} top`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          )
        }

        // Increasing edge vignette + smooth zoom-out (never below 1.0 so edges stay full-bleed) on the room underneath
        if (!isLastRoom) {
          const underZoom = panel.querySelector<HTMLElement>('.room-under-zoom')
          if (underZoom) {
            gsap.fromTo(
              underZoom,
              { scale: 1.12 },
              {
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: container,
                  start: () => `top+=${slotIndex * window.innerHeight} top`,
                  end: () => `top+=${(slotIndex + 1) * window.innerHeight} top`,
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }
            )
          }
          const underVignette = panel.querySelector<HTMLElement>('.room-under-vignette')
          if (underVignette) {
            gsap.fromTo(
              underVignette,
              { opacity: 0 },
              {
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: container,
                  start: () => `top+=${slotIndex * window.innerHeight} top`,
                  end: () => `top+=${(slotIndex + 1) * window.innerHeight} top`,
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }
            )
          }
          if (underDim) {
            gsap.fromTo(
              underDim,
              { opacity: 0 },
              {
                opacity: 0.45,
                ease: 'none',
                scrollTrigger: {
                  trigger: container,
                  start: () => `top+=${slotIndex * window.innerHeight} top`,
                  end: () => `top+=${(slotIndex + 1) * window.innerHeight} top`,
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }
            )
          }
          if (caption) {
            gsap.to(caption, {
              opacity: 0.25,
              ease: 'none',
              scrollTrigger: {
                trigger: container,
                start: () => `top+=${slotIndex * window.innerHeight} top`,
                end: () => `top+=${(slotIndex + 0.7) * window.innerHeight} top`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
          }
        }
      })

      // Final room dimming -> bronze-gold word-by-word rotate -> architect spotlight sequence
      const finaleTrack = showTeamSpotlight
        ? container.querySelector<HTMLElement>('.finale-scroll-track')
        : null
      if (finaleTrack) {
        const dimLayer = finaleTrack.querySelector<HTMLElement>('.room-dim-layer')
        const lastCaption = finaleTrack.querySelector<HTMLElement>('.room-caption')
        const lastTopBar = finaleTrack.querySelector<HTMLElement>('.room-topbar')
        const lines = gsap.utils.toArray<HTMLElement>('.team-line', finaleTrack)
        const p1First = finaleTrack.querySelector<HTMLElement>('.p1-first-name')
        const p1Mid = finaleTrack.querySelector<HTMLElement>('.p1-mid-photo')
        const p1Last = finaleTrack.querySelector<HTMLElement>('.p1-last-name')
        const p1FullStage = finaleTrack.querySelector<HTMLElement>('.p1-full-stage')
        const p1FullPhoto = finaleTrack.querySelector<HTMLElement>('.p1-full-photo')
        const p1FullText = finaleTrack.querySelector<HTMLElement>('.p1-full-text')
        const p1BioLines = gsap.utils.toArray<HTMLElement>('.p1-bio-line', finaleTrack)

        const p2First = finaleTrack.querySelector<HTMLElement>('.p2-first-name')
        const p2Mid = finaleTrack.querySelector<HTMLElement>('.p2-mid-photo')
        const p2Last = finaleTrack.querySelector<HTMLElement>('.p2-last-name')
        const p2FullStage = finaleTrack.querySelector<HTMLElement>('.p2-full-stage')
        const p2FullPhoto = finaleTrack.querySelector<HTMLElement>('.p2-full-photo')
        const p2FullText = finaleTrack.querySelector<HTMLElement>('.p2-full-text')
        const p2BioLines = gsap.utils.toArray<HTMLElement>('.p2-bio-line', finaleTrack)

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: finaleTrack,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        })

        // 1. Dim Room 5 itself completely to solid black (#050504) and fade its room labels
        if (dimLayer) {
          tl.to(dimLayer, { opacity: 1, duration: 0.08, ease: 'power1.inOut' }, 0)
        }
        if (lastCaption) {
          tl.to(lastCaption, { opacity: 0, y: -24, duration: 0.07, ease: 'power1.out' }, 0)
        }
        if (lastTopBar) {
          tl.to(lastTopBar, { opacity: 0, duration: 0.07, ease: 'power1.out' }, 0)
        }

        // 2 & 3. Line by line from 45deg: reveal -> hide -> next line reveals -> hide -> next line reveals
        lines.forEach((line, idx) => {
          const letters = line.querySelectorAll<HTMLElement>('.team-letter')
          const startAt = 0.08 + idx * 0.08
          tl.fromTo(
            letters,
            { rotateY: 45, opacity: 0 },
            { rotateY: 0, opacity: 1, duration: 0.03, ease: 'power2.out' },
            startAt
          ).to(
            letters,
            { rotateY: -45, opacity: 0, duration: 0.03, ease: 'power2.in' },
            startAt + 0.042
          )
        })

        // 4. Person 1 — 3-part spotlight sweeping left-to-right: First Name -> Photo -> Last Name
        if (p1First) {
          tl.fromTo(
            p1First,
            { opacity: 0, maskPosition: '100% 0%' },
            { opacity: 1, maskPosition: '50% 0%', duration: 0.025, ease: 'power1.out' },
            0.34
          ).to(p1First, { opacity: 0, maskPosition: '0% 0%', duration: 0.025, ease: 'power1.in' }, 0.37)
        }
        if (p1Mid) {
          tl.fromTo(
            p1Mid,
            { opacity: 0, maskPosition: '100% 0%' },
            { opacity: 1, maskPosition: '50% 0%', duration: 0.025, ease: 'power1.out' },
            0.395
          ).to(p1Mid, { opacity: 0, maskPosition: '0% 0%', duration: 0.025, ease: 'power1.in' }, 0.425)
        }
        if (p1Last) {
          tl.fromTo(
            p1Last,
            { opacity: 0, maskPosition: '100% 0%' },
            { opacity: 1, maskPosition: '50% 0%', duration: 0.025, ease: 'power1.out' },
            0.45
          ).to(p1Last, { opacity: 0, maskPosition: '0% 0%', duration: 0.025, ease: 'power1.in' }, 0.48)
        }

        // 5. Person 1 — Full-screen slide-up: slower photo from further below, double-speed text scrolling past, fade to black as paragraph leaves
        if (p1FullStage) {
          tl.fromTo(p1FullStage, { opacity: 0 }, { opacity: 1, duration: 0.065, ease: 'power2.out' }, 0.505)
            .to(p1FullStage, { opacity: 0, duration: 0.055, ease: 'power2.in' }, 0.615)
        }
        if (p1FullPhoto) {
          tl.fromTo(
            p1FullPhoto,
            { yPercent: 72 },
            { yPercent: 18, duration: 0.032, ease: 'power3.out' },
            0.505
          ).to(p1FullPhoto, { yPercent: -10, duration: 0.133, ease: 'none' }, 0.537)
        }
        if (p1FullText) {
          tl.fromTo(
            p1FullText,
            { yPercent: 52 },
            { yPercent: -22, duration: 0.165, ease: 'none' },
            0.505
          )
        }
        if (p1BioLines.length > 0) {
          gsap.set(p1BioLines, { color: 'rgb(112, 109, 104)' })
          tl.to(
            p1BioLines,
            {
              color: 'rgb(255, 255, 255)',
              duration: 0.016,
              stagger: 0.013,
              ease: 'none',
            },
            0.515
          )
        }

        // 6. Person 2 — 3-part spotlight sweeping left-to-right: First Name -> Photo -> Last Name
        if (p2First) {
          tl.fromTo(
            p2First,
            { opacity: 0, maskPosition: '100% 0%' },
            { opacity: 1, maskPosition: '50% 0%', duration: 0.025, ease: 'power1.out' },
            0.685
          ).to(p2First, { opacity: 0, maskPosition: '0% 0%', duration: 0.025, ease: 'power1.in' }, 0.715)
        }
        if (p2Mid) {
          tl.fromTo(
            p2Mid,
            { opacity: 0, maskPosition: '100% 0%' },
            { opacity: 1, maskPosition: '50% 0%', duration: 0.025, ease: 'power1.out' },
            0.74
          ).to(p2Mid, { opacity: 0, maskPosition: '0% 0%', duration: 0.025, ease: 'power1.in' }, 0.77)
        }
        if (p2Last) {
          tl.fromTo(
            p2Last,
            { opacity: 0, maskPosition: '100% 0%' },
            { opacity: 1, maskPosition: '50% 0%', duration: 0.025, ease: 'power1.out' },
            0.795
          ).to(p2Last, { opacity: 0, maskPosition: '0% 0%', duration: 0.025, ease: 'power1.in' }, 0.825)
        }

        // 7. Person 2 — Full-screen slide-up: identical slower photo from below, double-speed text scrolling past, fade to black as paragraph leaves
        if (p2FullStage) {
          tl.fromTo(p2FullStage, { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'power2.out' }, 0.85)
            .to(p2FullStage, { opacity: 0, duration: 0.05, ease: 'power2.in' }, 0.95)
        }
        if (p2FullPhoto) {
          tl.fromTo(
            p2FullPhoto,
            { yPercent: 72 },
            { yPercent: 18, duration: 0.03, ease: 'power3.out' },
            0.85
          ).to(p2FullPhoto, { yPercent: -10, duration: 0.12, ease: 'none' }, 0.88)
        }
        if (p2FullText) {
          tl.fromTo(
            p2FullText,
            { yPercent: 52 },
            { yPercent: -22, duration: 0.15, ease: 'none' },
            0.85
          )
        }
        if (p2BioLines.length > 0) {
          gsap.set(p2BioLines, { color: 'rgb(112, 109, 104)' })
          tl.to(
            p2BioLines,
            {
              color: 'rgb(255, 255, 255)',
              duration: 0.018,
              stagger: 0.018,
              ease: 'none',
            },
            0.86
          )
        }

        // Tiny snap when Keshav or Sakshi full-screen photo rests in place + diagonal light shine through name
        const triggerNameShine = (selector: string) => {
          const el = finaleTrack.querySelector<HTMLElement>(selector)
          if (!el) return
          el.classList.remove('name-shine-sweep', 'name-shine-active')
          // Force reflow so the animation replays cleanly
          void el.offsetWidth
          el.classList.add('name-shine-sweep', 'name-shine-active')
        }

        let p1Shined = false
        let p2Shined = false

        ScrollTrigger.create({
          trigger: finaleTrack,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            if (self.progress >= 0.6 && self.progress <= 0.64 && !p1Shined) {
              p1Shined = true
              triggerNameShine('.p1-name-heading')
            } else if (self.progress < 0.54 || self.progress > 0.7) {
              p1Shined = false
            }

            if (self.progress >= 0.93 && self.progress <= 0.97 && !p2Shined) {
              p2Shined = true
              triggerNameShine('.p2-name-heading')
            } else if (self.progress < 0.87) {
              p2Shined = false
            }
          },
          snap: {
            snapTo: (value: number) => {
              if (Math.abs(value - 0.622) < 0.065) return 0.622
              if (Math.abs(value - 0.957) < 0.065) return 0.957
              return value
            },
            duration: 0.28,
            delay: 0,
            inertia: false,
            ease: 'power3.out',
          },
        })
      }
    }, container)

    return () => {
      ctx.revert()
    }
  }, [showTeamSpotlight])

  return (
    <section
      id="rooms"
      ref={containerRef}
      aria-label="Interior rooms and studio architect showcase"
      className="relative bg-[var(--arch-charcoal)] text-[var(--arch-ivory)]"
    >
      {/* Rooms — each incoming room stacks smoothly over the previous one */}
      {leadingRooms.map((room, index) => (
        <article
          key={room.id}
          style={{ zIndex: index + 1 }}
          className="room-panel sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[var(--arch-charcoal)] shadow-[0_-24px_60px_rgba(0,0,0,0.55)]"
        >
          <div className="room-under-zoom absolute inset-0 will-change-transform">
            <div className="room-media-zoom absolute inset-0 will-change-transform">
              <MediaFrame
                asset={room.media}
                priority={index <= 1}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/40"
          />
          <div
            aria-hidden="true"
            className="room-under-vignette pointer-events-none absolute inset-0 opacity-0 will-change-[opacity]"
            style={{
              background:
                'radial-gradient(ellipse 72% 72% at 50% 50%, rgba(0,0,0,0.08) 28%, rgba(0,0,0,0.68) 72%, rgba(0,0,0,0.96) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="room-under-dim pointer-events-none absolute inset-0 bg-black opacity-0"
          />

          <div className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12 md:py-8">
            <span className="text-xs uppercase tracking-[0.28em] text-[var(--arch-ivory)]/85">
              IRA Space Architects — Inside the Spaces
            </span>
            <span className="text-xs uppercase tracking-[0.24em] text-[var(--arch-ivory)]/75">
              {room.number} / 0{roomShowcaseItems.length}
            </span>
          </div>

          <div className="room-caption relative z-10 grid gap-6 px-6 pb-12 md:grid-cols-12 md:items-end md:px-12 md:pb-14">
            <div className="md:col-span-7">
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--arch-ivory)]/75">
                {room.projectName} — {room.location}
              </p>
              <h2 className="mt-3 text-4xl font-light tracking-tight text-[var(--arch-ivory)] md:text-6xl">
                {room.roomName}
              </h2>
            </div>
            <div className="md:col-span-5 md:text-right">
              <p className="max-w-md text-sm leading-relaxed text-[var(--arch-ivory)]/85 md:ml-auto">
                {room.description}
              </p>
              <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-[var(--arch-ivory)]/65">
                Scroll for next room
              </p>
            </div>
          </div>
        </article>
      ))}

      {/* Room 5 + Sticky Finale Track: stacks over the previous room and dims into bronze text and architect spotlight */}
      {showTeamSpotlight && lastRoom && (
        <div
          style={{ zIndex: leadingRooms.length + 1 }}
          className="finale-scroll-track relative h-[620vh] w-full shadow-[0_-24px_60px_rgba(0,0,0,0.55)]"
        >
          <article className="room-panel sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[var(--arch-charcoal)]">
            <div className="room-media-zoom absolute inset-0 will-change-transform">
              <MediaFrame asset={lastRoom.media} className="h-full w-full object-cover" />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/40"
            />

            <div className="room-topbar relative z-10 flex items-center justify-between px-6 py-6 md:px-12 md:py-8">
              <span className="text-xs uppercase tracking-[0.28em] text-[var(--arch-ivory)]/85">
                IRA Space Architects — Inside the Spaces
              </span>
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--arch-ivory)]/75">
                {lastRoom.number} / 0{roomShowcaseItems.length}
              </span>
            </div>

            <div className="room-caption relative z-10 grid gap-6 px-6 pb-12 md:grid-cols-12 md:items-end md:px-12 md:pb-14">
              <div className="md:col-span-7">
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--arch-ivory)]/75">
                  {lastRoom.projectName} — {lastRoom.location}
                </p>
                <h2 className="mt-3 text-4xl font-light tracking-tight text-[var(--arch-ivory)] md:text-6xl">
                  {lastRoom.roomName}
                </h2>
              </div>
              <div className="md:col-span-5 md:text-right">
                <p className="max-w-md text-sm leading-relaxed text-[var(--arch-ivory)]/85 md:ml-auto">
                  {lastRoom.description}
                </p>
              </div>
            </div>

            <TeamSpotlightStage />
          </article>
        </div>
      )}
    </section>
  )
}
