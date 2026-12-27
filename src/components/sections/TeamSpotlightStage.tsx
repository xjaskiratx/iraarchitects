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

      {/* Bronze line-by-line 3D rotate reveal & close (45deg, left-aligned) */}
      <div
        className="absolute inset-0 flex items-center justify-start px-8 md:px-16 lg:px-24"
        style={{ perspective: '900px' }}
      >
        <h2 className="font-sans flex flex-col items-start gap-1 text-left text-5xl font-light uppercase leading-[0.98] tracking-tight sm:text-7xl md:text-8xl lg:text-9xl">
          {WORD_LINES.map((words, lineIdx) => (
            <span
              key={lineIdx}
              className="team-line flex flex-wrap justify-start gap-x-5 md:gap-x-8"
            >
              {words.map((word) => (
                <span
                  key={word}
                  className="team-word inline-flex"
                  style={{ perspective: '700px' }}
                >
                  {word.split('').map((char, charIdx) => (
                    <span
                      key={`${word}-${charIdx}`}
                      className="team-letter bronze-gold-text inline-block origin-center opacity-0 will-change-transform"
                    >
                      {char}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          ))}
        </h2>
      </div>

      {/* Person 1 — 3-Part Spotlight: Left (First Name) | Middle (Picture) | Right (Last Name) */}
      <div className="absolute inset-0 grid grid-cols-1 items-center px-6 md:grid-cols-3 md:px-12">
        <div className="p1-first-name swoosh-ltr-mask flex items-center justify-center opacity-0 md:justify-start md:pl-8">
          <span className="font-sans bronze-gold-text text-5xl font-light uppercase tracking-tight sm:text-6xl lg:text-7xl">
            Keshav
          </span>
        </div>

        <div className="p1-mid-photo swoosh-ltr-mask flex items-center justify-center opacity-0">
          <div
            className="relative h-[68vh] w-full max-w-sm overflow-hidden md:h-[78vh]"
            style={{
              maskImage:
                'radial-gradient(ellipse 70% 74% at 50% 50%, black 38%, transparent 94%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 70% 74% at 50% 50%, black 38%, transparent 94%)',
            }}
          >
            <img
              src="/media/images/architect-closeup.jpg"
              alt="Keshav Gupta portrait"
              width={576}
              height={1024}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>

        <div className="p1-last-name swoosh-ltr-mask flex items-center justify-center opacity-0 md:justify-end md:pr-8">
          <span className="font-sans bronze-gold-text text-5xl font-light uppercase tracking-tight sm:text-6xl lg:text-7xl">
            Gupta
          </span>
        </div>
      </div>

      {/* Person 1 — Full-Screen Slide-Up (Slower Photo, Faster Big Name Bottom-Left + Info Right) */}
      <div className="p1-full-stage absolute inset-0 overflow-hidden opacity-0">
        <div className="p1-full-photo absolute inset-0 will-change-transform">
          <img
            src="/media/images/architect.jpg"
            alt="Keshav Gupta in studio"
            width={1024}
            height={576}
            className="h-full w-full object-cover object-left"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30"
          />
        </div>

        <div className="p1-full-text relative z-10 flex h-full flex-col justify-end gap-8 px-6 pb-[10vh] will-change-transform md:flex-row md:items-end md:gap-0 md:px-12">
          <div className="flex w-fit shrink-0 flex-col items-start p-0 text-left md:pr-6">
            <p className="text-xs leading-none uppercase tracking-[0.28em] text-[#b8793b]">
              Principal Architect &amp; Co-Founder
            </p>
            <h3 className="p1-name-heading font-sans bronze-gold-text -ml-[0.06em] mt-2 text-5xl font-light uppercase leading-[0.85] tracking-tight sm:text-7xl lg:text-8xl">
              Keshav Gupta
            </h3>
          </div>

          <div className="flex-1 space-y-4 p-0 text-justify md:border-l md:border-l-white/20 md:pl-6">
            <p className="text-base font-light leading-relaxed md:text-lg">
              <span className="p1-bio-line block text-[#706d68]">
                For over a decade, Keshav has approached architecture as quiet choreography—
              </span>
              <span className="p1-bio-line block text-[#706d68]">
                shaping daylight, raw stone, and timber so every threshold feels inevitable
              </span>
              <span className="p1-bio-line block text-[#706d68]">
                rather than imposed.
              </span>
            </p>
            <p className="text-base font-light leading-relaxed md:text-lg">
              <span className="p1-bio-line block text-[#706d68]">
                Leading a multidisciplinary studio of architects, interior craftspeople, and
              </span>
              <span className="p1-bio-line block text-[#706d68]">
                structural thinkers, his practice bridges regional materiality with disciplined
              </span>
              <span className="p1-bio-line block text-[#706d68]">
                modern geometry across residences and cultural spaces.
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Person 2 — 3-Part Spotlight: Left (First Name) | Middle (Picture) | Right (Last Name) */}
      <div className="absolute inset-0 grid grid-cols-1 items-center px-6 md:grid-cols-3 md:px-12">
        <div className="p2-first-name swoosh-ltr-mask flex items-center justify-center opacity-0 md:justify-start md:pl-8">
          <span className="font-sans bronze-gold-text text-5xl font-light uppercase tracking-tight sm:text-6xl lg:text-7xl">
            Sakshi
          </span>
        </div>

        <div className="p2-mid-photo swoosh-ltr-mask flex items-center justify-center opacity-0">
          <div
            className="relative h-[68vh] w-full max-w-sm overflow-hidden md:h-[78vh]"
            style={{
              maskImage:
                'radial-gradient(ellipse 70% 74% at 50% 50%, black 38%, transparent 94%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 70% 74% at 50% 50%, black 38%, transparent 94%)',
            }}
          >
            <img
              src="/media/images/architect2-closeup.jpg"
              alt="Sakshi Gupta portrait"
              width={768}
              height={1024}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>

        <div className="p2-last-name swoosh-ltr-mask flex items-center justify-center opacity-0 md:justify-end md:pr-8">
          <span className="font-sans bronze-gold-text text-5xl font-light uppercase tracking-tight sm:text-6xl lg:text-7xl">
            Gupta
          </span>
        </div>
      </div>

      {/* Person 2 — Full-Screen Slide-Up (Reversed: Info Left, Big Name Bottom-Right) */}
      <div className="p2-full-stage absolute inset-0 overflow-hidden opacity-0">
        <div className="p2-full-photo absolute inset-0 will-change-transform">
          <img
            src="/media/images/architect2-bg.jpg"
            alt="Sakshi Gupta in studio"
            width={1024}
            height={576}
            className="h-full w-full object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30"
          />
        </div>

        <div className="p2-full-text relative z-10 flex h-full flex-col justify-end gap-8 px-6 pb-[10vh] will-change-transform md:flex-row md:items-end md:gap-0 md:px-12">
          <div className="order-2 flex-1 space-y-4 p-0 text-justify md:order-1 md:border-r md:border-r-white/20 md:pr-6">
            <p className="text-base font-light leading-relaxed md:text-lg">
              <span className="p2-bio-line block text-[#706d68]">
                Sakshi directs the studio’s interior architecture and material curation,
              </span>
              <span className="p2-bio-line block text-[#706d68]">
                translating structural clarity into tactile, deeply livable environments.
              </span>
            </p>
            <p className="text-base font-light leading-relaxed md:text-lg">
              <span className="p2-bio-line block text-[#706d68]">
                With a focus on bespoke joinery, natural patinas, and quiet spatial proportion,
              </span>
              <span className="p2-bio-line block text-[#706d68]">
                her work ensures every room carries warmth, stillness, and enduring character.
              </span>
            </p>
          </div>

          <div className="order-1 flex w-fit shrink-0 flex-col items-start p-0 text-left md:order-2 md:pl-6">
            <p className="text-xs leading-none uppercase tracking-[0.28em] text-[#b8793b]">
              Design Director &amp; Co-Founder
            </p>
            <h3 className="p2-name-heading font-sans bronze-gold-text -ml-[0.04em] mt-2 text-5xl font-light uppercase leading-[0.85] tracking-tight sm:text-7xl lg:text-8xl">
              Sakshi Gupta
            </h3>
          </div>
        </div>
      </div>
    </div>
  )
}
