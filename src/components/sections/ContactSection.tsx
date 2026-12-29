import { useEffect, useRef, useState, type FormEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Check, ChevronDown, Mail } from 'lucide-react'
import { submitEnquiry } from '@/services/api'

gsap.registerPlugin(ScrollTrigger)

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+971', label: 'AE +971' },
  { code: '+65', label: 'SG +65' },
]

const PROJECT_TYPES = [
  'Residential',
  'Interior Architecture',
  'Commercial',
  'Hospitality',
]

const BUDGET_RANGES = [
  '₹15L – ₹30L',
  '₹30L – ₹60L',
  '₹60L – ₹1Cr',
  '₹1Cr – ₹2.5Cr',
  '₹2.5Cr+',
]

interface CustomDropdownProps {
  id: string
  label: string
  value: string
  options: string[]
  placeholder: string
  error?: string
  onChange: (value: string) => void
}

function CustomDropdown({
  id,
  label,
  value,
  options,
  placeholder,
  error,
  onChange,
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [])

  return (
    <div ref={wrapperRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1 block text-[10px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/75"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full cursor-pointer items-center justify-between rounded-full border bg-white/5 px-4 py-2 text-left text-sm transition-colors focus:outline-none ${
          error
            ? 'border-red-400/80'
            : open
              ? 'border-[#8a263d]'
              : 'border-white/20 hover:border-white/35'
        }`}
      >
        <span className={value ? 'text-[var(--arch-ivory)]' : 'text-white/40'}>
          {value || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--arch-ivory)]/60 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#cfa15a]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-white/20 bg-[#151113]/95 py-1.5 shadow-2xl backdrop-blur-xl"
        >
          {options.map((option) => {
            const isSelected = option === value
            return (
              <li key={option} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option)
                    setOpen(false)
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                    isSelected
                      ? 'bg-[#6b1d2f]/70 text-[#fff6ea]'
                      : 'text-[var(--arch-ivory)]/85 hover:bg-[#6b1d2f]/40 hover:text-white'
                  }`}
                >
                  <span>{option}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-[#e2b076]" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {error && <p className="mt-1 text-xs text-red-300">{error}</p>}
    </div>
  )
}

interface FormErrors {
  name?: string
  email?: string
  phone?: string
  projectType?: string
  budgetRange?: string
  message?: string
}

export function ContactSection() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [countryCode, setCountryCode] = useState('+91')
  const [codeMenuOpen, setCodeMenuOpen] = useState(false)
  const [phoneDigits, setPhoneDigits] = useState('')
  const [projectType, setProjectType] = useState('')
  const [budgetRange, setBudgetRange] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)
  const codeRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const bgWrap = section.querySelector<HTMLElement>('.contact-bg-zoom')
      if (bgWrap) {
        gsap.fromTo(
          bgWrap,
          { scale: 1.24 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          }
        )
      }
    }, section)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (codeRef.current && !codeRef.current.contains(e.target as Node)) {
        setCodeMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.'
    }
    if (!/^\d{10}$/.test(phoneDigits)) {
      next.phone = 'Please enter a valid 10-digit phone number.'
    }
    if (!projectType) {
      next.projectType = 'Please select a project type.'
    }
    if (!budgetRange) {
      next.budgetRange = 'Please select an approximate budget.'
    }
    if (message.trim().length < 10) {
      next.message = 'Please share a brief message (at least 10 characters).'
    }
    return next
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitError(null)

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setIsSubmitting(true)

    const result = await submitEnquiry({
      name: name.trim(),
      email: email.trim(),
      phone: `${countryCode} ${phoneDigits}`,
      projectType,
      budgetRange,
      message: message.trim(),
    })

    setIsSubmitting(false)

    if (!result.ok) {
      setSubmitError(result.error ?? 'Could not send enquiry. Please try again.')
      return
    }

    setSubmitted(true)
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Connect with the studio"
      className="relative z-30 flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0b0a09] text-[var(--arch-ivory)]"
    >
      {/* Full-screen house background with parallax zoom-out */}
      <div className="contact-bg-zoom pointer-events-none absolute inset-0 will-change-transform">
        <img
          src="/media/images/landscape6.jpeg"
          alt="Completed architectural residence"
          width={1280}
          height={984}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-[#2a0c14]/35 to-black/55"
      />

      {/* Centered frosted-glass form panel (cleared cleanly below the fixed navbar and above the footer) */}
      <div className="relative z-10 flex w-full flex-1 items-center justify-center px-6 pb-4 pt-20 md:px-12 md:pb-6 md:pt-24">
        <div className="w-full max-w-2xl rounded-3xl border border-white/20 bg-black/40 p-6 shadow-2xl backdrop-blur-xl md:p-8">
          <h2 className="mb-5 text-center text-3xl font-light tracking-tight md:text-4xl">
            Get in Touch
          </h2>

          {submitted ? (
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#8a263d]/70 bg-[#6b1d2f]/60 text-[#f6f4ef]">
                <Check className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-2xl font-light tracking-tight">Enquiry Received</h3>
              <p className="text-sm font-light leading-relaxed text-[var(--arch-ivory)]/80">
                Thank you, {name || 'there'}. We have received your message and will reach out
                shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setName('')
                  setEmail('')
                  setPhoneDigits('')
                  setProjectType('')
                  setBudgetRange('')
                  setMessage('')
                  setErrors({})
                }}
                className="mt-2 cursor-pointer border-b border-[#cfa15a]/70 pb-1 text-xs uppercase tracking-[0.22em] text-[var(--arch-ivory)] transition-opacity hover:opacity-75"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1 block text-[10px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/75"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
                  }}
                  placeholder="Your full name"
                  className={`w-full rounded-full border bg-white/5 px-4 py-2 text-sm text-[var(--arch-ivory)] placeholder:text-white/35 focus:outline-none ${
                    errors.name
                      ? 'border-red-400/80'
                      : 'border-white/20 focus:border-[#8a263d]'
                  }`}
                />
                {errors.name && <p className="mt-0.5 text-[11px] text-red-300">{errors.name}</p>}
              </div>

              {/* Email (separate line) */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1 block text-[10px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/75"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                  placeholder="you@example.com"
                  className={`w-full rounded-full border bg-white/5 px-4 py-2 text-sm text-[var(--arch-ivory)] placeholder:text-white/35 focus:outline-none ${
                    errors.email
                      ? 'border-red-400/80'
                      : 'border-white/20 focus:border-[#8a263d]'
                  }`}
                />
                {errors.email && <p className="mt-0.5 text-[11px] text-red-300">{errors.email}</p>}
              </div>

              {/* Phone (separate line, split into Country Code + 10 digits) */}
              <div>
                <label
                  htmlFor="contact-phone"
                  className="mb-1 block text-[10px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/75"
                >
                  Phone
                </label>
                <div className="flex gap-2">
                  <div ref={codeRef} className="relative w-28 shrink-0">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={codeMenuOpen}
                      onClick={() => setCodeMenuOpen((prev) => !prev)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-full border bg-white/5 px-3.5 py-2 text-sm text-[var(--arch-ivory)] transition-colors focus:outline-none ${
                        codeMenuOpen
                          ? 'border-[#8a263d]'
                          : 'border-white/20 hover:border-white/35'
                      }`}
                    >
                      <span>{countryCode}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-white/60 transition-transform ${
                          codeMenuOpen ? 'rotate-180 text-[#cfa15a]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {codeMenuOpen && (
                      <ul
                        role="listbox"
                        className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-white/20 bg-[#151113]/95 py-1 shadow-2xl backdrop-blur-xl"
                      >
                        {COUNTRY_CODES.map((entry) => (
                          <li key={entry.code} role="option" aria-selected={entry.code === countryCode}>
                            <button
                              type="button"
                              onClick={() => {
                                setCountryCode(entry.code)
                                setCodeMenuOpen(false)
                              }}
                              className={`w-full cursor-pointer px-3 py-2 text-left text-xs transition-colors ${
                                entry.code === countryCode
                                  ? 'bg-[#6b1d2f]/70 text-[#fff6ea]'
                                  : 'text-[var(--arch-ivory)]/85 hover:bg-[#6b1d2f]/40'
                              }`}
                            >
                              {entry.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <input
                    id="contact-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phoneDigits}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                      setPhoneDigits(digits)
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }))
                    }}
                    placeholder="10-digit number"
                    className={`w-full rounded-full border bg-white/5 px-4 py-2 text-sm tracking-wide text-[var(--arch-ivory)] placeholder:text-white/35 focus:outline-none ${
                      errors.phone
                        ? 'border-red-400/80'
                        : 'border-white/20 focus:border-[#8a263d]'
                    }`}
                  />
                </div>
                {errors.phone && <p className="mt-0.5 text-[11px] text-red-300">{errors.phone}</p>}
              </div>

              {/* Project Type & Approx Project Budget side by side */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CustomDropdown
                  id="contact-type"
                  label="Project Type"
                  value={projectType}
                  options={PROJECT_TYPES}
                  placeholder="Select project type"
                  error={errors.projectType}
                  onChange={(val) => {
                    setProjectType(val)
                    if (errors.projectType) setErrors((prev) => ({ ...prev, projectType: undefined }))
                  }}
                />

                <CustomDropdown
                  id="contact-budget"
                  label="Approx. Project Budget"
                  value={budgetRange}
                  options={BUDGET_RANGES}
                  placeholder="Select budget range"
                  error={errors.budgetRange}
                  onChange={(val) => {
                    setBudgetRange(val)
                    if (errors.budgetRange) setErrors((prev) => ({ ...prev, budgetRange: undefined }))
                  }}
                />
              </div>

              {/* Brief Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1 block text-[10px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/75"
                >
                  Brief Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value)
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }))
                  }}
                  placeholder="Tell us about your project, location, or timeline..."
                  className={`w-full resize-none rounded-2xl border bg-white/5 px-4 py-2 text-sm text-[var(--arch-ivory)] placeholder:text-white/35 focus:outline-none ${
                    errors.message
                      ? 'border-red-400/80'
                      : 'border-white/20 focus:border-[#8a263d]'
                  }`}
                />
                {errors.message && <p className="mt-0.5 text-[11px] text-red-300">{errors.message}</p>}
              </div>

              {submitError && <p className="text-xs text-red-300">{submitError}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#8a263d] bg-[#6b1d2f] px-5 py-2.5 text-xs uppercase tracking-[0.24em] text-[#fff8eb] transition-colors hover:bg-[#8a263d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{isSubmitting ? 'Sending...' : 'Connect With Us'}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Minimal footer with softly masked top edge, vertically aligned with the 66px AI bot circle */}
      <footer className="relative z-10 px-6 pb-5 pt-5 sm:pb-6 sm:pt-6 md:px-12">
        <div
          aria-hidden="true"
          className="footer-top-mask pointer-events-none absolute inset-x-0 -top-8 bottom-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent backdrop-blur-md"
        />
        <div className="relative z-10 mx-auto grid min-h-[66px] max-w-7xl grid-cols-1 items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[var(--arch-ivory)]/70 sm:grid-cols-3">
          <span className="text-center sm:text-left">Ira Space Architects</span>

          <div className="flex items-center justify-center gap-5" aria-label="Social links">
            <a
              href="#"
              aria-label="Instagram"
              onClick={(e) => e.preventDefault()}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[var(--arch-ivory)]/75 transition-colors hover:border-[#e2b076]/55 hover:text-[#e2b076]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4.5" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="LinkedIn"
              onClick={(e) => e.preventDefault()}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[var(--arch-ivory)]/75 transition-colors hover:border-[#e2b076]/55 hover:text-[#e2b076]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Email"
              onClick={(e) => e.preventDefault()}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[var(--arch-ivory)]/75 transition-colors hover:border-[#e2b076]/55 hover:text-[#e2b076]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <a
            href="https://jsx-studios.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-center transition-colors hover:text-[#e2b076] sm:pr-24 sm:text-right"
          >
            Developed by JSX Studios
          </a>
        </div>
      </footer>
    </section>
  )
}
