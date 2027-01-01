import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { submitEnquiry } from '@/services/api'

const SERVICE_OPTIONS = [
  '01 — Architectural Design',
  '02 — Interior Design',
  '03 — 3D Visualization',
  '04 — Turnkey Solutions',
  '05 — Urban Planning',
  '06 — Space Planning',
  '07 — Landscape Design',
  '08 — Renovation & Remodeling',
  '09 — Furniture & Lighting Design',
  '10 — Project Management & Site Supervision',
]

export function ServiceEnquirySection() {
  const [selectedService, setSelectedService] = useState(SERVICE_OPTIONS[0])
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    if (name.trim().length < 2) {
      setError('Please enter your name.')
      return
    }
    const trimmedContact = contact.trim()
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact)
    const isPhone = trimmedContact.replace(/\D/g, '').length >= 7
    if (!isEmail && !isPhone) {
      setError('Please enter a valid email address or phone number.')
      return
    }

    setIsSubmitting(true)
    const result = await submitEnquiry({
      name: name.trim(),
      email: isEmail ? trimmedContact : '',
      phone: isEmail ? undefined : trimmedContact,
      projectType: `Service Enquiry — ${selectedService}`,
      message: note.trim(),
    })
    setIsSubmitting(false)

    if (!result.ok) {
      setError(result.error ?? 'Could not send service enquiry. Please try again.')
      return
    }
    setSubmitted(true)
  }

  return (
    <section
      id="service-enquiry"
      aria-labelledby="service-enquiry-heading"
      className="relative z-30 w-full border-t border-[#5c1223]/18 bg-[#ece4d7] px-6 py-20 text-[#5c1223] md:px-12 lg:px-16 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left CTA copy */}
        <div className="lg:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#8a263d]">
            Service Enquiry
          </p>
          <h2
            id="service-enquiry-heading"
            className="mt-3 font-display text-4xl font-light leading-[1.06] tracking-tight text-[#4d0f1d] sm:text-5xl"
          >
            Need a specific discipline?
          </h2>
          <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-[#5c1223]/78 sm:text-base">
            Select a single service and leave your email or number — our studio will respond with
            scope details and availability within 24 hours.
          </p>
        </div>

        {/* Right compact service-only form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="flex flex-col items-start gap-4 border-l-2 border-[#5c1223] pl-6 py-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#5c1223] text-[#fbf4e4]">
                <Check className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-3xl font-light text-[#4d0f1d]">
                Enquiry received, {name.trim().split(/\s+/)[0]}.
              </h3>
              <p className="text-sm font-light text-[#5c1223]/80">
                We&apos;ll reach out regarding <strong>{selectedService}</strong> shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setName('')
                  setContact('')
                  setNote('')
                }}
                className="cursor-pointer border-b border-[#5c1223]/45 pb-0.5 text-xs uppercase tracking-[0.22em] text-[#5c1223] hover:opacity-75"
              >
                Ask about another service
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="service-select"
                  className="block text-[10px] font-medium uppercase tracking-[0.26em] text-[#8a263d]"
                >
                  Service
                </label>
                <select
                  id="service-select"
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="mt-2 w-full cursor-pointer border-0 border-b border-[#5c1223]/35 bg-transparent pb-2.5 text-sm font-medium text-[#4d0f1d] focus:border-[#5c1223] focus:outline-none"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#f4efe6] text-[#4d0f1d]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="service-name"
                    className="block text-[10px] font-medium uppercase tracking-[0.26em] text-[#8a263d]"
                  >
                    Your Name
                  </label>
                  <input
                    id="service-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (error) setError(null)
                    }}
                    placeholder="Full name"
                    className="mt-2 w-full border-0 border-b border-[#5c1223]/35 bg-transparent pb-2.5 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="service-contact"
                    className="block text-[10px] font-medium uppercase tracking-[0.26em] text-[#8a263d]"
                  >
                    Email or Phone
                  </label>
                  <input
                    id="service-contact"
                    type="text"
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value)
                      if (error) setError(null)
                    }}
                    placeholder="you@example.com or phone"
                    className="mt-2 w-full border-0 border-b border-[#5c1223]/35 bg-transparent pb-2.5 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="service-note"
                  className="block text-[10px] font-medium uppercase tracking-[0.26em] text-[#8a263d]"
                >
                  Brief Note (Optional)
                </label>
                <input
                  id="service-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="City, area, or timeline..."
                  className="mt-2 w-full border-0 border-b border-[#5c1223]/35 bg-transparent pb-2.5 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
                />
              </div>

              {error && <p className="text-xs text-[#9e1c34]">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#5c1223] bg-[#5c1223] px-7 py-3 text-xs font-medium uppercase tracking-[0.24em] text-[#fbf4e4] transition-colors hover:bg-[#7d1e33] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{isSubmitting ? 'Sending...' : 'Inquire About Service'}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
