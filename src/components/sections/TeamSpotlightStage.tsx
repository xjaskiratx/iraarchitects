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
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, #050504 0%, rgba(5,5,4,0.45) 18%, rgba(5,5,4,0.18) 46%, rgba(5,5,4,0.72) 82%, #050504 100%)',
            }}
          />
        </div>

        <div className="p1-full-text relative z-10 flex h-full flex-col justify-end gap-8 px-6 pb-[8vh] will-change-transform md:flex-row md:items-end md:gap-0 md:px-12">
          <div className="flex w-fit shrink-0 flex-col items-start p-0 text-left md:pr-8">
            <p className="text-xs leading-none uppercase tracking-[0.28em] text-[#b8793b]">
              Founder &amp; Principal Architect
            </p>
            <h3 className="p1-name-heading font-sans bronze-gold-text -ml-[0.06em] mt-2 text-4xl font-light uppercase leading-[0.88] tracking-tight sm:text-6xl lg:text-7xl">
              Ar. Keshav Gupta
            </h3>
          </div>

          <div className="flex-1 space-y-3 p-0 text-left md:border-l md:border-l-white/20 md:pl-8">
            <p className="text-sm font-light leading-relaxed md:text-[15px]">
              <span className="p1-bio-line block text-[#706d68]">
                Ar. Keshav Gupta is the Founder and Principal Architect of IRA Space Architects,
                spearheading the studio’s creative vision, architectural discourse, and design
                philosophy. His architectural approach is characterised by a discerning
                understanding of spatial composition, contextual nuances, material articulation,
                and the interplay between form and function.
              </span>
            </p>
            <p className="text-sm font-light leading-relaxed md:text-[15px]">
              <span className="p1-bio-line block text-[#706d68]">
                As the creative force behind the practice, he advocates an architecture that
                transcends aesthetic expression to establish a profound dialogue between the built
                environment and human experience. His design methodology synthesises conceptual
                rigour, tectonic sensitivity, and meticulous detailing, translating architectural
                intent into coherent and evocative built forms.
              </span>
            </p>
            <p className="text-sm font-light leading-relaxed md:text-[15px]">
              <span className="p1-bio-line block text-[#706d68]">
                Under his leadership, IRA Space Architects aspires to cultivate a distinctive
                architectural language — one that reconciles contemporary sensibilities with
                enduring design principles, understated sophistication, and an uncompromising
                pursuit of architectural excellence.
              </span>
            </p>
            <blockquote className="border-l border-[#b8793b]/60 pl-4 pt-1">
              <p className="p1-bio-line font-display text-lg font-light italic leading-snug text-[#706d68] md:text-xl">
                “Architecture, to me, is not merely the articulation of built form, but the
                orchestration of space, light, materiality, and human emotion into an experience
                that transcends time.”
              </p>
              <footer className="p1-bio-line mt-1.5 text-[10px] uppercase tracking-[0.22em] text-[#706d68]">
                — Ar. Keshav Gupta, Founder &amp; Principal Architect, IRA Space Architects
              </footer>
            </blockquote>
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
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, #050504 0%, rgba(5,5,4,0.45) 18%, rgba(5,5,4,0.18) 46%, rgba(5,5,4,0.72) 82%, #050504 100%)',
            }}
          />
        </div>

        <div className="p2-full-text relative z-10 flex h-full flex-col justify-end gap-8 px-6 pb-[8vh] will-change-transform md:flex-row md:items-end md:gap-0 md:px-12">
          <div className="order-2 flex-1 space-y-3 p-0 text-left md:order-1 md:border-r md:border-r-white/20 md:pr-8">
            <p className="text-sm font-light leading-relaxed md:text-[15px]">
              <span className="p2-bio-line block text-[#706d68]">
                Sakshi Gupta is the Co-Founder, Director, and Interior Designer at IRA Space
                Architects, instrumental in shaping the studio’s creative direction and interior
                design vocabulary. Her practice is underpinned by a nuanced understanding of
                spatial articulation, material phenomenology, chromatic harmony, and the
                experiential qualities of interior environments.
              </span>
            </p>
            <p className="text-sm font-light leading-relaxed md:text-[15px]">
              <span className="p2-bio-line block text-[#706d68]">
                Her design methodology explores the interplay of scale, proportion, texture, and
                illumination, orchestrating interiors that embody a distinct sense of identity and
                understated opulence. Through a discerning approach to material curation, bespoke
                detailing, and compositional coherence, she translates conceptual narratives into
                immersive spatial experiences.
              </span>
            </p>
            <p className="text-sm font-light leading-relaxed md:text-[15px]">
              <span className="p2-bio-line block text-[#706d68]">
                As Co-Founder and Director, she champions a design philosophy where aesthetic
                refinement converges with functional precision, craftsmanship, and emotional
                resonance, creating interiors that transcend fleeting trends and embody an
                enduring sense of sophistication.
              </span>
            </p>
            <blockquote className="border-l border-[#b8793b]/60 pl-4 pt-1">
              <p className="p2-bio-line font-display text-lg font-light italic leading-snug text-[#706d68] md:text-xl">
                “To me, interior design is the art of orchestrating materiality, light, texture,
                and emotion into a harmonious spatial narrative — one that reflects individuality,
                evokes a sense of belonging, and embodies timeless sophistication.”
              </p>
              <footer className="p2-bio-line mt-1.5 text-[10px] uppercase tracking-[0.22em] text-[#706d68]">
                — Sakshi Gupta, Co-Founder, Director &amp; Interior Designer, IRA Space Architects
              </footer>
            </blockquote>
          </div>

          <div className="order-1 flex w-fit shrink-0 flex-col items-start p-0 text-left md:order-2 md:pl-8">
            <p className="text-xs leading-none uppercase tracking-[0.28em] text-[#b8793b]">
              Co-Founder, Director &amp; Interior Designer
            </p>
            <h3 className="p2-name-heading font-sans bronze-gold-text -ml-[0.04em] mt-2 text-4xl font-light uppercase leading-[0.88] tracking-tight sm:text-6xl lg:text-7xl">
              Sakshi Gupta
            </h3>
          </div>
        </div>
      </div>
    </div>
  )
}
