import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

const NAV_LINKS = [
  { to: '/projects', label: 'Projects' },
  { to: '/services', label: 'Services' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const [visible, setVisible] = useState(true)
  const lastScrollYRef = useRef(0)
  const { pathname } = useLocation()
  const { scrollTo } = useSmoothScroll()

  const handleNavClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    scrollTo(document.documentElement, { duration: 0 })
  }

  useEffect(() => {
    setVisible(true)
    lastScrollYRef.current = window.scrollY

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY)
      const delta = currentY - lastScrollYRef.current

      if (currentY <= 60) {
        setVisible(true)
        lastScrollYRef.current = currentY
        return
      }

      if (delta > 6) {
        setVisible(false)
        lastScrollYRef.current = currentY
      } else if (delta < -6) {
        setVisible(true)
        lastScrollYRef.current = currentY
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [pathname])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 flex w-full items-center justify-between px-6 py-5 text-[var(--arch-ivory)] transition-transform duration-300 ease-out will-change-transform md:px-12 lg:px-16 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Frosted backdrop strictly aligned to header bounds for equal top/bottom spacing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border-b border-white/10 bg-black/45 backdrop-blur-md"
      />
      <Link
        to="/"
        onClick={handleNavClick}
        className="relative z-10 shrink-0 text-xs font-medium uppercase leading-none tracking-[0.28em] text-[var(--arch-ivory)]/90 transition-opacity hover:opacity-70"
      >
        IRA Space
      </Link>
      <nav
        aria-label="Primary"
        className="relative z-10 flex items-center gap-6 text-[11px] font-medium uppercase leading-none tracking-[0.2em] sm:gap-8 md:gap-10 md:text-xs lg:gap-12"
      >
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.to
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={handleNavClick}
              className={`transition-opacity hover:opacity-70 ${
                isActive ? 'text-[#e2b076]' : ''
              }`}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
