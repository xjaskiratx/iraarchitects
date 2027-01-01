import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

const PAGE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/services', label: 'Services' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
]

const DISCIPLINE_LINKS = [
  { to: '/services', label: 'Architectural Design' },
  { to: '/services', label: 'Interior Design' },
  { to: '/services', label: 'Space Planning' },
  { to: '/services', label: '3D Visualization' },
  { to: '/services', label: 'Turnkey Solutions' },
]

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    external: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    external: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    label: 'Pinterest',
    href: 'https://pinterest.com',
    external: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.5" />
        <path d="M9.5 19.5c.6-2.4 1.3-5.2 1.7-7.1-.3-.6-.4-1.4-.2-2.2.3-1.1 1.1-1.7 1.9-1.5.7.2 1 .9.7 2-.2.8-.6 1.9-.6 2.7 0 .8.6 1.4 1.4 1.4 1.7 0 2.9-2 2.9-4.5 0-2.1-1.5-3.6-4.1-3.6-3 0-4.8 2.2-4.8 4.6 0 .8.2 1.4.6 1.8" />
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    href: 'https://wa.me/919820000000',
    external: true,
    icon: <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />,
  },
  {
    label: 'Email',
    href: 'mailto:hello@iraspacearchitects.com',
    external: false,
    icon: <Mail className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />,
  },
]

const CURRENT_YEAR = new Date().getFullYear()

function BrandEmblem() {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      className="h-20 w-20 shrink-0 text-[#e2b076] md:h-24 md:w-24"
      aria-hidden="true"
    >
      {/* Architectural outer frame & compass ring */}
      <rect
        x="8"
        y="8"
        width="80"
        height="80"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />
      <rect
        x="15"
        y="15"
        width="66"
        height="66"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.3"
      />
      {/* Vaulted architectural arch */}
      <path
        d="M28 74V46C28 34.954 36.954 26 48 26C59.046 26 68 34.954 68 46V74"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      {/* Inner recessed portal */}
      <path
        d="M36 74V48C36 41.373 41.373 36 48 36C54.627 36 60 41.373 60 48V74"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.7"
      />
      {/* Plumb axis & datum line */}
      <line
        x1="48"
        y1="15"
        x2="48"
        y2="74"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.6"
      />
      <line
        x1="20"
        y1="74"
        x2="76"
        y2="74"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      {/* Subtle keystone dot */}
      <circle cx="48" cy="26" r="2.2" fill="currentColor" />
    </svg>
  )
}

export function Footer() {
  const { pathname } = useLocation()
  const { scrollTo } = useSmoothScroll()
  const hasInlineContact = pathname === '/contact'

  const handleCtaScroll = () => {
    const contactEl = document.getElementById('contact')
    if (contactEl) {
      scrollTo(contactEl, { duration: 1.1 })
    }
  }

  return (
    <footer className="relative z-30 w-full overflow-x-clip bg-[#0b0a09] text-[var(--arch-ivory)]">
      {/* Subtle ambient warm glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#cfa15a]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/4 h-80 w-80 rounded-full bg-[#6b1d2f]/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-[#b8793b]/8 blur-[120px]"
      />

      {/* Primary flushed architectural grid */}
      <div className="relative z-10 w-full px-6 pb-16 pt-20 md:px-12 lg:px-16 lg:pb-20 lg:pt-24">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-0">
          {/* Column 1: Big Brand Logo + Name + EST + Flush-left Social Icons */}
          <div className="flex flex-col items-start lg:col-span-5 lg:border-r lg:border-[#cfa15a]/20 lg:pr-12 xl:pr-16">
            <Link
              to="/"
              className="group flex flex-col items-start gap-6 text-left transition-opacity hover:opacity-90 sm:flex-row sm:items-center sm:gap-7"
            >
              <BrandEmblem />
              <div className="flex flex-col items-start">
                <span className="font-display text-4xl font-light uppercase leading-[0.95] tracking-[0.12em] text-[var(--arch-ivory)] sm:text-5xl xl:text-[3.5rem]">
                  IRA Space
                </span>
                <span className="mt-1.5 text-xs font-medium uppercase tracking-[0.38em] text-[#e2b076]/90 sm:text-[13px]">
                  Architects
                </span>
              </div>
            </Link>

            <div className="mt-7 flex items-center gap-4">
              <span className="h-px w-8 bg-[#cfa15a]/55" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[var(--arch-ivory)]/65">
                Est. 2015
              </p>
            </div>

            <p className="mt-6 max-w-sm text-sm font-light leading-relaxed text-[var(--arch-ivory)]/60">
              Multidisciplinary architecture, luxury interiors, and spatial design crafted from
              conceptualisation through execution.
            </p>

            {/* Flush-left social icons */}
            <div className="mt-8 flex flex-wrap items-center gap-3" aria-label="Social media links">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#cfa15a]/30 bg-white/[0.03] text-[var(--arch-ivory)]/80 transition-colors duration-200 hover:border-[#e2b076] hover:bg-[#e2b076]/12 hover:text-[#e2b076]"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 & 3: All Pages + Disciplines */}
          <div className="grid grid-cols-2 gap-10 lg:col-span-4 lg:border-r lg:border-[#cfa15a]/20 lg:px-10 xl:px-14">
            <nav aria-label="Footer pages">
              <h2 className="font-display text-2xl font-light tracking-wide text-[var(--arch-ivory)]">
                Pages
              </h2>
              <ul className="mt-6 space-y-3.5">
                {PAGE_LINKS.map((link) => {
                  const isActive = pathname === link.to
                  return (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className={`inline-block text-xs uppercase tracking-[0.22em] transition-colors hover:text-[#e2b076] ${
                          isActive ? 'text-[#e2b076]' : 'text-[var(--arch-ivory)]/75'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <nav aria-label="Studio disciplines">
              <h2 className="font-display text-2xl font-light tracking-wide text-[var(--arch-ivory)]">
                Disciplines
              </h2>
              <ul className="mt-6 space-y-3.5">
                {DISCIPLINE_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="inline-block text-xs uppercase tracking-[0.18em] text-[var(--arch-ivory)]/65 transition-colors hover:text-[#e2b076]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 4: All Contact Methods */}
          <div className="lg:col-span-3 lg:pl-10 xl:pl-14">
            <h2 className="font-display text-2xl font-light tracking-wide text-[var(--arch-ivory)]">
              Connect
            </h2>

            <address className="mt-6 space-y-5 not-italic">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#e2b076]/85">
                  General Enquiries
                </p>
                <a
                  href="mailto:hello@iraspacearchitects.com"
                  className="mt-1.5 inline-flex items-center gap-2 break-all text-sm font-light text-[var(--arch-ivory)]/85 transition-colors hover:text-[#e2b076]"
                >
                  <span>hello@iraspacearchitects.com</span>
                </a>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#e2b076]/85">
                  New Commissions
                </p>
                <a
                  href="mailto:projects@iraspacearchitects.com"
                  className="mt-1.5 inline-flex items-center gap-2 break-all text-sm font-light text-[var(--arch-ivory)]/85 transition-colors hover:text-[#e2b076]"
                >
                  <span>projects@iraspacearchitects.com</span>
                </a>
              </div>

              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#e2b076]/85">
                    Telephone
                  </p>
                  <a
                    href="tel:+919820000000"
                    className="mt-1.5 inline-flex items-center gap-2 text-sm font-light text-[var(--arch-ivory)]/85 transition-colors hover:text-[#e2b076]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#cfa15a]/80" aria-hidden="true" />
                    <span>+91 98200 00000</span>
                  </a>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#e2b076]/85">
                    WhatsApp
                  </p>
                  <a
                    href="https://wa.me/919820000000"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-2 text-sm font-light text-[var(--arch-ivory)]/85 transition-colors hover:text-[#e2b076]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#cfa15a]/80" aria-hidden="true" />
                    <span>Message Studio</span>
                  </a>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#e2b076]/85">
                  Studio Hours &amp; Regions
                </p>
                <p className="mt-1.5 text-xs font-light leading-relaxed text-[var(--arch-ivory)]/60">
                  Mon – Sat · 10:00 – 19:00 IST
                  <br />
                  Mumbai · New Delhi · Bengaluru · Goa · Alibaug · Udaipur
                </p>
              </div>
            </address>
          </div>
        </div>
      </div>

      {/* Big Strong Full-Width CTA Section */}
      <div className="relative z-10 w-full border-t border-[#cfa15a]/25 bg-gradient-to-br from-[#140e10] via-[#0f0c0a] to-[#1a130e] px-6 py-16 md:px-12 lg:px-16 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#e2b076]">
              Begin a Conversation
            </p>
            <h2 className="mt-4 font-display text-4xl font-light leading-[1.02] tracking-tight text-[var(--arch-ivory)] sm:text-5xl md:text-6xl lg:text-7xl">
              Let&apos;s shape a space that endures.
            </h2>
            <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-[var(--arch-ivory)]/70 sm:text-base">
              Whether commissioning a private residence, contemporary workspace, or turnkey
              interior, share your vision with our studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {hasInlineContact ? (
              <button
                type="button"
                onClick={handleCtaScroll}
                className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[#cfa15a]/55 bg-[#6b1d2f] px-8 py-4 text-xs font-medium uppercase tracking-[0.26em] text-[#fff8eb] transition-colors duration-200 hover:border-[#e2b076] hover:bg-[#8a263d]"
              >
                <span>Start a Project</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <Link
                to="/contact"
                className="group inline-flex items-center gap-3 rounded-full border border-[#cfa15a]/55 bg-[#6b1d2f] px-8 py-4 text-xs font-medium uppercase tracking-[0.26em] text-[#fff8eb] transition-colors duration-200 hover:border-[#e2b076] hover:bg-[#8a263d]"
              >
                <span>Start a Project</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}

            <a
              href="mailto:hello@iraspacearchitects.com?subject=New%20Project%20Enquiry"
              className="inline-flex items-center gap-2 border-b border-[#cfa15a]/55 pb-1.5 text-xs uppercase tracking-[0.24em] text-[var(--arch-ivory)]/85 transition-colors hover:border-[#e2b076] hover:text-[#e2b076]"
            >
              <span>Email the Studio</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Attribution Bar (padded right on sm+ to clear floating concierge orb) */}
      <div className="relative z-10 w-full border-t border-[#cfa15a]/20 bg-[#080706] px-6 py-7 md:px-12 lg:px-16">
        <div className="flex flex-col items-start justify-between gap-3 text-[11px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/55 sm:flex-row sm:items-center sm:pr-24">
          <p>&copy; {CURRENT_YEAR} IRA Space Architects. All Rights Reserved.</p>
          <a
            href="https://jsx-studios.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#e2b076]"
          >
            Developed by JSX Studios
          </a>
        </div>
      </div>
    </footer>
  )
}
