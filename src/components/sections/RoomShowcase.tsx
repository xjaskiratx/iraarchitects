import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { roomShowcaseItems } from '@/data/studioData'
import { MediaFrame } from '@/components/media/MediaFrame'
import { TeamSpotlightStage } from '@/components/sections/TeamSpotlightStage'

gsap.registerPlugin(ScrollTrigger)

export function RoomShowcase() {
  const containerRef = useRef<HTMLElement | null>(null)
  const leadingRooms = roomShowcaseItems.slice(0, -1)
  const lastRoom = roomShowcaseItems[roomShowcaseItems.length - 1]

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.room-panel')

      panels.forEach((panel, index) => {
        const mediaWrap = panel.querySelector<HTMLElement>('.room-media-zoom')
        const caption = panel.querySelector<HTMLElement>('.room-caption')

        // Incoming zoom-out (1.24 -> 1.0) + scrollgate lock at 75% from bottom (top 25%)
        if (index > 0 && mediaWrap) {
          gsap.fromTo(
            mediaWrap,
            { scale: 1.24 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                start: 'top bottom',
                end: 'top top',
                scrub: true,
              },
            }
          )

          ScrollTrigger.create({
            trigger: panel,
            start: 'top 25%',
            end: 'top top',
            snap: {
              snapTo: 1,
              duration: { min: 0.18, max: 0.4 },
              delay: 0.04,
              ease: 'power2.out',
            },
          })
        }

        // Option 2: Weighted parallax lag on outgoing rooms while the next room enters
        if (index < panels.length - 1) {
          if (mediaWrap) {
            gsap.to(mediaWrap, {
              yPercent: 14,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            })
          }
          if (caption) {
            gsap.to(caption, {
              y: -44,
              opacity: 0.35,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            })
          }
        }
      })

      // Final room dimming -> bronze-gold word-by-word rotate -> architect spotlight sequence
      const finaleTrack = container.querySelector<HTMLElement>('.finale-scroll-track')
      if (finaleTrack) {
        const dimLayer = finaleTrack.querySelector<HTMLElement>('.room-dim-layer')
        const lastCaption = finaleTrack.querySelector<HTMLElement>('.room-caption')
        const lastTopBar = finaleTrack.querySelector<HTMLElement>('.room-topbar')
        const words = gsap.utils.toArray<HTMLElement>('.team-word', finaleTrack)
        const spotlightGlow = finaleTrack.querySelector<HTMLElement>('.spotlight-glow')
        const p1Portrait = finaleTrack.querySelector<HTMLElement>('.spotlight-p1-portrait')
        const nameBlock = finaleTrack.querySelector<HTMLElement>('.architect-name-block')
        const p1BgPortrait = finaleTrack.querySelector<HTMLElement>('.p1-bg-portrait')
        const bioBlock = finaleTrack.querySelector<HTMLElement>('.architect-bio-block')
        const p2Portrait = finaleTrack.querySelector<HTMLElement>('.spotlight-p2-portrait')
        const p2NameBlock = finaleTrack.querySelector<HTMLElement>('.architect2-name-block')
        const p2BgPortrait = finaleTrack.querySelector<HTMLElement>('.p2-bg-portrait')
        const p2BioBlock = finaleTrack.querySelector<HTMLElement>('.architect2-bio-block')

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: finaleTrack,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        })

        // 1. Dim Room 5 itself to black and fade its room labels
        if (dimLayer) {
          tl.to(dimLayer, { opacity: 0.98, duration: 0.1, ease: 'power1.inOut' }, 0)
        }
        if (lastCaption) {
          tl.to(lastCaption, { opacity: 0, y: -24, duration: 0.08, ease: 'power1.out' }, 0)
        }
        if (lastTopBar) {
          tl.to(lastTopBar, { opacity: 0, duration: 0.08, ease: 'power1.out' }, 0)
        }

        // 2. Rotate in 'meet the people behind' — all letters of one word at once, word by word
        words.forEach((word, idx) => {
          const letters = word.querySelectorAll<HTMLElement>('.team-letter')
          tl.fromTo(
            letters,
            { rotateY: 90, rotateX: 35, y: 18, opacity: 0 },
            { rotateY: 0, rotateX: 0, y: 0, opacity: 1, duration: 0.05, ease: 'power2.out' },
            0.1 + idx * 0.04
          )
        })

        // 3. Close the words the exact same way they appeared (all letters of a word at once, word by word)
        words.forEach((word, idx) => {
          const letters = word.querySelectorAll<HTMLElement>('.team-letter')
          tl.to(
            letters,
            { rotateY: -90, rotateX: -35, y: -18, opacity: 0, duration: 0.045, ease: 'power2.in' },
            0.28 + idx * 0.032
          )
        })

        // 4. Person 1 Portrait: Soft spotlight on right + quick name on left (no sharp edges)
        if (spotlightGlow) {
          tl.fromTo(
            spotlightGlow,
            { opacity: 0, xPercent: 24 },
            { opacity: 1, xPercent: 24, duration: 0.06, ease: 'power2.out' },
            0.4
          )
        }
        if (p1Portrait) {
          tl.fromTo(
            p1Portrait,
            { opacity: 0, scale: 0.96 },
            { opacity: 1, scale: 1, duration: 0.07, ease: 'power2.out' },
            0.4
          )
        }
        if (nameBlock) {
          tl.fromTo(
            nameBlock,
            { opacity: 0, y: 42 },
            { opacity: 1, y: 0, duration: 0.05, ease: 'power3.out' },
            0.41
          )
        }

        // 5. Person 1 About: Full-bleed studio portrait (left) + two quick paragraphs (right)
        if (p1Portrait) {
          tl.to(p1Portrait, { opacity: 0, scale: 0.98, duration: 0.05, ease: 'power2.in' }, 0.53)
        }
        if (nameBlock) {
          tl.to(nameBlock, { opacity: 0, y: -28, duration: 0.04, ease: 'power2.in' }, 0.53)
        }
        if (spotlightGlow) {
          tl.to(spotlightGlow, { opacity: 0, duration: 0.05, ease: 'power1.out' }, 0.54)
        }
        if (p1BgPortrait) {
          tl.fromTo(p1BgPortrait, { opacity: 0 }, { opacity: 1, duration: 0.07, ease: 'power2.out' }, 0.55)
        }
        if (bioBlock) {
          tl.fromTo(
            bioBlock,
            { opacity: 0, y: 48 },
            { opacity: 1, y: 0, duration: 0.06, ease: 'power3.out' },
            0.57
          )
        }

        // 6. Person 2 Portrait: Soft spotlight on left + quick name on right (vice versa)
        if (p1BgPortrait) {
          tl.to(p1BgPortrait, { opacity: 0, duration: 0.05, ease: 'power2.in' }, 0.69)
        }
        if (bioBlock) {
          tl.to(bioBlock, { opacity: 0, y: -28, duration: 0.04, ease: 'power2.in' }, 0.69)
        }
        if (spotlightGlow) {
          tl.fromTo(
            spotlightGlow,
            { opacity: 0, xPercent: -24 },
            { opacity: 1, xPercent: -24, duration: 0.06, ease: 'power2.out' },
            0.72
          )
        }
        if (p2Portrait) {
          tl.fromTo(
            p2Portrait,
            { opacity: 0, scale: 0.96 },
            { opacity: 1, scale: 1, duration: 0.07, ease: 'power2.out' },
            0.72
          )
        }
        if (p2NameBlock) {
          tl.fromTo(
            p2NameBlock,
            { opacity: 0, y: 42 },
            { opacity: 1, y: 0, duration: 0.05, ease: 'power3.out' },
            0.73
          )
        }

        // 7. Person 2 About: Full-bleed studio portrait (right) + two quick paragraphs (left)
        if (p2Portrait) {
          tl.to(p2Portrait, { opacity: 0, scale: 0.98, duration: 0.05, ease: 'power2.in' }, 0.85)
        }
        if (p2NameBlock) {
          tl.to(p2NameBlock, { opacity: 0, y: -28, duration: 0.04, ease: 'power2.in' }, 0.85)
        }
        if (spotlightGlow) {
          tl.to(spotlightGlow, { opacity: 0, duration: 0.05, ease: 'power1.out' }, 0.86)
        }
        if (p2BgPortrait) {
          tl.fromTo(p2BgPortrait, { opacity: 0 }, { opacity: 1, duration: 0.07, ease: 'power2.out' }, 0.87)
        }
        if (p2BioBlock) {
          tl.fromTo(
            p2BioBlock,
            { opacity: 0, y: 48 },
            { opacity: 1, y: 0, duration: 0.06, ease: 'power3.out' },
            0.89
          )
        }
      }
    }, container)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="rooms"
      ref={containerRef}
      aria-label="Interior rooms and studio architect showcase"
      className="relative bg-[var(--arch-charcoal)] text-[var(--arch-ivory)]"
    >
      {/* Rooms 1 to 4 */}
      {leadingRooms.map((room, index) => (
        <article
          key={room.id}
          className="room-panel relative flex h-screen w-full flex-col justify-between overflow-hidden bg-[var(--arch-charcoal)]"
        >
          <div className="room-media-zoom absolute inset-0 will-change-transform">
            <MediaFrame
              asset={room.media}
              priority={index <= 1}
              className="h-full w-full object-cover"
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/40"
          />

          <div className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12 md:py-8">
            <span className="text-xs uppercase tracking-[0.28em] text-[var(--arch-ivory)]/85">
              Arch01 — Inside the Spaces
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

      {/* Room 5 + Sticky Finale Track: dims itself into bronze text and architect spotlight */}
      <div className="finale-scroll-track relative h-[620vh] w-full">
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
              Arch01 — Inside the Spaces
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
    </section>
  )
}
