import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import HeroSection from './components/HeroSection.jsx'
import './App.css'

const LiveInfoBar = lazy(() => import('./components/LiveInfoBar.jsx'))
const EnergiSection = lazy(() => import('./components/EnergiSection.jsx'))
const LingkunganSection = lazy(() => import('./components/LingkunganSection.jsx'))
const SimulatorSection = lazy(() => import('./components/SimulatorSection.jsx'))
const PengetahuanSection = lazy(() => import('./components/PengetahuanSection.jsx'))

function cancelOngoingScroll() {
  const rootStyle = document.documentElement.style
  const previousBehavior = rootStyle.scrollBehavior
  rootStyle.scrollBehavior = 'auto'
  window.scrollTo(window.scrollX, window.scrollY)
  rootStyle.scrollBehavior = previousBehavior
}

function scrollAfterLayoutSettles(id, isCurrentNavigation) {
  let lastTop = null
  let stableFrames = 0
  const checkLayout = () => {
    if (!isCurrentNavigation()) return
    const target = document.getElementById(id)
    if (!target) {
      requestAnimationFrame(checkLayout)
      return
    }
    const top = target.getBoundingClientRect().top
    stableFrames = lastTop !== null && Math.abs(top - lastTop) < 0.5 ? stableFrames + 1 : 0
    if (stableFrames >= 4) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    lastTop = top
    requestAnimationFrame(checkLayout)
  }
  requestAnimationFrame(checkLayout)
}

function DeferredSection({ id, Component, forceLoad = false }) {
  const anchorRef = useRef(null)
  const [shouldLoad, setShouldLoad] = useState(forceLoad)

  useEffect(() => {
    if (forceLoad) {
      setShouldLoad(true)
      return undefined
    }
    const anchor = anchorRef.current
    if (!anchor) return undefined
    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true)
      return undefined
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      setShouldLoad(true)
      observer.disconnect()
    }, { rootMargin: '800px 0px' })
    observer.observe(anchor)
    return () => observer.disconnect()
  }, [forceLoad])

  return (
    <div className="deferred-section" id={id} data-nav ref={anchorRef} aria-busy={!shouldLoad}>
      {shouldLoad ? (
        <Suspense fallback={<div className="deferred-placeholder" aria-hidden="true" />}>
          <Component />
        </Suspense>
      ) : (
        <div className="deferred-placeholder" aria-hidden="true" />
      )}
    </div>
  )
}

function useScrollAnimations() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let cancelled = false
    let observer
    let refreshFrame = 0
    const animations = []
    const root = document.querySelector('#utama')

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, triggerModule]) => {
      if (cancelled || !root) return
      const gsap = gsapModule.gsap
      const { ScrollTrigger } = triggerModule
      gsap.registerPlugin(ScrollTrigger)

      const animateReveals = () => {
        root.querySelectorAll('.reveal:not([data-gsap-ready])').forEach((element) => {
          element.dataset.gsapReady = 'true'
          animations.push(gsap.fromTo(element,
            { autoAlpha: 0, y: 28 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.72,
              ease: 'power3.out',
              clearProps: 'transform,visibility',
              scrollTrigger: { trigger: element, start: 'top 88%', once: true },
            },
          ))
        })
        if (!refreshFrame) {
          refreshFrame = requestAnimationFrame(() => {
            refreshFrame = 0
            ScrollTrigger.refresh()
          })
        }
      }

      animateReveals()
      observer = new MutationObserver(animateReveals)
      observer.observe(root, { childList: true, subtree: true })
    }).catch((error) => {
      console.error('GSAP scroll animation could not initialize.', error)
    })

    return () => {
      cancelled = true
      observer?.disconnect()
      if (refreshFrame) cancelAnimationFrame(refreshFrame)
      animations.forEach((animation) => {
        animation.scrollTrigger?.kill()
        animation.kill()
      })
    }
  }, [])
}

function App() {
  useScrollAnimations()
  const [weather, setWeather] = useState(null)
  const [loadedThrough, setLoadedThrough] = useState(-1)
  const navigationToken = useRef(0)
  const navigateToSection = useCallback((id) => {
    const sectionLoaders = {
      energi: () => import('./components/EnergiSection.jsx'),
      lingkungan: () => import('./components/LingkunganSection.jsx'),
      simulator: () => import('./components/SimulatorSection.jsx'),
      pengetahuan: () => import('./components/PengetahuanSection.jsx'),
    }
    const ids = Object.keys(sectionLoaders)
    const destinationIndex = ids.indexOf(id)
    if (destinationIndex < 0) return

    cancelOngoingScroll()
    const token = ++navigationToken.current
    setLoadedThrough((current) => Math.max(current, destinationIndex))
    Promise.allSettled(ids.slice(0, destinationIndex + 1).map((sectionId) => sectionLoaders[sectionId]())).then(() => {
      if (token !== navigationToken.current) return
      if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
      scrollAfterLayoutSettles(id, () => token === navigationToken.current)
    })
  }, [])
  return (
    <>
      <Navbar onNavigate={navigateToSection} />
      <Suspense fallback={<div className="live-info-loading" aria-hidden="true" />}>
        <LiveInfoBar onWeather={setWeather} />
      </Suspense>
      <main id="utama">
        <HeroSection weatherCode={weather?.weather_code} />
        <DeferredSection id="energi" Component={EnergiSection} forceLoad={loadedThrough >= 0} />
        <DeferredSection id="lingkungan" Component={LingkunganSection} forceLoad={loadedThrough >= 1} />
        <DeferredSection id="simulator" Component={SimulatorSection} forceLoad={loadedThrough >= 2} />
        <DeferredSection id="pengetahuan" Component={PengetahuanSection} forceLoad={loadedThrough >= 3} />
      </main>
    </>
  )
}

export default App
