import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const NAV_LINKS = [
  { to: '/rooms', label: 'Rooms' },
  { to: '/projects', label: 'Projects' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const [visible, setVisible] = useState(true)
  const lastScrollYRef = useRef(0)
  const { pathname } = useLocation()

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
      className={`fixed inset-x-0 top-0 z-40 flex w-full items-center justify-between px-6 py-4 text-[var(--arch-ivory)] transition-transform duration-300 ease-out will-change-transform md:px-12 md:py-5 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Frosted backdrop with softly masked bottom edge (keeps text crisp) */}
      <div
        aria-hidden="true"
        className="nav-bottom-mask pointer-events-none absolute inset-x-0 -bottom-5 top-0 bg-gradient-to-b from-black/55 via-black/30 to-transparent backdrop-blur-md"
      />
      <Link
        to="/"
        className="relative z-10 text-xs font-medium uppercase tracking-[0.26em] text-[var(--arch-ivory)]/90 transition-opacity hover:opacity-70"
      >
        IRA Space
      </Link>
      <nav
        aria-label="Primary"
        className="relative z-10 flex items-center gap-6 text-sm font-semibold uppercase tracking-[0.16em] md:gap-9 md:text-[15px]"
      >
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.to
          return (
            <Link
              key={link.to}
              to={link.to}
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
