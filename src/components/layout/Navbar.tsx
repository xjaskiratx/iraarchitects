import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useSmoothScroll } from '@/components/layout/smoothScrollContext'

const NAV_LINKS = [
  { href: '#rooms', label: 'Rooms' },
  { href: '#projects', label: 'Projects' },
  { href: '#services', label: 'Services' },
  { href: '#contact', label: 'Contact' },
]

export function Navbar() {
  const [visible, setVisible] = useState(true)
  const lastScrollYRef = useRef(0)
  const { scrollTo } = useSmoothScroll()

  useEffect(() => {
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
  }, [])

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    scrollTo(href)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 flex w-full items-center justify-end px-6 py-4 text-[var(--arch-ivory)] transition-transform duration-300 ease-out will-change-transform md:px-12 md:py-5 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Frosted backdrop with softly masked bottom edge (keeps text crisp) */}
      <div
        aria-hidden="true"
        className="nav-bottom-mask pointer-events-none absolute inset-x-0 -bottom-5 top-0 bg-gradient-to-b from-black/45 via-black/25 to-transparent backdrop-blur-md"
      />
      <nav
        aria-label="Primary"
        className="relative z-10 flex items-center gap-6 text-sm font-semibold uppercase tracking-[0.16em] md:gap-9 md:text-[15px]"
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={(e) => handleNavClick(e, link.href)}
            className="transition-opacity hover:opacity-70"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
