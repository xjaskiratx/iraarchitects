import { useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { User } from '@supabase/supabase-js'
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Clock,
  FileText,
  Lock,
  LogOut,
  MapPin,
  Upload,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'
import { JOB_LISTINGS, type JobListing } from '@/data/careersData'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

interface JobApplication {
  id: string
  jobId: string
  jobTitle: string
  userId: string
  userEmail: string
  candidateName: string
  phone: string
  portfolioUrl: string
  coverNote: string
  resumeFileName: string
  portfolioFileName?: string
  resumePath?: string
  portfolioPath?: string
  status: 'Submitted' | 'Under Review' | 'Shortlisted' | 'Rejected'
  createdAt: string
}

const LOCAL_APPS_KEY = 'ira_job_applications_v1'

function loadLocalApplications(userId: string): JobApplication[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_APPS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as JobApplication[]
    return parsed.filter((a) => a.userId === userId)
  } catch {
    return []
  }
}

function saveLocalApplication(app: JobApplication) {
  try {
    const raw = window.localStorage.getItem(LOCAL_APPS_KEY)
    const parsed = raw ? (JSON.parse(raw) as JobApplication[]) : []
    window.localStorage.setItem(LOCAL_APPS_KEY, JSON.stringify([app, ...parsed]))
  } catch {
    // Ignore storage errors
  }
}

function StatusBadge({ status }: { status: JobApplication['status'] }) {
  const styles =
    status === 'Shortlisted'
      ? 'border-[#2f6f4e]/40 bg-[#2f6f4e]/10 text-[#1d4f35]'
      : status === 'Under Review'
        ? 'border-[#b8793b]/45 bg-[#b8793b]/12 text-[#734517]'
        : status === 'Rejected'
          ? 'border-[#9e1c34]/35 bg-[#9e1c34]/10 text-[#8a192e]'
          : 'border-[#5c1223]/30 bg-[#5c1223]/8 text-[#5c1223]'

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] ${styles}`}
    >
      {status}
    </span>
  )
}

function AuthPanel({
  onSuccess,
  compact = false,
}: {
  onSuccess?: () => void
  compact?: boolean
}) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleEmailAuth = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase authentication is not configured.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setBusy(true)
    if (mode === 'signup') {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })
      setBusy(false)
      if (signUpError) {
        setError(signUpError.message)
        return
      }
      if (data.session) {
        onSuccess?.()
      } else {
        setNotice('Account created! Check your email to confirm your address, then sign in.')
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      setBusy(false)
      if (signInError) {
        setError(signInError.message)
        return
      }
      onSuccess?.()
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase authentication is not configured.')
      return
    }
    setBusy(true)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/careers` },
    })
    if (oauthError) {
      setBusy(false)
      setError(oauthError.message)
    }
  }

  return (
    <div
      className={`rounded-2xl border border-[#5c1223]/18 bg-[#f8f3eb] text-[#4d0f1d] ${
        compact ? 'p-6' : 'p-7 sm:p-8'
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#5c1223]/15 pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8a263d]">
            Candidate Account
          </p>
          <h3 className="mt-1 font-display text-2xl font-normal leading-tight text-[#4d0f1d]">
            {mode === 'signin' ? 'Sign in to apply & track' : 'Create candidate account'}
          </h3>
        </div>
        <div className="inline-flex shrink-0 flex-nowrap items-center rounded-full border border-[#5c1223]/25 p-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]">
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError(null)
              setNotice(null)
            }}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors duration-75 ${
              mode === 'signup' ? 'bg-[#5c1223] text-[#fbf4e4]' : 'text-[#5c1223]/80 hover:text-[#4d0f1d]'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signin')
              setError(null)
              setNotice(null)
            }}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors duration-75 ${
              mode === 'signin' ? 'bg-[#5c1223] text-[#fbf4e4]' : 'text-[#5c1223]/80 hover:text-[#4d0f1d]'
            }`}
          >
            Sign In
          </button>
        </div>
      </div>

      {/* Google OAuth button */}
      <button
        type="button"
        disabled={busy}
        onClick={handleGoogleSignIn}
        className="mt-5 flex w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#5c1223]/25 bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#181715] transition-colors hover:border-[#5c1223] hover:bg-[#fffaf2] disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#5c1223]/15" aria-hidden="true" />
        <span className="text-[10px] uppercase tracking-[0.24em] text-[#5c1223]/55">Or email</span>
        <span className="h-px flex-1 bg-[#5c1223]/15" aria-hidden="true" />
      </div>

      <form onSubmit={handleEmailAuth} className="space-y-4">
        <div>
          <label
            htmlFor={`auth-email-${compact ? 'modal' : 'page'}`}
            className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]"
          >
            Email
          </label>
          <input
            id={`auth-email-${compact ? 'modal' : 'page'}`}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`auth-pw-${compact ? 'modal' : 'page'}`}
            className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]"
          >
            Password
          </label>
          <input
            id={`auth-pw-${compact ? 'modal' : 'page'}`}
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="mt-1.5 w-full border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
          />
        </div>

        {error && <p className="text-xs text-[#9e1c34]">{error}</p>}
        {notice && <p className="text-xs text-[#1d4f35]">{notice}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full cursor-pointer rounded-full bg-[#5c1223] px-6 py-3 text-xs font-medium uppercase tracking-[0.22em] text-[#fbf4e4] transition-colors hover:bg-[#7d1e33] disabled:opacity-60"
        >
          {busy ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </div>
  )
}

function JobReaderModal({
  job,
  user,
  existingApp,
  onClose,
  onApplicationSubmitted,
}: {
  job: JobListing
  user: User | null
  existingApp?: JobApplication
  onClose: () => void
  onApplicationSubmitted: (app: JobApplication) => void
}) {
  const [candidateName, setCandidateName] = useState('')
  const [phone, setPhone] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [coverNote, setCoverNote] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const handleApply = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    if (!user) return

    if (candidateName.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!resumeFile) {
      setError('Please upload your Resume / CV.')
      return
    }

    setBusy(true)
    let resumePath: string | undefined
    let portfolioPath: string | undefined

    // Attempt Supabase Storage upload when bucket exists
    if (isSupabaseConfigured && supabase) {
      const safeResumeName = `${Date.now()}-${resumeFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      const targetResumePath = `${user.id}/${job.id}/${safeResumeName}`
      const { error: uploadErr } = await supabase.storage
        .from('career-applications')
        .upload(targetResumePath, resumeFile, { upsert: true })
      if (!uploadErr) resumePath = targetResumePath

      if (portfolioFile) {
        const safePortfolioName = `${Date.now()}-${portfolioFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
        const targetPortfolioPath = `${user.id}/${job.id}/${safePortfolioName}`
        const { error: pErr } = await supabase.storage
          .from('career-applications')
          .upload(targetPortfolioPath, portfolioFile, { upsert: true })
        if (!pErr) portfolioPath = targetPortfolioPath
      }
    }

    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      userId: user.id,
      userEmail: user.email ?? '',
      candidateName: candidateName.trim(),
      phone: phone.trim(),
      portfolioUrl: portfolioUrl.trim(),
      coverNote: coverNote.trim(),
      resumeFileName: resumeFile.name,
      portfolioFileName: portfolioFile?.name,
      resumePath,
      portfolioPath,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    }

    // Try inserting into Supabase table first; fall back seamlessly to localStorage tracker
    let savedRemotely = false
    if (isSupabaseConfigured && supabase) {
      const { data, error: dbErr } = await supabase
        .from('job_applications')
        .insert([
          {
            job_id: newApp.jobId,
            job_title: newApp.jobTitle,
            user_id: newApp.userId,
            user_email: newApp.userEmail,
            candidate_name: newApp.candidateName,
            phone: newApp.phone,
            portfolio_url: newApp.portfolioUrl,
            cover_note: newApp.coverNote,
            resume_file_name: newApp.resumeFileName,
            portfolio_file_name: newApp.portfolioFileName ?? null,
            resume_path: newApp.resumePath ?? null,
            portfolio_path: newApp.portfolioPath ?? null,
            status: newApp.status,
          },
        ])
        .select('id, created_at')
        .single()

      if (!dbErr && data) {
        newApp.id = data.id as string
        newApp.createdAt = data.created_at as string
        savedRemotely = true
      }
    }

    if (!savedRemotely) {
      saveLocalApplication(newApp)
    }

    setBusy(false)
    onApplicationSubmitted(newApp)
  }

  return (
    <motion.div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={job.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12, ease: 'easeOut' }}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#f4efe6] text-[#4d0f1d]"
    >
      {/* Sticky reader header (aligned to exact mx-auto max-w-7xl page margins) */}
      <div className="sticky top-0 z-20 border-b border-[#5c1223]/15 bg-[#f4efe6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-12 lg:px-16">
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-[#5c1223] px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#fbf4e4]">
              {job.department}
            </span>
            <span className="hidden text-xs uppercase tracking-[0.2em] text-[#5c1223]/70 sm:inline">
              {job.location}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close role reader"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#5c1223]/25 bg-white/60 text-[#5c1223] transition-colors hover:bg-[#5c1223] hover:text-[#fbf4e4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Full-page reader body */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 py-12 md:px-12 lg:grid-cols-12 lg:gap-16 lg:px-16 lg:py-16">
        {/* Left: Role Narrative */}
        <article className="space-y-10 lg:col-span-7">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#8a263d]">
              {job.postedLabel} · {job.type}
            </p>
            <h1 className="mt-3 font-display text-4xl font-normal leading-[1.04] tracking-tight text-[#4d0f1d] sm:text-5xl lg:text-6xl">
              {job.title}
            </h1>
            <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-xs font-medium uppercase tracking-[0.16em] text-[#4d0f1d]/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#8a263d]" aria-hidden="true" />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-[#8a263d]" aria-hidden="true" />
                {job.experience}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#8a263d]" aria-hidden="true" />
                {job.compensation}
              </span>
            </div>
            <p className="mt-7 text-base font-normal leading-relaxed text-[#4d0f1d]/92 sm:text-lg">
              {job.summary}
            </p>
          </div>

          <div className="border-t border-[#5c1223]/15 pt-8">
            <h2 className="font-display text-2xl font-normal text-[#4d0f1d] sm:text-3xl">
              Key Responsibilities
            </h2>
            <ul className="mt-4 space-y-3 text-sm font-normal leading-relaxed text-[#4d0f1d]/88 sm:text-[15px]">
              {job.responsibilities.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8a263d]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#5c1223]/15 pt-8">
            <h2 className="font-display text-2xl font-normal text-[#4d0f1d] sm:text-3xl">
              What We Look For
            </h2>
            <ul className="mt-4 space-y-3 text-sm font-normal leading-relaxed text-[#4d0f1d]/88 sm:text-[15px]">
              {job.requirements.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8a263d]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#5c1223]/15 pt-8">
            <h2 className="font-display text-2xl font-normal text-[#4d0f1d] sm:text-3xl">
              Studio Benefits
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 text-sm font-normal text-[#4d0f1d]/88 sm:grid-cols-2">
              {job.benefits.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8a263d]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Right: Apply / Track / Auth Gate */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            {existingApp ? (
              <div className="rounded-2xl border border-[#5c1223]/20 bg-[#f8f3eb] p-7">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#8a263d]">
                    Application Submitted
                  </p>
                  <StatusBadge status={existingApp.status} />
                </div>
                <h2 className="mt-3 font-display text-3xl font-light text-[#4d0f1d]">
                  You&apos;ve applied to this role.
                </h2>
                <dl className="mt-6 space-y-3 border-t border-[#5c1223]/15 pt-5 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.2em] text-[#8a263d]/80">Candidate</dt>
                    <dd className="text-right font-medium text-[#4d0f1d]">
                      {existingApp.candidateName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.2em] text-[#8a263d]/80">Resume</dt>
                    <dd className="truncate text-right text-[#4d0f1d]">
                      {existingApp.resumeFileName}
                    </dd>
                  </div>
                  {existingApp.portfolioFileName && (
                    <div className="flex justify-between gap-4">
                      <dt className="uppercase tracking-[0.2em] text-[#8a263d]/80">Portfolio</dt>
                      <dd className="truncate text-right text-[#4d0f1d]">
                        {existingApp.portfolioFileName}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.2em] text-[#8a263d]/80">Submitted</dt>
                    <dd className="text-right text-[#4d0f1d]">
                      {new Date(existingApp.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : !user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.22em] text-[#8a263d]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign in required to apply</span>
                </div>
                <AuthPanel compact />
              </div>
            ) : (
              <form
                onSubmit={handleApply}
                className="space-y-5 rounded-2xl border border-[#5c1223]/20 bg-[#f8f3eb] p-7"
              >
                <div className="border-b border-[#5c1223]/15 pb-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#8a263d]">
                    Apply as {user.email}
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-light text-[#4d0f1d]">
                    Submit Application
                  </h2>
                </div>

                <div>
                  <label
                    htmlFor="apply-name"
                    className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="apply-name"
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 w-full border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apply-phone"
                    className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]"
                  >
                    Phone Number
                  </label>
                  <input
                    id="apply-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98200 00000"
                    className="mt-1.5 w-full border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apply-portfolio-url"
                    className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]"
                  >
                    Portfolio / LinkedIn URL
                  </label>
                  <input
                    id="apply-portfolio-url"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 w-full border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
                  />
                </div>

                {/* File upload: Resume / CV */}
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]">
                    Resume / CV (PDF or DOC) *
                  </span>
                  <label className="mt-2 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#5c1223]/35 bg-white/60 px-4 py-3 text-xs text-[#4d0f1d] transition-colors hover:border-[#5c1223]">
                    <span className="inline-flex min-w-0 items-center gap-2 truncate">
                      {resumeFile ? (
                        <FileText className="h-4 w-4 shrink-0 text-[#5c1223]" aria-hidden="true" />
                      ) : (
                        <Upload className="h-4 w-4 shrink-0 text-[#8a263d]" aria-hidden="true" />
                      )}
                      <span className="truncate">
                        {resumeFile ? resumeFile.name : 'Choose Resume file'}
                      </span>
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="sr-only"
                      onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>

                {/* File upload: Optional Portfolio */}
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]">
                    Portfolio File (Optional, PDF / ZIP)
                  </span>
                  <label className="mt-2 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#5c1223]/30 bg-white/50 px-4 py-3 text-xs text-[#4d0f1d] transition-colors hover:border-[#5c1223]">
                    <span className="inline-flex min-w-0 items-center gap-2 truncate">
                      <Upload className="h-4 w-4 shrink-0 text-[#8a263d]" aria-hidden="true" />
                      <span className="truncate">
                        {portfolioFile ? portfolioFile.name : 'Attach Portfolio (optional)'}
                      </span>
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.zip,.jpg,.jpeg,.png"
                      className="sr-only"
                      onChange={(e) => setPortfolioFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="apply-note"
                    className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#8a263d]"
                  >
                    Cover Note (Optional)
                  </label>
                  <textarea
                    id="apply-note"
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Share a brief note about your work or why IRA Space resonates with you..."
                    className="mt-1.5 w-full resize-none border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/40 focus:border-[#5c1223] focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs text-[#9e1c34]">{error}</p>}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full cursor-pointer rounded-full bg-[#5c1223] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.24em] text-[#fbf4e4] transition-colors hover:bg-[#7d1e33] disabled:opacity-60"
                >
                  {busy ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </motion.div>
  )
}

export function CareersPortal() {
  const [user, setUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<'roles' | 'applications'>('roles')
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null)
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [showAuthCard, setShowAuthCard] = useState(false)
  const { lockScroll, unlockScroll } = useSmoothScroll()

  useEffect(() => {
    if (selectedJob) {
      lockScroll()
      return () => unlockScroll()
    }
    return undefined
  }, [selectedJob, lockScroll, unlockScroll])

  // Subscribe to Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined

    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null
      setUser(nextUser)
      if (!nextUser) setApplications([])
      if (nextUser) setShowAuthCard(false)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  // Load candidate's applications whenever user changes
  useEffect(() => {
    if (!user) return undefined

    const loadApps = async () => {
      const localApps = loadLocalApplications(user.id)
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('job_applications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (!error && data) {
          const remoteApps: JobApplication[] = data.map((row) => ({
            id: row.id as string,
            jobId: row.job_id as string,
            jobTitle: row.job_title as string,
            userId: row.user_id as string,
            userEmail: row.user_email as string,
            candidateName: row.candidate_name as string,
            phone: (row.phone as string) ?? '',
            portfolioUrl: (row.portfolio_url as string) ?? '',
            coverNote: (row.cover_note as string) ?? '',
            resumeFileName: row.resume_file_name as string,
            portfolioFileName: (row.portfolio_file_name as string) ?? undefined,
            resumePath: (row.resume_path as string) ?? undefined,
            portfolioPath: (row.portfolio_path as string) ?? undefined,
            status: (row.status as JobApplication['status']) ?? 'Submitted',
            createdAt: row.created_at as string,
          }))
          setApplications(remoteApps)
          return
        }
      }
      setApplications(localApps)
    }

    void loadApps()
  }, [user])

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut()
    setUser(null)
    setApplications([])
    setActiveTab('roles')
  }

  return (
    <section
      id="careers"
      aria-labelledby="careers-heading"
      className="relative min-h-screen w-full bg-[#f4efe6] px-6 pb-28 pt-28 text-[#4d0f1d] md:px-12 lg:px-16 lg:pt-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header + Candidate Auth Status (top-right aligned) */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#5c1223]/18 pb-10 lg:flex-row lg:items-start">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8a263d]">
              Careers · IRA Space Architects
            </p>
            <h1
              id="careers-heading"
              className="mt-3 font-display text-4xl font-normal leading-[1.04] tracking-tight text-[#4d0f1d] sm:text-5xl md:text-6xl"
            >
              Build spaces with people who care about detail.
            </h1>
            <p className="mt-4 text-sm font-normal leading-relaxed text-[#4d0f1d]/85 sm:text-base">
              Explore our current openings below. Click any role to read the full brief, upload
              your resume &amp; portfolio, and track your application status.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-4 lg:pt-1">
            {user ? (
              <>
                <div className="text-left lg:text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a263d]">
                    Signed In
                  </p>
                  <p className="text-xs font-medium text-[#4d0f1d]">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#5c1223]/30 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5c1223] transition-colors duration-75 hover:bg-[#5c1223] hover:text-[#fbf4e4]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthCard((prev) => !prev)}
                className="cursor-pointer whitespace-nowrap rounded-full border border-[#5c1223] bg-[#5c1223] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#fbf4e4] transition-colors duration-75 hover:bg-[#7d1e33]"
              >
                {showAuthCard ? 'Close' : 'Sign Up / Sign In'}
              </button>
            )}
          </div>
        </div>

        {/* Optional inline Sign Up / Sign In card */}
        <AnimatePresence>
          {!user && showAuthCard && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.1 }}
              className="mt-8 max-w-lg"
            >
              <AuthPanel onSuccess={() => setShowAuthCard(false)} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs: Open Roles vs My Applications */}
        <div className="mt-10 flex items-center gap-8 border-b border-[#5c1223]/15">
          <button
            type="button"
            onClick={() => setActiveTab('roles')}
            className={`cursor-pointer border-b-2 pb-3.5 text-xs font-semibold uppercase tracking-[0.22em] transition-colors duration-75 ${
              activeTab === 'roles'
                ? 'border-[#5c1223] text-[#4d0f1d]'
                : 'border-transparent text-[#4d0f1d]/65 hover:text-[#4d0f1d]'
            }`}
          >
            Open Positions ({JOB_LISTINGS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`cursor-pointer border-b-2 pb-3.5 text-xs font-semibold uppercase tracking-[0.22em] transition-colors duration-75 ${
              activeTab === 'applications'
                ? 'border-[#5c1223] text-[#4d0f1d]'
                : 'border-transparent text-[#4d0f1d]/65 hover:text-[#4d0f1d]'
            }`}
          >
            Track Applications {user ? `(${applications.length})` : ''}
          </button>
        </div>

        {/* Tab Panel: Open Roles */}
        {activeTab === 'roles' && (
          <div className="divide-y divide-[#5c1223]/15 border-b border-[#5c1223]/15">
            {JOB_LISTINGS.map((job) => {
              const applied = applications.some((a) => a.jobId === job.id)
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="group grid w-full cursor-pointer grid-cols-1 items-center gap-4 py-7 text-left transition-colors duration-75 hover:bg-[#5c1223]/[0.04] md:grid-cols-12 md:gap-8 md:px-3"
                >
                  <div className="md:col-span-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8a263d]">
                        {job.department}
                      </span>
                      {applied && (
                        <span className="rounded-full bg-[#2f6f4e]/12 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#1d4f35]">
                          Applied
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl font-normal tracking-tight text-[#4d0f1d] transition-colors duration-75 group-hover:text-[#8a263d] sm:text-3xl">
                      {job.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#4d0f1d]/82 md:col-span-5">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#8a263d]" aria-hidden="true" />
                      {job.location}
                    </span>
                    <span>{job.experience}</span>
                    <span>{job.compensation}</span>
                  </div>

                  <div className="flex items-center justify-start md:col-span-2 md:justify-end">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] text-[#5c1223]">
                      <span>View Role</span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Tab Panel: Application Tracker */}
        {activeTab === 'applications' && (
          <div className="py-10">
            {!user ? (
              <div className="max-w-lg">
                <AuthPanel />
              </div>
            ) : applications.length === 0 ? (
              <div className="rounded-2xl border border-[#5c1223]/15 bg-[#f8f3eb] p-10 text-center">
                <h2 className="font-display text-3xl font-light text-[#4d0f1d]">
                  No applications yet
                </h2>
                <p className="mt-2 text-sm font-light text-[#5c1223]/75">
                  Browse our open positions and apply to track your status here.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('roles')}
                  className="mt-6 cursor-pointer rounded-full bg-[#5c1223] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.22em] text-[#fbf4e4] hover:bg-[#7d1e33]"
                >
                  View Open Positions
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app) => {
                  const matchingJob = JOB_LISTINGS.find((j) => j.id === app.jobId)
                  return (
                    <div
                      key={app.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#5c1223]/18 bg-[#f8f3eb] p-6 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-display text-2xl font-light text-[#4d0f1d]">
                            {app.jobTitle}
                          </h3>
                          <StatusBadge status={app.status} />
                        </div>
                        <p className="mt-1.5 text-xs text-[#5c1223]/70">
                          Resume: {app.resumeFileName}
                          {app.portfolioFileName ? ` · Portfolio: ${app.portfolioFileName}` : ''}
                        </p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#8a263d]/80">
                          Submitted{' '}
                          {new Date(app.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>

                      {matchingJob && (
                        <button
                          type="button"
                          onClick={() => setSelectedJob(matchingJob)}
                          className="inline-flex cursor-pointer items-center gap-1.5 border-b border-[#5c1223]/40 pb-1 text-xs uppercase tracking-[0.2em] text-[#5c1223] hover:opacity-75"
                        >
                          <span>View Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
        {/* Subtle link to Admin Pipeline */}
        <div className="mt-12 flex justify-end border-t border-[#5c1223]/12 pt-6">
          <Link
            to="/careers/admin"
            className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8a263d]/75 transition-colors hover:text-[#4d0f1d]"
          >
            Admin Pipeline →
          </Link>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {selectedJob && (
            <JobReaderModal
              job={selectedJob}
              user={user}
              existingApp={applications.find((a) => a.jobId === selectedJob.id)}
              onClose={() => setSelectedJob(null)}
              onApplicationSubmitted={(app) => {
                setApplications((prev) => [app, ...prev])
              }}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  )
}
