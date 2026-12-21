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

      {/* Ambient spotlight glow that illuminates left half first, then shifts right */}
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

      {/* Stage 1: Left Spotlight (Zoomed-in Architect) + Right Quick Name */}
      <div className="architect-stage-one absolute inset-0 grid grid-cols-1 items-center md:grid-cols-2">
        {/* Left half: zoomed-in portrait illuminated by left spotlight */}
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

        {/* Right half: architect name & role sliding up quickly */}
        <div className="architect-name-block flex flex-col justify-center px-8 opacity-0 md:px-16">
          <p className="text-xs uppercase tracking-[0.28em] text-[#cfa15a]">
            Principal Architect &amp; Founder
          </p>
          <h3 className="bronze-gold-text mt-3 text-4xl font-light tracking-tight sm:text-5xl md:text-6xl">
            Arjun Mehta
          </h3>
          <p className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--arch-ivory)]/55">
            M.Arch, Council of Architecture
          </p>
        </div>
      </div>

      {/* Stage 2: Right Spotlight (Seated Architect) + Left Quick Two Paragraphs */}
      <div className="architect-stage-two absolute inset-0 grid grid-cols-1 items-center md:grid-cols-2">
        {/* Left half: two concise paragraphs sliding up */}
        <div className="architect-bio-block order-2 flex flex-col justify-center space-y-6 px-8 opacity-0 md:order-1 md:px-16 lg:px-20">
          <p className="text-base font-light leading-relaxed text-[var(--arch-ivory)]/90 md:text-lg">
            For over a decade, Arjun has approached architecture as quiet choreography—shaping
            daylight, raw stone, and timber so every threshold feels inevitable rather than
            imposed.
          </p>
          <p className="text-sm font-light leading-relaxed text-[var(--arch-ivory)]/65 md:text-base">
            Leading a multidisciplinary studio of architects, interior craftspeople, and structural
            thinkers, his practice bridges regional materiality with disciplined modern geometry
            across residences and cultural spaces.
          </p>
        </div>

        {/* Right half: normal seated portrait illuminated by right spotlight */}
        <div className="spotlight-right-portrait order-1 relative flex h-full w-full items-center justify-center overflow-hidden opacity-0 md:order-2">
          <div
            className="relative h-[76vh] w-[86%] max-w-lg overflow-hidden md:h-[82vh]"
            style={{
              maskImage:
                'radial-gradient(ellipse 74% 78% at 50% 50%, black 44%, transparent 96%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 74% 78% at 50% 50%, black 44%, transparent 96%)',
            }}
          >
            <img
              src="/media/images/architect.jpg"
              alt="Principal Architect seated portrait"
              width={819}
              height={1024}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
