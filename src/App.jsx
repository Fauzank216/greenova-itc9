import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import Navbar from './components/Navbar.jsx'
import HeroSection from './components/HeroSection.jsx'
import EnergiSection from './components/EnergiSection.jsx'
import LingkunganSection from './components/LingkunganSection.jsx'
import SimulatorSection from './components/SimulatorSection.jsx'
import PengetahuanSection from './components/PengetahuanSection.jsx'
import './App.css'

function App() {

  return (
    <> 
     <Navbar />
      <main id="utama">
        <HeroSection />
        <EnergiSection />
        <LingkunganSection />
        <SimulatorSection />
        <PengetahuanSection />
      </main>
    </>
  )
}

export default App
