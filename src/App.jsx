import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import HeroSection from './components/HeroSection.jsx'
import './App.css'

const LiveInfoBar = lazy(() => import('./components/LiveInfoBar.jsx'))
const EnergiSection = lazy(() => import('./components/EnergiSection.jsx'))
const LingkunganSection = lazy(() => import('./components/LingkunganSection.jsx'))
const SimulatorSection = lazy(() => import('./components/SimulatorSection.jsx'))
const PengetahuanSection = lazy(() => import('./components/PengetahuanSection.jsx'))

function DeferredSection({ id, Component }) {
  const anchorRef = useRef(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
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
  }, [])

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

  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="live-info-loading" aria-hidden="true" />}>
        <LiveInfoBar onWeather={setWeather} />
      </Suspense>
      <main id="utama">
        <HeroSection weatherCode={weather?.weather_code} />
        <DeferredSection id="energi" Component={EnergiSection} />
        <DeferredSection id="lingkungan" Component={LingkunganSection} />
        <DeferredSection id="simulator" Component={SimulatorSection} />
        <DeferredSection id="pengetahuan" Component={PengetahuanSection} />
      </main>
    </>
  )
}

export default App
