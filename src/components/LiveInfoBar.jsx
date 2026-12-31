import EarthquakeAlert from './EarthquakeAlert.jsx'
import WeatherWidget from './WeatherWidget.jsx'

export default function LiveInfoBar({ onWeather }) {
  return (
    <section className="live-info-bar" aria-label="Informasi cuaca dan gempa terkini">
      <div className="container live-info-inner">
        <EarthquakeAlert />
        <WeatherWidget onWeather={onWeather} />
      </div>
    </section>
  )
}
