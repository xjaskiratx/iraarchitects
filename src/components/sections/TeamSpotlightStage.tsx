/**
 * Overlay stage rendered directly inside the final room's sticky viewport.
 * Driven by GSAP ScrollTrigger in RoomShowcase.
 */
const WORD_LINES: string[][] = [['meet'], ['the', 'people'], ['behind']]

export function TeamSpotlightStage() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Dims the final room itself into obsidian black */}
      <div
        aria-hidden="true"
        className="room-dim-layer absolute inset-0 bg-[#050504] opacity-0"
      />

      {/* Ambient spotlight glow */}
      <div
        aria-hidden="true"
        className="spotlight-glow absolute inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(ellipse 38% 58% at 25% 50%, rgba(236, 214, 174, 0.22) 0%, rgba(196, 152, 86, 0.08) 45%, transparent 75%)',
        }}
      />

      {/* Bronze-gold word-by-word 3D rotate reveal & close */}
      <div
        className="absolute inset-0 flex items-center justify-center px-6 md:px-12"
        style={{ perspective: '900px' }}
      >
        <h2 className="flex flex-col items-center gap-1 text-center text-5xl font-light uppercase leading-[0.98] tracking-tight sm:text-7xl md:text-8xl lg:text-9xl">
          {WORD_LINES.map((words, lineIdx) => (
            <span key={lineIdx} className="flex flex-wrap justify-center gap-x-5 md:gap-x-8">
              {words.map((word) => (
                <span
                  key={word}
                  className="team-word bronze-gold-text inline-block origin-bottom opacity-0 will-change-transform"
                >
                  {word}
                </span>
              ))}
            </span>
          ))}
        </h2>
      </div>

      {/* Person 1 — Stage 1: Left Spotlight (Zoomed-in Portrait) + Right Quick Name */}
      <div className="architect-stage-one absolute inset-0 grid grid-cols-1 items-center md:grid-cols-2">
        <div className="spotlight-left-portrait relative flex h-full w-full items-center justify-center overflow-hidden opacity-0">
          <div
            className="relative h-[78vh] w-[82%] max-w-md overflow-hidden md:h-[82vh]"
            style={{
              maskImage:
                'radial-gradient(ellipse 72% 76% at 50% 50%, black 42%, transparent 96%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 72% 76% at 50% 50%, black 42%, transparent 96%)',
            }}
          >
            <img
              src="/media/images/architect-closeup.jpg"
              alt="Principal Architect close-up portrait"
              width={576}
              height={1024}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>

        <div className="architect-name-block flex flex-col justify-center px-8 opacity-0 md:px-16">
          <p className="text-xs uppercase tracking-[0.28em] text-[#cfa15a]">
            Principal Architect &amp; Co-Founder
          </p>
          <h3 className="bronze-gold-text mt-3 text-4xl font-light tracking-tight sm:text-5xl md:text-6xl">
            Arjun Mehta
          </h3>
          <p className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--arch-ivory)]/55">
            M.Arch, Council of Architecture
          </p>
        </div>
      </div>

      {/* Person 1 — Stage 2: Full-bleed Studio Portrait (Left) + Two Paragraphs (Right) */}
      <div className="architect-stage-two absolute inset-0">
        <div className="p1-bg-portrait absolute inset-0 opacity-0">
          <img
            src="/media/images/architect.jpg"
            alt="Principal Architect seated in studio"
            width={1024}
            height={576}
            className="h-full w-full object-cover object-left"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-black/75 via-black/30 to-transparent"
          />
        </div>

        <div className="relative z-10 grid h-full grid-cols-1 items-center md:grid-cols-2">
          <div className="hidden md:block" />
          <div className="architect-bio-block flex flex-col justify-center space-y-6 px-8 opacity-0 md:px-16 lg:px-20">
            <p className="text-base font-light leading-relaxed text-[var(--arch-ivory)]/90 md:text-lg">
              For over a decade, Arjun has approached architecture as quiet choreography—shaping
              daylight, raw stone, and timber so every threshold feels inevitable rather than
              imposed.
            </p>
            <p className="text-sm font-light leading-relaxed text-[var(--arch-ivory)]/70 md:text-base">
              Leading a multidisciplinary studio of architects, interior craftspeople, and
              structural thinkers, his practice bridges regional materiality with disciplined modern
              geometry across residences and cultural spaces.
            </p>
          </div>
        </div>
      </div>

      {/* Person 2 — Stage 3: Right Spotlight (Zoomed-in Portrait) + Left Quick Name */}
      <div className="architect2-stage-one absolute inset-0 grid grid-cols-1 items-center md:grid-cols-2">
        <div className="architect2-name-block order-2 flex flex-col justify-center px-8 opacity-0 md:order-1 md:px-16">
          <p className="text-xs uppercase tracking-[0.28em] text-[#cfa15a]">
            Design Director &amp; Co-Founder
          </p>
          <h3 className="bronze-gold-text mt-3 text-4xl font-light tracking-tight sm:text-5xl md:text-6xl">
            Ira Kapoor
          </h3>
          <p className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--arch-ivory)]/55">
            Interior Architecture &amp; Spatial Curation
          </p>
        </div>

        <div className="spotlight-p2-portrait order-1 relative flex h-full w-full items-center justify-center overflow-hidden opacity-0 md:order-2">
          <div
            className="relative h-[78vh] w-[82%] max-w-md overflow-hidden md:h-[82vh]"
            style={{
              maskImage:
                'radial-gradient(ellipse 72% 76% at 50% 50%, black 42%, transparent 96%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 72% 76% at 50% 50%, black 42%, transparent 96%)',
            }}
          >
            <img
              src="/media/images/architect2-closeup.jpg"
              alt="Design Director close-up portrait"
              width={768}
              height={1024}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </div>

      {/* Person 2 — Stage 4: Full-bleed Studio Portrait (Right) + Two Paragraphs (Left) */}
      <div className="architect2-stage-two absolute inset-0">
        <div className="p2-bg-portrait absolute inset-0 opacity-0">
          <img
            src="/media/images/architect2-bg.jpg"
            alt="Design Director seated in studio"
            width={1024}
            height={576}
            className="h-full w-full object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent"
          />
        </div>

        <div className="relative z-10 grid h-full grid-cols-1 items-center md:grid-cols-2">
          <div className="architect2-bio-block flex flex-col justify-center space-y-6 px-8 opacity-0 md:px-16 lg:px-20">
            <p className="text-base font-light leading-relaxed text-[var(--arch-ivory)]/90 md:text-lg">
              Ira directs the studio’s interior architecture and material curation, translating
              structural clarity into tactile, deeply livable environments.
            </p>
            <p className="text-sm font-light leading-relaxed text-[var(--arch-ivory)]/70 md:text-base">
              With a focus on bespoke joinery, natural patinas, and quiet spatial proportion, her
              work ensures every room carries warmth, stillness, and enduring character.
            </p>
          </div>
          <div className="hidden md:block" />
        </div>
      </div>
    </div>
  )
}
