import { useEffect, useState } from 'react'
import { fetchJson } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

interface WeatherData {
  temp_c: number
  feels_like_c: number
  condition: string
  wind_kmh: number
  humidity: number
  forecast: Array<{ date: string; max_c: number; min_c: number; condition: string }>
}

const WMO_ICON: Record<number, string> = {
  0: '☀️', 1: '🌤', 2: '⛅', 3: '☁️',
  45: '🌫', 48: '🌫',
  51: '🌦', 53: '🌦', 55: '🌧',
  61: '🌧', 63: '🌧', 65: '🌧',
  71: '🌨', 73: '🌨', 75: '❄️',
  80: '🌦', 81: '🌧', 82: '⛈',
  95: '⛈', 96: '⛈', 99: '⛈',
}

function icon(code: number) {
  return WMO_ICON[code] ?? '🌡'
}

export default function WeatherWidget({ id, config }: WidgetProps) {
  const lat = (config?.lat as number) ?? 51.5
  const lon = (config?.lon as number) ?? -0.1
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [err, setErr] = useState(false)

  useEffect(() => {
    fetchJson<WeatherData>(`/integrations/weather?lat=${lat}&lon=${lon}`)
      .then(setWeather)
      .catch(() => setErr(true))
  }, [lat, lon])

  if (err) {
    return (
      <BaseWidget id={id} title="Weather" accent="text-blue-400">
        <div className="flex items-center justify-center h-full text-xs text-zinc-600">Unavailable</div>
      </BaseWidget>
    )
  }

  return (
    <BaseWidget id={id} title="Weather" accent="text-blue-400">
      <div className="flex flex-col gap-2 h-full">
        {weather ? (
          <>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{icon(Number(weather.condition ?? 0))}</span>
              <div>
                <span className="text-2xl font-bold text-white">{(weather.temp_c ?? 0).toFixed(0)}°</span>
                <p className="text-xs text-zinc-500">Feels {(weather.feels_like_c ?? 0).toFixed(0)}° · 💨 {(weather.wind_kmh ?? 0).toFixed(0)} km/h</p>
              </div>
            </div>
            <div className="flex gap-1 mt-auto">
              {(weather.forecast ?? []).map((d) => (
                <div key={d.date} className="flex-1 bg-zinc-800 rounded-lg px-1.5 py-1 text-center">
                  <p className="text-[10px] text-zinc-500">{new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })}</p>
                  <p className="text-sm">{icon(Number(d.condition ?? 0))}</p>
                  <p className="text-[10px] text-zinc-300">{(d.max_c ?? 0).toFixed(0)}°</p>
                  <p className="text-[10px] text-zinc-600">{(d.min_c ?? 0).toFixed(0)}°</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-xs text-zinc-600 animate-pulse">Loading…</div>
        )}
      </div>
    </BaseWidget>
  )
}
