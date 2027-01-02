import logoEco from '../assets/logo.png'
import { useEffect } from 'react'

function currentWibTheme() {
  const hour = Number(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(new Date()))

  return hour >= 18 || hour < 6 ? 'dark' : 'light'
}

export default function Navbar({ onNavigate }) {
  const onLinkClick = (event) => {
    const link = event.target.closest('a')
    if (!link || !onNavigate || !['energi', 'lingkungan', 'simulator', 'pengetahuan'].includes(link.hash.slice(1))) return
    event.preventDefault()
    onNavigate(link.hash.slice(1))
  }

  useEffect(() => {
    const root = document.documentElement
    const navbar = document.querySelector('.navbar')
    const themeButton = navbar?.querySelector('.theme-toggle')
    const menu = navbar?.querySelector('.nav-links')
    const menuButton = navbar?.querySelector('.menu-toggle')
    const links = [...(menu?.querySelectorAll('a') ?? [])]
    if (!navbar || !themeButton || !menu || !menuButton) return undefined

    const setTheme = (theme) => {
      root.dataset.theme = theme
      themeButton.setAttribute('aria-label', theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap')
      themeButton.setAttribute('aria-pressed', String(theme === 'dark'))
      document.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }))
    }

    setTheme(localStorage.getItem('greenova-theme') || currentWibTheme())

    const onThemeClick = () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
      localStorage.setItem('greenova-theme', next)
      setTheme(next)
    }

    const setMenu = (open) => {
      menu.classList.toggle('is-open', open)
      menuButton.setAttribute('aria-expanded', String(open))
      menuButton.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu')
    }

    const onMenuClick = () => setMenu(!menu.classList.contains('is-open'))
    const onNavClick = (event) => {
      const link = event.target.closest('a')
      if (link) setMenu(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenu(false)
    }
    const onScroll = () => navbar.classList.toggle('is-scrolled', window.scrollY > 8)

    themeButton.addEventListener('click', onThemeClick)
    menuButton.addEventListener('click', onMenuClick)
    menu.addEventListener('click', onNavClick)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    const marker = menu.querySelector('.nav-marker')
    const activate = (id) => {
      let activeLink = null
      links.forEach((link) => {
        const active = link.hash === `#${id}`
        link.setAttribute('aria-current', active ? 'location' : 'false')
        if (active) activeLink = link
      })
      if (!marker) return
      if (!activeLink) {
        marker.style.opacity = '0'
        return
      }
      marker.style.transform = `translateX(${activeLink.offsetLeft + 16}px) scaleX(${(activeLink.offsetWidth - 32) / 100})`
      marker.style.opacity = '1'
    }

    const sections = [...document.querySelectorAll('#beranda, [data-nav]')]
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          entries.filter((entry) => entry.isIntersecting).forEach((entry) => activate(entry.target.id))
        }, { rootMargin: '-40% 0px -55% 0px' })
      : null
    sections.forEach((section) => observer?.observe(section))

    return () => {
      observer?.disconnect()
      themeButton.removeEventListener('click', onThemeClick)
      menuButton.removeEventListener('click', onMenuClick)
      menu.removeEventListener('click', onNavClick)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <header className="navbar">
      <nav className="container navbar-inner" aria-label="Navigasi utama">
        <a className="brand" href="#beranda">
          <img src={logoEco} alt="" aria-hidden="true" />
          GREENOVA
        </a>
        <div className="nav-links" id="menu-utama" onClick={onLinkClick}>
          <a href="#energi">Energi</a>
          <a href="#lingkungan">Lingkungan</a>
          <a href="#simulator">Simulator</a>
          <a href="#pengetahuan">Pengetahuan</a>
          <span className="nav-marker" aria-hidden="true" />
        </div>
        <button className="icon-button theme-toggle" type="button" aria-label="Aktifkan mode gelap" aria-pressed="false">
          <svg className="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          <svg className="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
        </button>
        <button className="icon-button menu-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="menu-utama">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
        </button>
      </nav>
    </header>
  )
}
