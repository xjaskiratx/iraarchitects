import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { submitEnquiry } from '@/services/api'

const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'USA / Canada (+1)' },
  { code: '+44', label: 'United Kingdom (+44)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+61', label: 'Australia (+61)' },
  { code: '+64', label: 'New Zealand (+64)' },
  { code: '+49', label: 'Germany (+49)' },
  { code: '+33', label: 'France (+33)' },
  { code: '+39', label: 'Italy (+39)' },
  { code: '+34', label: 'Spain (+34)' },
  { code: '+31', label: 'Netherlands (+31)' },
  { code: '+41', label: 'Switzerland (+41)' },
  { code: '+43', label: 'Austria (+43)' },
  { code: '+32', label: 'Belgium (+32)' },
  { code: '+46', label: 'Sweden (+46)' },
  { code: '+47', label: 'Norway (+47)' },
  { code: '+45', label: 'Denmark (+45)' },
  { code: '+358', label: 'Finland (+358)' },
  { code: '+353', label: 'Ireland (+353)' },
  { code: '+351', label: 'Portugal (+351)' },
  { code: '+30', label: 'Greece (+30)' },
  { code: '+48', label: 'Poland (+48)' },
  { code: '+90', label: 'Turkey (+90)' },
  { code: '+966', label: 'Saudi Arabia (+966)' },
  { code: '+974', label: 'Qatar (+974)' },
  { code: '+968', label: 'Oman (+968)' },
  { code: '+965', label: 'Kuwait (+965)' },
  { code: '+973', label: 'Bahrain (+973)' },
  { code: '+977', label: 'Nepal (+977)' },
  { code: '+94', label: 'Sri Lanka (+94)' },
  { code: '+880', label: 'Bangladesh (+880)' },
  { code: '+975', label: 'Bhutan (+975)' },
  { code: '+960', label: 'Maldives (+960)' },
  { code: '+60', label: 'Malaysia (+60)' },
  { code: '+62', label: 'Indonesia (+62)' },
  { code: '+66', label: 'Thailand (+66)' },
  { code: '+84', label: 'Vietnam (+84)' },
  { code: '+63', label: 'Philippines (+63)' },
  { code: '+852', label: 'Hong Kong (+852)' },
  { code: '+81', label: 'Japan (+81)' },
  { code: '+82', label: 'South Korea (+82)' },
  { code: '+86', label: 'China (+86)' },
  { code: '+27', label: 'South Africa (+27)' },
  { code: '+254', label: 'Kenya (+254)' },
  { code: '+234', label: 'Nigeria (+234)' },
  { code: '+20', label: 'Egypt (+20)' },
  { code: '+55', label: 'Brazil (+55)' },
  { code: '+52', label: 'Mexico (+52)' },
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

const STEP_IMAGES = [
  {
    src: '/media/images/landscape6.jpeg',
    alt: 'Completed architectural residence exterior at twilight',
  },
  {
    src: '/media/images/landscape1.jpeg',
    alt: 'Double-height living pavilion with warm timber ceiling',
  },
  {
    src: '/media/images/landscape4.jpeg',
    alt: 'Calm primary bedroom suite with natural light',
  },
  {
    src: '/media/images/landscape2.jpeg',
    alt: 'Courtyard dining room framed by greenery',
  },
  {
    src: '/media/images/landscape8.jpeg',
    alt: 'Finished architectural interior bathed in warm evening light',
  },
]

const TOTAL_STEPS = 4

type StepIndex = 0 | 1 | 2 | 3
type ContactMethod = 'email' | 'phone'

export function ContactSection() {
  const prefersReducedMotion = useReducedMotion()

  const [step, setStep] = useState<StepIndex>(0)
  const [name, setName] = useState('')
  const [projectType, setProjectType] = useState('')
  const [budgetRange, setBudgetRange] = useState('')
  const [message, setMessage] = useState('')
  const [contactMethod, setContactMethod] = useState<ContactMethod>('email')
  const [email, setEmail] = useState('')
  const [countryCode, setCountryCode] = useState('+91')
  const [codeMenuOpen, setCodeMenuOpen] = useState(false)
  const [phoneDigits, setPhoneDigits] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const codeRef = useRef<HTMLDivElement | null>(null)
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null)
  const emailInputRef = useRef<HTMLInputElement | null>(null)
  const phoneInputRef = useRef<HTMLInputElement | null>(null)
  const hasInteractedRef = useRef(false)

  const firstName = name.trim().split(/\s+/)[0] || ''
  const activeImageIndex = submitted ? 4 : step
  const progressPercent = submitted ? 100 : ((step + 1) / TOTAL_STEPS) * 100

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (codeRef.current && !codeRef.current.contains(e.target as Node)) {
        setCodeMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  // Gently focus the active field when advancing between steps
  useEffect(() => {
    if (!hasInteractedRef.current || submitted) return
    const timer = window.setTimeout(() => {
      if (step === 0) nameInputRef.current?.focus({ preventScroll: true })
      if (step === 2) messageInputRef.current?.focus({ preventScroll: true })
      if (step === 3) {
        if (contactMethod === 'email') {
          emailInputRef.current?.focus({ preventScroll: true })
        } else {
          phoneInputRef.current?.focus({ preventScroll: true })
        }
      }
    }, 320)
    return () => window.clearTimeout(timer)
  }, [step, contactMethod, submitted])

  const fadeMotion = {
    initial: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 },
    transition: { duration: prefersReducedMotion ? 0.2 : 0.42, ease: [0.22, 1, 0.36, 1] as const },
  }

  const goToStep = (next: StepIndex) => {
    hasInteractedRef.current = true
    setError(null)
    setStep(next)
  }

  const handleAdvance = async () => {
    hasInteractedRef.current = true
    setError(null)

    if (step === 0) {
      if (name.trim().length < 2) {
        setError('Please enter your name to begin.')
        return
      }
      goToStep(1)
      return
    }

    if (step === 1) {
      if (!projectType && !budgetRange) {
        setError('Please select a project type and an approximate budget.')
        return
      }
      if (!projectType) {
        setError('Please select the type of project.')
        return
      }
      if (!budgetRange) {
        setError('Please select an approximate budget.')
        return
      }
      goToStep(2)
      return
    }

    if (step === 2) {
      goToStep(3)
      return
    }

    if (step === 3) {
      if (contactMethod === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          setError('Please enter a valid email address.')
          return
        }
      } else {
        if (!/^\d{10}$/.test(phoneDigits)) {
          setError('Please enter a valid 10-digit phone number.')
          return
        }
      }

      setIsSubmitting(true)
      const result = await submitEnquiry({
        name: name.trim(),
        email: contactMethod === 'email' ? email.trim() : '',
        phone: contactMethod === 'phone' ? `${countryCode} ${phoneDigits}` : undefined,
        projectType,
        budgetRange,
        message: message.trim(),
      })
      setIsSubmitting(false)

      if (!result.ok) {
        setError(result.error ?? 'Could not send enquiry. Please try again.')
        return
      }

      setSubmitted(true)
    }
  }

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void handleAdvance()
  }

  const handleReset = () => {
    hasInteractedRef.current = true
    setSubmitted(false)
    setStep(0)
    setName('')
    setProjectType('')
    setBudgetRange('')
    setMessage('')
    setContactMethod('email')
    setEmail('')
    setPhoneDigits('')
    setError(null)
  }

  return (
    <section
      id="contact"
      aria-label="Connect with IRA Space Architects"
      className="relative grid min-h-[100dvh] w-full grid-cols-1 bg-[#3e0b16] lg:grid-cols-2"
    >
      {/* Left Half: Full-bleed architectural photography with soft step crossfade */}
      <div className="relative min-h-[38svh] w-full overflow-hidden bg-[#14080b] lg:min-h-[100dvh]">
        <AnimatePresence mode="sync">
          <motion.img
            key={STEP_IMAGES[activeImageIndex].src}
            src={STEP_IMAGES[activeImageIndex].src}
            alt={STEP_IMAGES[activeImageIndex].alt}
            initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.25 : 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        {/* Subtle editorial scrim so top navbar & edge transition feel seamless */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-l from-[#3e0b16]/45 to-transparent lg:block"
        />

        {/* Quiet architectural caption anchored at bottom-left */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-10 lg:p-14">
          <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#e2b076]">
            IRA Space Architects
          </p>
          <p className="mt-2 max-w-sm font-display text-2xl font-light leading-snug text-[#fbf4e4] sm:text-3xl">
            Every enduring space begins with a quiet conversation.
          </p>
        </div>
      </div>

      {/* Right Half: Cherry Red Wine intake experience with gold labels & white-gold answer lines */}
      <div
        className="relative flex min-h-[62svh] w-full flex-col justify-between px-7 pb-14 pt-12 text-[#fbf4e4] sm:px-14 lg:min-h-[100dvh] lg:px-16 lg:pb-14 lg:pt-28 xl:px-24"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(138, 38, 61, 0.42) 0%, transparent 55%), linear-gradient(160deg, #5d1223 0%, #480d1a 52%, #310811 100%)',
        }}
      >
        {/* Top subtle progress header */}
        <div className="mx-auto w-full max-w-lg">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.3em] text-[#e2b076]">
            <span>{submitted ? 'Complete' : `Step 0${step + 1} / 0${TOTAL_STEPS}`}</span>
            <span>Private Enquiry</span>
          </div>
          <div className="mt-3 h-px w-full bg-[#e2b076]/20" aria-hidden="true">
            <motion.div
              className="h-full bg-gradient-to-r from-[#d4a25e] to-[#fff2d4]"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>

        {/* Center Stage: Step-by-step fading form */}
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-12 lg:py-16">
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div key="done" {...fadeMotion} className="space-y-7">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#e2b076]/60 text-[#fff3d6]">
                  <Check className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#e2b076]">
                    Enquiry Received
                  </p>
                  <h1 className="mt-3 font-display text-4xl font-light leading-[1.08] tracking-tight text-[#fff8ea] sm:text-5xl">
                    Thank you, {firstName}.
                  </h1>
                  <p className="mt-4 text-sm font-light leading-relaxed text-[#fbf4e4]/75 sm:text-base">
                    Our studio has received your brief and will reach out via{' '}
                    <span className="text-[#fff3d6]">
                      {contactMethod === 'email' ? email.trim() : `${countryCode} ${phoneDigits}`}
                    </span>{' '}
                    shortly.
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-6 border-t border-[#e2b076]/25 pt-6 text-xs">
                  <div>
                    <dt className="uppercase tracking-[0.22em] text-[#e2b076]/85">Project</dt>
                    <dd className="mt-1.5 text-sm font-light text-[#fff6e2]">{projectType}</dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.22em] text-[#e2b076]/85">Budget</dt>
                    <dd className="mt-1.5 text-sm font-light text-[#fff6e2]">{budgetRange}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-2 border-b border-[#fff2d4]/70 pb-1 text-xs uppercase tracking-[0.24em] text-[#fff6e2] transition-colors hover:border-[#e2b076] hover:text-[#e2b076]"
                  >
                    <span>Explore Projects</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="cursor-pointer text-xs uppercase tracking-[0.24em] text-[#e2b076]/80 transition-colors hover:text-[#fff6e2]"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </motion.div>
            ) : (
              <form key="intake" noValidate onSubmit={handleFormSubmit} className="w-full">
                <AnimatePresence mode="wait">
                  {/* STEP 1: Name Only */}
                  {step === 0 && (
                    <motion.div key="step-name" {...fadeMotion} className="space-y-8">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#e2b076]">
                          Let&apos;s Begin
                        </p>
                        <h1 className="mt-3 font-display text-4xl font-light leading-[1.08] tracking-tight text-[#fff8ea] sm:text-5xl">
                          May we have your name?
                        </h1>
                      </div>

                      <div>
                        <label
                          htmlFor="intake-name"
                          className="block text-[11px] font-medium uppercase tracking-[0.26em] text-[#e2b076]"
                        >
                          Full Name
                        </label>
                        <input
                          ref={nameInputRef}
                          id="intake-name"
                          type="text"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value)
                            if (error) setError(null)
                          }}
                          placeholder="Type your name"
                          className="mt-3 w-full border-0 border-b border-[#f5e6c8]/55 bg-transparent pb-3 text-xl font-light tracking-wide text-[#fff8ea] placeholder:text-[#f5e6c8]/35 focus:border-[#fff6de] focus:outline-none sm:text-2xl"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 2: Project Type & Approx Budget */}
                  {step === 1 && (
                    <motion.div key="step-scope" {...fadeMotion} className="space-y-8">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#e2b076]">
                          Nice to meet you{firstName ? `, ${firstName}` : ''}
                        </p>
                        <h1 className="mt-3 font-display text-4xl font-light leading-[1.08] tracking-tight text-[#fff8ea] sm:text-5xl">
                          Tell us about the scope.
                        </h1>
                      </div>

                      {/* Project Type */}
                      <fieldset>
                        <legend className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#e2b076]">
                          Type of Project
                        </legend>
                        <div className="mt-4 flex flex-wrap gap-3">
                          {PROJECT_TYPES.map((type) => {
                            const selected = projectType === type
                            return (
                              <button
                                key={type}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  setProjectType(type)
                                  if (error) setError(null)
                                }}
                                className={`cursor-pointer rounded-full border px-5 py-2.5 text-xs uppercase tracking-[0.18em] transition-colors duration-75 ${
                                  selected
                                    ? 'border-[#fff2d4] bg-[#fff2d4] text-[#4a0d1b]'
                                    : 'border-[#e2b076]/40 bg-[#fff2d4]/0 text-[#fbf4e4]/90 hover:border-[#e2b076] hover:text-[#fff8ea]'
                                }`}
                              >
                                {type}
                              </button>
                            )
                          })}
                        </div>
                      </fieldset>

                      {/* Approx Budget */}
                      <fieldset>
                        <legend className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#e2b076]">
                          Approximate Budget
                        </legend>
                        <div className="mt-4 flex flex-wrap gap-3">
                          {BUDGET_RANGES.map((range) => {
                            const selected = budgetRange === range
                            return (
                              <button
                                key={range}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  setBudgetRange(range)
                                  if (error) setError(null)
                                }}
                                className={`cursor-pointer rounded-full border px-5 py-2.5 text-xs tracking-[0.08em] transition-colors duration-75 ${
                                  selected
                                    ? 'border-[#fff2d4] bg-[#fff2d4] text-[#4a0d1b]'
                                    : 'border-[#e2b076]/40 bg-[#fff2d4]/0 text-[#fbf4e4]/90 hover:border-[#e2b076] hover:text-[#fff8ea]'
                                }`}
                              >
                                {range}
                              </button>
                            )
                          })}
                        </div>
                      </fieldset>
                    </motion.div>
                  )}

                  {/* STEP 3: Optional Message */}
                  {step === 2 && (
                    <motion.div key="step-message" {...fadeMotion} className="space-y-8">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#e2b076]">
                          Optional Note
                        </p>
                        <h1 className="mt-3 font-display text-4xl font-light leading-[1.08] tracking-tight text-[#fff8ea] sm:text-5xl">
                          Anything you&apos;d like to share?
                        </h1>
                        <p className="mt-3 text-sm font-light text-[#fbf4e4]/70">
                          Location, timeline, or an early thought — or simply skip ahead.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="intake-message"
                          className="block text-[11px] font-medium uppercase tracking-[0.26em] text-[#e2b076]"
                        >
                          Message (Optional)
                        </label>
                        <textarea
                          ref={messageInputRef}
                          id="intake-message"
                          rows={3}
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value)
                            if (error) setError(null)
                          }}
                          placeholder="Share a brief note about your site or vision..."
                          className="mt-3 w-full resize-none border-0 border-b border-[#f5e6c8]/55 bg-transparent pb-3 text-lg font-light leading-relaxed text-[#fff8ea] placeholder:text-[#f5e6c8]/35 focus:border-[#fff6de] focus:outline-none sm:text-xl"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 4: Email OR Phone */}
                  {step === 3 && (
                    <motion.div key="step-contact" {...fadeMotion} className="space-y-8">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#e2b076]">
                          Final Step
                        </p>
                        <h1 className="mt-3 font-display text-4xl font-light leading-[1.08] tracking-tight text-[#fff8ea] sm:text-5xl">
                          How should we reach you?
                        </h1>
                        <p className="mt-3 text-sm font-light text-[#fbf4e4]/70">
                          Choose whichever suits you best — email or phone.
                        </p>
                      </div>

                      {/* Toggle: Email vs Phone */}
                      <div
                        className="inline-flex rounded-full border border-[#e2b076]/40 p-1"
                        role="tablist"
                        aria-label="Preferred contact method"
                      >
                        {(['email', 'phone'] as const).map((method) => {
                          const active = contactMethod === method
                          return (
                            <button
                              key={method}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => {
                                hasInteractedRef.current = true
                                setContactMethod(method)
                                setError(null)
                              }}
                              className={`cursor-pointer rounded-full px-5 py-2 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-200 ${
                                active
                                  ? 'bg-[#fff2d4] text-[#4a0d1b]'
                                  : 'text-[#e2b076]/90 hover:text-[#fff8ea]'
                              }`}
                            >
                              {method === 'email' ? 'Email' : 'Phone Number'}
                            </button>
                          )
                        })}
                      </div>

                      <AnimatePresence mode="wait">
                        {contactMethod === 'email' ? (
                          <motion.div
                            key="method-email"
                            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
                            transition={{ duration: 0.25 }}
                          >
                            <label
                              htmlFor="intake-email"
                              className="block text-[11px] font-medium uppercase tracking-[0.26em] text-[#e2b076]"
                            >
                              Email Address
                            </label>
                            <input
                              ref={emailInputRef}
                              id="intake-email"
                              type="email"
                              inputMode="email"
                              autoComplete="email"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value)
                                if (error) setError(null)
                              }}
                              placeholder="you@example.com"
                              className="mt-3 w-full border-0 border-b border-[#f5e6c8]/55 bg-transparent pb-3 text-xl font-light text-[#fff8ea] placeholder:text-[#f5e6c8]/35 focus:border-[#fff6de] focus:outline-none sm:text-2xl"
                            />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="method-phone"
                            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
                            transition={{ duration: 0.25 }}
                          >
                            <label
                              htmlFor="intake-phone"
                              className="block text-[11px] font-medium uppercase tracking-[0.26em] text-[#e2b076]"
                            >
                              Phone Number
                            </label>
                            <div className="mt-3 flex items-end gap-4">
                              <div ref={codeRef} className="relative w-24 shrink-0">
                                <button
                                  type="button"
                                  aria-haspopup="listbox"
                                  aria-expanded={codeMenuOpen}
                                  onClick={() => setCodeMenuOpen((prev) => !prev)}
                                  className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-[#f5e6c8]/55 bg-transparent pb-3 text-lg font-light text-[#fff8ea] focus:border-[#fff6de] focus:outline-none sm:text-xl"
                                >
                                  <span>{countryCode}</span>
                                  <ChevronDown
                                    className={`h-4 w-4 text-[#e2b076] transition-transform ${
                                      codeMenuOpen ? 'rotate-180' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>

                                {codeMenuOpen && (
                                  <ul
                                    role="listbox"
                                    data-lenis-prevent
                                    onWheel={(e) => e.stopPropagation()}
                                    onTouchMove={(e) => e.stopPropagation()}
                                    className="absolute left-0 z-30 mt-2 max-h-60 w-52 overflow-y-auto overscroll-contain rounded-xl border border-[#e2b076]/35 bg-[#310811]/98 py-1.5 shadow-2xl backdrop-blur-xl"
                                  >
                                    {COUNTRY_CODES.map((entry) => (
                                      <li
                                        key={entry.code}
                                        role="option"
                                        aria-selected={entry.code === countryCode}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setCountryCode(entry.code)
                                            setCodeMenuOpen(false)
                                          }}
                                          className={`w-full cursor-pointer px-3.5 py-2 text-left text-xs transition-colors duration-75 ${
                                            entry.code === countryCode
                                              ? 'bg-[#e2b076]/25 text-[#fff8ea]'
                                              : 'text-[#fbf4e4]/80 hover:bg-[#e2b076]/15 hover:text-[#fff8ea]'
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
                                ref={phoneInputRef}
                                id="intake-phone"
                                type="tel"
                                inputMode="numeric"
                                autoComplete="tel-national"
                                maxLength={10}
                                value={phoneDigits}
                                onChange={(e) => {
                                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                                  setPhoneDigits(digits)
                                  if (error) setError(null)
                                }}
                                placeholder="10-digit number"
                                className="w-full border-0 border-b border-[#f5e6c8]/55 bg-transparent pb-3 text-xl font-light tracking-wider text-[#fff8ea] placeholder:text-[#f5e6c8]/35 focus:border-[#fff6de] focus:outline-none sm:text-2xl"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Inline validation message */}
                <div className="min-h-6 pt-4" aria-live="polite">
                  {error && <p className="text-xs tracking-wide text-[#ffd6c9]">{error}</p>}
                </div>

                {/* Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#e2b076]/20 pt-6">
                  <div>
                    {step > 0 ? (
                      <button
                        type="button"
                        onClick={() => goToStep((step - 1) as StepIndex)}
                        className="inline-flex cursor-pointer items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#e2b076]/85 transition-colors hover:text-[#fff8ea]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                    ) : (
                      <span className="text-[11px] tracking-[0.16em] text-[#e2b076]/60">
                        Press Enter to continue
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-5">
                    {step === 2 && (
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="cursor-pointer text-xs uppercase tracking-[0.22em] text-[#e2b076]/80 transition-colors hover:text-[#fff8ea]"
                      >
                        Skip
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#fff2d4]/80 bg-[#fff2d4] px-7 py-3 text-xs font-medium uppercase tracking-[0.24em] text-[#4a0d1b] transition-colors duration-200 hover:bg-[#e2b076] hover:border-[#e2b076] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span>
                        {step === 3
                          ? isSubmitting
                            ? 'Sending...'
                            : 'Send Enquiry'
                          : 'Continue'}
                      </span>
                      {step === 3 ? (
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </AnimatePresence>
        </div>

        {/* Quiet bottom line */}
        <div className="mx-auto flex w-full max-w-lg items-center justify-between text-[10px] uppercase tracking-[0.26em] text-[#e2b076]/55">
          <span>{submitted ? 'We respond within 24 hours' : 'Takes under a minute'}</span>
          <span>Est. 2015</span>
        </div>
      </div>
    </section>
  )
}
