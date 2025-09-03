import { useState } from 'react'

const weatherMapping = {
  0: { text: 'Clear sky', icon: '☀️' },
  1: { text: 'Mainly clear', icon: '🌤️' },
  2: { text: 'Partly cloudy', icon: '⛅' },
  3: { text: 'Overcast', icon: '☁️' },
  45: { text: 'Fog', icon: '🌫️' },
  48: { text: 'Depositing rime fog', icon: '🌫️' },
  51: { text: 'Light drizzle', icon: '🌦️' },
  53: { text: 'Moderate drizzle', icon: '🌦️' },
  55: { text: 'Dense drizzle', icon: '🌧️' },
  61: { text: 'Slight rain', icon: '🌦️' },
  63: { text: 'Moderate rain', icon: '🌧️' },
  65: { text: 'Heavy rain', icon: '🌧️' },
  71: { text: 'Slight snow fall', icon: '❄️' },
  73: { text: 'Moderate snow fall', icon: '❄️' },
  75: { text: 'Heavy snow fall', icon: '❄️' },
  95: { text: 'Thunderstorm', icon: '⛈️' },
  99: { text: 'Thunderstorm with hail', icon: '🌩️' },
}

export default function WeatherNow(){
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)

  async function fetchWeather(){
    try{
      setLoading(true)
      setWeather(null)
      setForecast([])

      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`)
      const geoData = await geoRes.json()
      if(!geoData.results || geoData.results.length === 0){
        alert('City not found')
        setLoading(false)
        return
      }
      const { latitude, longitude, name, country } = geoData.results[0]

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m,apparent_temperature&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
      const weatherRes = await fetch(url)
      const weatherData = await weatherRes.json()

      const current = weatherData.current_weather
      // find index of the current hour in hourly.time array
      let humidity = null, feelsLike = null
      if(weatherData.hourly && weatherData.hourly.time){
        const idx = weatherData.hourly.time.indexOf(current.time)
        if(idx !== -1){
          humidity = weatherData.hourly.relativehumidity_2m[idx]
          feelsLike = weatherData.hourly.apparent_temperature[idx]
        } else {
          // fallback to first entry
          humidity = weatherData.hourly.relativehumidity_2m[0]
          feelsLike = weatherData.hourly.apparent_temperature[0]
        }
      }

      setWeather({
        city: name,
        country,
        temp: current.temperature,
        wind: current.windspeed,
        code: current.weathercode,
        feelsLike,
        humidity
      })

      const dailyForecast = weatherData.daily.time.map((date,i)=>({
        date,
        min: weatherData.daily.temperature_2m_min[i],
        max: weatherData.daily.temperature_2m_max[i],
        code: weatherData.daily.weathercode[i]
      }))
      setForecast(dailyForecast.slice(0,5))
      setLoading(false)
    }catch(err){
      console.error(err)
      alert('Error fetching weather')
      setLoading(false)
    }
  }

  function renderWeather(){
    if(!weather) return null
    const info = weatherMapping[weather.code] || { text: 'Unknown', icon: '❓' }
    return (
      <div className="mt-4 text-center space-y-2">
        <h2 className="text-xl font-semibold">{weather.city}, {weather.country}</h2>
        <p>🌡️ Temperature: {weather.temp}°C</p>
        <p>🤔 Feels Like: {weather.feelsLike ?? '—'}°C</p>
        <p>💧 Humidity: {weather.humidity ?? '—'}%</p>
        <p>💨 Wind: {weather.wind} km/h</p>
        <p>{info.icon} {info.text}</p>
      </div>
    )
  }

  function renderForecast(){
    if(!forecast.length) return null
    return (
      <div className="mt-6">
        <h3 className="text-lg font-semibold text-center">5-Day Forecast</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-2">
          {forecast.map((day,i)=>{
            const info = weatherMapping[day.code] || { text: '?', icon: '❓' }
            return (
              <div key={i} className="p-3 bg-white/70 rounded-xl shadow text-center">
                <p className="font-medium">{new Date(day.date).toLocaleDateString()}</p>
                <p className="text-2xl">{info.icon}</p>
                <p className="text-sm">{info.text}</p>
                <p className="text-sm">⬆️ {day.max}°C</p>
                <p className="text-sm">⬇️ {day.min}°C</p>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="card">
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-center">🌤️ Weather Now</h1>
          <div className="flex gap-2">
            <input className="flex-1 p-2 rounded-md border" placeholder="Enter city" value={city} onChange={(e)=>setCity(e.target.value)} />
            <button className="px-4 py-2 rounded-md bg-sky-600 text-white" onClick={fetchWeather} disabled={loading}>{loading ? 'Loading...' : 'Check'}</button>
          </div>
          {renderWeather()}
          {renderForecast()}
        </div>
      </div>
    </div>
  )
}
