import { useState } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

interface FaqItem {
  question: string
  answer: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What types of projects does IRA Space Architects take on?',
    answer:
      'We design bespoke residences, luxury apartment interiors, contemporary executive offices, hospitality environments, and architectural elevations — from ground-up new builds to full renovations and remodeling.',
  },
  {
    question: 'Do you handle both design and turnkey execution?',
    answer:
      'Yes. You can engage us purely for architectural and interior design drawings, or for end-to-end turnkey delivery covering concept, 3D visualization, material sourcing, furniture and lighting design, site supervision, and final handover.',
  },
  {
    question: 'Which cities do you work in?',
    answer:
      'Our built portfolio spans Alibaug, Bengaluru, Goa, New Delhi, Mumbai, and Udaipur. We accept architectural and interior commissions across India.',
  },
  {
    question: 'What project budgets do you typically work with?',
    answer:
      'We tailor scopes across ₹15L – ₹30L, ₹30L – ₹60L, ₹60L – ₹1Cr, ₹1Cr – ₹2.5Cr, and ₹2.5Cr+. Share your site area, city, and timeline through our private enquiry form for a bespoke consultation.',
  },
  {
    question: 'Will I see how the space looks before execution begins?',
    answer:
      'Yes. Before construction starts on site, we present detailed space plans, material palettes, and photorealistic 3D visualizations so you can experience proportions, lighting, and finishes with complete clarity.',
  },
  {
    question: 'How do we begin a project with the studio?',
    answer:
      'Start by sharing your name, project type, approximate budget, and preferred contact method on our contact page. Our team responds within 24 hours to schedule an introductory consultation.',
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index))
  }

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative z-30 w-full overflow-x-clip bg-[#0b0a09] px-6 py-24 text-[var(--arch-ivory)] md:px-12 lg:px-16 lg:py-32"
    >
      {/* Subtle hairline top separator */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#cfa15a]/35 to-transparent"
      />

      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Left editorial header */}
        <div className="flex flex-col items-start lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#e2b076]">
            FAQ
          </p>
          <h2
            id="faq-heading"
            className="mt-4 font-display text-4xl font-light leading-[1.06] tracking-tight text-[var(--arch-ivory)] sm:text-5xl lg:text-[3.4rem]"
          >
            Questions, thoughtfully answered.
          </h2>
          <p className="mt-5 max-w-sm text-sm font-light leading-relaxed text-[var(--arch-ivory)]/65">
            A brief overview of our process, scope, and how we collaborate from first conversation
            to final handover.
          </p>
          <Link
            to="/contact"
            className="group relative mt-8 inline-flex flex-col items-start text-xs uppercase tracking-[0.24em] text-[#e2b076] transition-colors duration-150 hover:text-[#fff6e2]"
          >
            <span className="inline-flex items-center gap-2 pb-1.5">
              <span>Ask Something Specific</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
            <span
              aria-hidden="true"
              className="block h-px w-full transform-gpu bg-[#cfa15a]/75 transition-colors duration-150 group-hover:bg-[#fff2d4]"
            />
          </Link>
        </div>

        {/* Right smooth accordion: 250ms open / 200ms close with top-to-bottom line fade */}
        <div className="lg:col-span-8">
          <div className="border-t border-[#cfa15a]/22">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index
              const panelId = `faq-panel-${index}`
              const triggerId = `faq-trigger-${index}`

              return (
                <div key={item.question} className="border-b border-[#cfa15a]/22">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(index)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-6 py-7 text-left text-[var(--arch-ivory)] transition-colors hover:text-[#fff8ea] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e2b076]/70"
                  >
                    <span className="font-display text-2xl font-light leading-snug tracking-wide sm:text-[1.75rem]">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-[#fff2d4] bg-[#fff2d4]/10 text-[#fff2d4] duration-[250ms]'
                          : 'border-[#cfa15a]/35 text-[#e2b076] duration-[200ms] group-hover:border-[#e2b076]'
                      }`}
                    >
                      <Plus
                        className={`h-4 w-4 transition-transform ease-out ${
                          isOpen ? 'rotate-45 duration-[250ms]' : 'rotate-0 duration-[200ms]'
                        }`}
                        strokeWidth={1.6}
                      />
                    </span>
                  </button>

                  {/* Smooth height expand/collapse: 250ms open, 200ms close */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows] ease-out ${
                      isOpen
                        ? 'grid-rows-[1fr] duration-[250ms]'
                        : 'grid-rows-[0fr] duration-[200ms]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`pb-7 pr-2 sm:pr-14 ${
                          isOpen ? 'faq-answer-reveal-open' : 'faq-answer-reveal-closed'
                        }`}
                      >
                        <p className="max-w-2xl text-justify text-sm font-light leading-relaxed text-[var(--arch-ivory)]/78 sm:text-[15px]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
