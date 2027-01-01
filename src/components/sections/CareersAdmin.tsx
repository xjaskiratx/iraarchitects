import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import {
  ArrowLeft,
  Download,
  ExternalLink,
  LogOut,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { JOB_LISTINGS } from '@/data/careersData'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Shortlisted' | 'Rejected'

interface AdminApplication {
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
  status: ApplicationStatus
  adminNotes: string
  createdAt: string
}

const LOCAL_APPS_KEY = 'ira_job_applications_v1'
const STATUS_OPTIONS: ApplicationStatus[] = ['Submitted', 'Under Review', 'Shortlisted', 'Rejected']

const CONFIGURED_ADMIN_EMAILS = (
  (import.meta.env.VITE_CAREERS_ADMIN_EMAILS as string | undefined) ?? ''
)
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)

function isAdminUser(user: User | null): boolean {
  if (!user) return false
  const appMetaRole = (user.app_metadata as { role?: string } | undefined)?.role
  if (appMetaRole === 'admin') return true
  if (CONFIGURED_ADMIN_EMAILS.length > 0 && user.email) {
    return CONFIGURED_ADMIN_EMAILS.includes(user.email.toLowerCase())
  }
  return false
}

function loadAllLocalApplications(): AdminApplication[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_APPS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Partial<AdminApplication>[]
    return parsed.map((item) => ({
      id: item.id ?? `app-${Date.now()}`,
      jobId: item.jobId ?? '',
      jobTitle: item.jobTitle ?? 'Unknown Role',
      userId: item.userId ?? '',
      userEmail: item.userEmail ?? '',
      candidateName: item.candidateName ?? 'Unnamed Candidate',
      phone: item.phone ?? '',
      portfolioUrl: item.portfolioUrl ?? '',
      coverNote: item.coverNote ?? '',
      resumeFileName: item.resumeFileName ?? '—',
      portfolioFileName: item.portfolioFileName,
      resumePath: item.resumePath,
      portfolioPath: item.portfolioPath,
      status: (item.status as ApplicationStatus) ?? 'Submitted',
      adminNotes: item.adminNotes ?? '',
      createdAt: item.createdAt ?? new Date().toISOString(),
    }))
  } catch {
    return []
  }
}

function saveAllLocalApplications(apps: AdminApplication[]) {
  try {
    window.localStorage.setItem(LOCAL_APPS_KEY, JSON.stringify(apps))
  } catch {
    // Ignore storage errors
  }
}

function statusPillClasses(status: ApplicationStatus): string {
  switch (status) {
    case 'Shortlisted':
      return 'border-[#2f6f4e]/40 bg-[#2f6f4e]/12 text-[#1d4f35]'
    case 'Under Review':
      return 'border-[#b8793b]/45 bg-[#b8793b]/15 text-[#734517]'
    case 'Rejected':
      return 'border-[#9e1c34]/35 bg-[#9e1c34]/10 text-[#8a192e]'
    default:
      return 'border-[#5c1223]/30 bg-[#5c1223]/8 text-[#5c1223]'
  }
}

export function CareersAdmin() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured || !supabase)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authBusy, setAuthBusy] = useState(false)

  const [apps, setApps] = useState<AdminApplication[]>([])
  const [source, setSource] = useState<'supabase' | 'local'>('local')
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All')
  const [roleFilter, setRoleFilter] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const hasAdminAccess = isAdminUser(user)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined

    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setAuthReady(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthReady(true)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user || !hasAdminAccess) return

    const load = async () => {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('job_applications')
          .select('*')
          .order('created_at', { ascending: false })

        if (!error && data) {
          setSource('supabase')
          setApps(
            data.map((row) => ({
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
              status: ((row.status as ApplicationStatus) ?? 'Submitted'),
              adminNotes: (row.admin_notes as string) ?? '',
              createdAt: row.created_at as string,
            }))
          )
          return
        }
      }

      setSource('local')
      setApps(loadAllLocalApplications())
    }

    void load()
  }, [user, hasAdminAccess])

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return apps.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false
      if (roleFilter !== 'All' && a.jobId !== roleFilter) return false
      if (q) {
        const haystack = `${a.candidateName} ${a.userEmail} ${a.phone} ${a.jobTitle}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [apps, statusFilter, roleFilter, searchQuery])

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      All: apps.length,
      Submitted: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Rejected: 0,
    }
    apps.forEach((a) => {
      map[a.status] = (map[a.status] ?? 0) + 1
    })
    return map
  }, [apps])

  const selectedApp = apps.find((a) => a.id === selectedId) ?? filteredApps[0] ?? null

  const flash = (msg: string) => {
    setFeedback(msg)
    window.setTimeout(() => setFeedback((curr) => (curr === msg ? null : curr)), 2500)
  }

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAuthError(null)
    if (!supabase) {
      setAuthError('Supabase is not configured.')
      return
    }
    setAuthBusy(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setAuthBusy(false)
    if (error) setAuthError(error.message)
  }

  const handleGoogleSignIn = async () => {
    setAuthError(null)
    if (!supabase) {
      setAuthError('Supabase is not configured.')
      return
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/careers/admin` },
    })
    if (error) setAuthError(error.message)
  }

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut()
    setUser(null)
    setApps([])
    setSelectedId(null)
  }

  const updateApplication = async (
    id: string,
    patch: { status?: ApplicationStatus; adminNotes?: string }
  ) => {
    const nextApps = apps.map((a) => (a.id === id ? { ...a, ...patch } : a))
    setApps(nextApps)

    if (source === 'supabase' && supabase) {
      const dbPatch: Record<string, string> = {}
      if (patch.status !== undefined) dbPatch.status = patch.status
      if (patch.adminNotes !== undefined) dbPatch.admin_notes = patch.adminNotes

      const { error } = await supabase.from('job_applications').update(dbPatch).eq('id', id)
      if (error) {
        flash(`Save failed: ${error.message}`)
        return
      }
      flash('Saved to Supabase.')
    } else {
      saveAllLocalApplications(nextApps)
      flash('Saved locally.')
    }
  }

  const handleDelete = async (id: string) => {
    const nextApps = apps.filter((a) => a.id !== id)
    setApps(nextApps)
    if (selectedId === id) setSelectedId(null)

    if (source === 'supabase' && supabase) {
      const { error } = await supabase.from('job_applications').delete().eq('id', id)
      if (error) {
        flash(`Delete failed: ${error.message}`)
        return
      }
      flash('Application deleted.')
    } else {
      saveAllLocalApplications(nextApps)
      flash('Application removed locally.')
    }
  }

  const handleDownloadFile = async (path?: string) => {
    if (!path || !supabase) return
    const { data, error } = await supabase.storage
      .from('career-applications')
      .createSignedUrl(path, 60)
    if (error || !data?.signedUrl) {
      flash('Could not generate file link.')
      return
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  if (!authReady) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-[#f4efe6] px-6 text-[#4d0f1d]">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#8a263d]">
          Loading admin console…
        </p>
      </section>
    )
  }

  // Gate 1: Not signed in
  if (!user) {
    return (
      <section className="flex min-h-screen w-full items-center justify-center bg-[#f4efe6] px-6 pb-20 pt-28 text-[#4d0f1d]">
        <div className="w-full max-w-md rounded-2xl border border-[#5c1223]/20 bg-[#f8f3eb] p-8 shadow-sm">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a263d]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Careers Admin Pipeline</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-normal text-[#4d0f1d]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-xs font-normal leading-relaxed text-[#4d0f1d]/78">
            Authorized studio administrators only. Sign in with your admin Supabase account to
            review applications and update hiring statuses.
          </p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#5c1223]/25 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#181715] transition-colors hover:border-[#5c1223]"
          >
            <span>Continue with Google</span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#5c1223]/15" aria-hidden="true" />
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#5c1223]/55">Or email</span>
            <span className="h-px flex-1 bg-[#5c1223]/15" aria-hidden="true" />
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a263d]"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] focus:border-[#5c1223] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pw"
                className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a263d]"
              >
                Password
              </label>
              <input
                id="admin-pw"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border-0 border-b border-[#5c1223]/30 bg-transparent pb-2 text-sm text-[#4d0f1d] focus:border-[#5c1223] focus:outline-none"
              />
            </div>

            {authError && <p className="text-xs text-[#9e1c34]">{authError}</p>}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full cursor-pointer rounded-full bg-[#5c1223] px-6 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#fbf4e4] hover:bg-[#7d1e33] disabled:opacity-60"
            >
              {authBusy ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <Link
            to="/careers"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#8a263d] hover:text-[#4d0f1d]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Careers</span>
          </Link>
        </div>
      </section>
    )
  }

  // Gate 2: Signed in, but not an authorized admin
  if (!hasAdminAccess) {
    return (
      <section className="flex min-h-screen w-full items-center justify-center bg-[#f4efe6] px-6 pb-20 pt-28 text-[#4d0f1d]">
        <div className="w-full max-w-md rounded-2xl border border-[#5c1223]/20 bg-[#f8f3eb] p-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a263d]">
            Access Restricted
          </p>
          <h1 className="mt-3 font-display text-3xl font-normal text-[#4d0f1d]">
            Admin access required
          </h1>
          <p className="mt-3 text-sm font-normal leading-relaxed text-[#4d0f1d]/82">
            Signed in as <strong>{user.email}</strong>, which does not have admin privileges yet.
            Assign <code className="rounded bg-[#5c1223]/10 px-1.5 py-0.5 text-xs">role: &quot;admin&quot;</code>{' '}
            in Supabase <code>app_metadata</code> or set <code>VITE_CAREERS_ADMIN_EMAILS</code>.
          </p>
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleSignOut}
              className="cursor-pointer rounded-full bg-[#5c1223] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#fbf4e4] hover:bg-[#7d1e33]"
            >
              Sign Out
            </button>
            <Link
              to="/careers"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5c1223] hover:opacity-75"
            >
              Careers Page
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen w-full bg-[#f4efe6] px-6 pb-28 pt-28 text-[#4d0f1d] md:px-12 lg:px-16">
      <div className="mx-auto max-w-7xl">
        {/* Top bar */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#5c1223]/18 pb-8 lg:flex-row lg:items-end">
          <div>
            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8a263d] hover:text-[#4d0f1d]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Careers Portal</span>
            </Link>
            <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-[#4d0f1d] sm:text-5xl">
              Application Pipeline
            </h1>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.22em] text-[#4d0f1d]/70">
              Source: {source === 'supabase' ? 'Supabase Database' : 'Local Fallback Storage'}
              {feedback ? ` · ${feedback}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a263d]">
                Admin
              </p>
              <p className="text-xs font-medium text-[#4d0f1d]">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#5c1223]/30 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5c1223] hover:bg-[#5c1223] hover:text-[#fbf4e4]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Summary metric pills */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {(['All', ...STATUS_OPTIONS] as const).map((status) => {
            const active = statusFilter === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors duration-75 ${
                  active
                    ? 'border-[#5c1223] bg-[#5c1223] text-[#fbf4e4]'
                    : 'border-[#5c1223]/18 bg-[#f8f3eb] text-[#4d0f1d] hover:border-[#5c1223]/45'
                }`}
              >
                <p
                  className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${
                    active ? 'text-[#f0c574]' : 'text-[#8a263d]'
                  }`}
                >
                  {status}
                </p>
                <p className="mt-1 font-display text-3xl font-normal">{counts[status] ?? 0}</p>
              </button>
            )
          })}
        </div>

        {/* Search & Role filter */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a263d]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate name, email, phone, or role..."
              className="w-full rounded-full border border-[#5c1223]/25 bg-white/70 py-2.5 pl-10 pr-4 text-xs text-[#4d0f1d] placeholder:text-[#5c1223]/45 focus:border-[#5c1223] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="cursor-pointer rounded-full border border-[#5c1223]/25 bg-white/70 px-4 py-2.5 text-xs font-medium text-[#4d0f1d] focus:border-[#5c1223] focus:outline-none"
          >
            <option value="All">All Roles</option>
            {JOB_LISTINGS.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>

        {/* Main Split: List + Review Detail */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Candidate List */}
          <div className="space-y-3 lg:col-span-5">
            {filteredApps.length === 0 ? (
              <div className="rounded-2xl border border-[#5c1223]/15 bg-[#f8f3eb] p-8 text-center text-sm text-[#4d0f1d]/75">
                No matching applications found.
              </div>
            ) : (
              filteredApps.map((app) => {
                const isSelected = selectedApp?.id === app.id
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedId(app.id)}
                    className={`w-full cursor-pointer rounded-xl border p-5 text-left transition-colors duration-75 ${
                      isSelected
                        ? 'border-[#5c1223] bg-white shadow-sm'
                        : 'border-[#5c1223]/15 bg-[#f8f3eb] hover:border-[#5c1223]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-display text-2xl font-normal text-[#4d0f1d]">
                          {app.candidateName}
                        </p>
                        <p className="truncate text-xs font-medium text-[#8a263d]">
                          {app.jobTitle}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] ${statusPillClasses(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </div>
                    <p className="mt-2 truncate text-xs text-[#4d0f1d]/70">
                      {app.userEmail} ·{' '}
                      {new Date(app.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </button>
                )
              })
            )}
          </div>

          {/* Right: Application Review Panel */}
          <div className="lg:col-span-7">
            {selectedApp ? (
              <div className="rounded-2xl border border-[#5c1223]/20 bg-[#f8f3eb] p-7">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#5c1223]/15 pb-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8a263d]">
                      {selectedApp.jobTitle}
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-normal text-[#4d0f1d]">
                      {selectedApp.candidateName}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-[#4d0f1d]/80">
                      {selectedApp.userEmail}
                      {selectedApp.phone ? ` · ${selectedApp.phone}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleDelete(selectedApp.id)}
                    aria-label="Delete application"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#9e1c34]/30 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9e1c34] hover:bg-[#9e1c34] hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Status pipeline selector */}
                <div className="mt-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a263d]">
                    Update Pipeline Stage
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {STATUS_OPTIONS.map((st) => {
                      const active = selectedApp.status === st
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => void updateApplication(selectedApp.id, { status: st })}
                          className={`cursor-pointer rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors duration-75 ${
                            active
                              ? 'border-[#5c1223] bg-[#5c1223] text-[#fbf4e4]'
                              : 'border-[#5c1223]/25 bg-white/70 text-[#4d0f1d] hover:border-[#5c1223]'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Files & links */}
                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#5c1223]/15 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a263d]">
                      Resume / CV
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-xs font-medium text-[#4d0f1d]">
                      <span className="truncate">{selectedApp.resumeFileName}</span>
                      {selectedApp.resumePath && (
                        <button
                          type="button"
                          onClick={() => void handleDownloadFile(selectedApp.resumePath)}
                          className="inline-flex cursor-pointer items-center gap-1 text-[#8a263d] hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a263d]">
                      Portfolio
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-medium text-[#4d0f1d]">
                      {selectedApp.portfolioFileName ? (
                        <>
                          <span className="truncate">{selectedApp.portfolioFileName}</span>
                          {selectedApp.portfolioPath && (
                            <button
                              type="button"
                              onClick={() => void handleDownloadFile(selectedApp.portfolioPath)}
                              className="inline-flex cursor-pointer items-center gap-1 text-[#8a263d] hover:underline"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Open</span>
                            </button>
                          )}
                        </>
                      ) : selectedApp.portfolioUrl ? (
                        <a
                          href={selectedApp.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#8a263d] hover:underline"
                        >
                          <span>View Link</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[#4d0f1d]/55">Not provided</span>
                      )}
                    </div>
                  </div>
                </div>

                {selectedApp.coverNote && (
                  <div className="mt-6 border-t border-[#5c1223]/15 pt-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a263d]">
                      Cover Note
                    </p>
                    <p className="mt-2 text-sm font-normal leading-relaxed text-[#4d0f1d]/88">
                      {selectedApp.coverNote}
                    </p>
                  </div>
                )}

                {/* Internal reviewer notes */}
                <div className="mt-6 border-t border-[#5c1223]/15 pt-5">
                  <label
                    htmlFor="admin-notes"
                    className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a263d]"
                  >
                    Internal Studio Notes
                  </label>
                  <textarea
                    id="admin-notes"
                    rows={3}
                    value={selectedApp.adminNotes}
                    onChange={(e) => {
                      const val = e.target.value
                      setApps((prev) =>
                        prev.map((a) => (a.id === selectedApp.id ? { ...a, adminNotes: val } : a))
                      )
                    }}
                    onBlur={(e) =>
                      void updateApplication(selectedApp.id, { adminNotes: e.target.value })
                    }
                    placeholder="Add interview feedback, salary notes, or next steps (saves on blur)..."
                    className="mt-2 w-full resize-none rounded-xl border border-[#5c1223]/25 bg-white/75 p-3 text-sm text-[#4d0f1d] placeholder:text-[#5c1223]/45 focus:border-[#5c1223] focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-dashed border-[#5c1223]/25 bg-[#f8f3eb]/60 p-8 text-sm text-[#4d0f1d]/65">
                Select an application on the left to review and update its stage.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
