const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=40.35&longitude=27.97&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=kmh&timezone=Europe%2FIstanbul'

function condition(code) {
  if (code === 0) return 'Açık'
  if (code <= 3) return ['Açık', 'Az bulutlu', 'Parçalı bulutlu', 'Kapalı'][code]
  if (code <= 48) return 'Sisli'
  if (code <= 57) return 'Çisenti'
  if (code <= 67) return 'Yağmurlu'
  if (code <= 77 || code === 85 || code === 86) return 'Karlı'
  if (code <= 82) return 'Sağanak'
  return 'Gök gürültülü sağanak'
}

async function currentWeather() {
  try {
    const response = await fetch(endpoint, { next: { revalidate: 600 }, signal: AbortSignal.timeout(4500) })
    if (!response.ok) return null
    const { current } = await response.json()
    if (![current?.temperature_2m, current?.weather_code, current?.wind_speed_10m].every(Number.isFinite)) return null
    return current
  } catch {
    return null
  }
}

const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })

export default async function Weather() {
  const weather = await currentWeather()
  return (
    <section id="hava-durumu" className="card campus-card" aria-labelledby="weather-title">
      <h2 id="weather-title">Bandırma, Balıkesir</h2>
      {weather ? (
        <>
          <p className="temperature">{number.format(weather.temperature_2m)} °C</p>
          <p>{condition(weather.weather_code)}</p>
          <p className="wind">Rüzgâr hızı <strong>{number.format(weather.wind_speed_10m)} km/sa</strong></p>
        </>
      ) : <p>Hava durumu ve rüzgâr bilgisi şu anda alınamıyor.</p>}
      <a className="campus-link" href="https://open-meteo.com/">Veri kaynağı · Open-Meteo</a>
    </section>
  )
}
