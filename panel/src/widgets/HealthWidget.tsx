import { useEffect, useState } from 'react'
import { fetchJson } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

// --- localStorage helpers (reset daily) ---
const TODAY = () => new Date().toISOString().slice(0, 10)

function loadDay<T>(key: string, def: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return def
    const { date, value } = JSON.parse(raw)
    return date === TODAY() ? value : def
  } catch { return def }
}
function saveDay<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify({ date: TODAY(), value })) } catch {}
}

// Water goal: 8 glasses
const WATER_GOAL = 8

// Eye rest: 20-20-20 rule — every 20 min
const EYE_INTERVAL = 20 * 60

// Stretch: every 45 min
const STRETCH_INTERVAL = 45 * 60

function Ring({ pct, color, size = 48, children }: {
  pct: number; color: string; size?: number; children?: React.ReactNode
}) {
  const r = size / 2 - 5
  const circ = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#27272a" strokeWidth="4" />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${Math.min(pct,1)*circ} ${circ}`}
          style={{ transition: 'stroke-dasharray 0.4s' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

export default function HealthWidget({ id }: WidgetProps) {
  const [water, setWater]         = useState(() => loadDay('hb-water', 0))
  const [eyeSince, setEyeSince]   = useState(() => loadDay('hb-eye', Date.now()))
  const [stretchSince, setStretch]= useState(() => loadDay('hb-stretch', Date.now()))
  const [steps, setSteps]         = useState<number | null>(null)
  const [, tick]                  = useState(0)

  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    fetchJson<{ steps: number | null }>('/integrations/health')
      .then((d) => setSteps(d.steps))
      .catch(() => {})
  }, [])

  const addWater = () => {
    const v = Math.min(water + 1, WATER_GOAL)
    setWater(v); saveDay('hb-water', v)
  }
  const removeWater = () => {
    const v = Math.max(water - 1, 0)
    setWater(v); saveDay('hb-water', v)
  }
  const resetEye = () => {
    const v = Date.now(); setEyeSince(v); saveDay('hb-eye', v)
  }
  const resetStretch = () => {
    const v = Date.now(); setStretch(v); saveDay('hb-stretch', v)
  }

  const eyeElapsed   = Math.floor((Date.now() - eyeSince) / 1000)
  const stretchElap  = Math.floor((Date.now() - stretchSince) / 1000)
  const eyeOverdue   = eyeElapsed > EYE_INTERVAL
  const stretchOverdue = stretchElap > STRETCH_INTERVAL

  const fmtTimer = (s: number) => {
    const m = Math.floor(s / 60), sec = s % 60
    return `${m}:${String(sec).padStart(2,'0')}`
  }

  return (
    <BaseWidget id={id} title="Health" accent="text-teal-400">
      <div className="flex flex-col h-full gap-3">

        {/* Water */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-zinc-500">Water</span>
            <span className="text-[11px] text-zinc-400">{water}/{WATER_GOAL} glasses</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex gap-1 flex-1">
              {Array.from({ length: WATER_GOAL }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-4 rounded-sm transition-colors ${
                    i < water ? 'bg-sky-400' : 'bg-zinc-700'
                  }`}
                />
              ))}
            </div>
            <button onClick={removeWater} className="text-zinc-600 hover:text-zinc-400 text-xs w-5 text-center">−</button>
            <button onClick={addWater}    className="text-sky-400 hover:text-sky-300 text-xs w-5 text-center font-bold">+</button>
          </div>
        </div>

        {/* Eye rest */}
        <div
          onClick={resetEye}
          className={`flex items-center gap-2.5 bg-zinc-800/60 rounded-lg px-2.5 py-2 cursor-pointer hover:bg-zinc-800 transition-colors ${eyeOverdue ? 'ring-1 ring-amber-500/50' : ''}`}
          title="Click when you've done your eye rest"
        >
          <Ring pct={eyeElapsed / EYE_INTERVAL} color={eyeOverdue ? '#f59e0b' : '#2dd4bf'} size={40}>
            <span className="text-[11px]">👁</span>
          </Ring>
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-medium ${eyeOverdue ? 'text-amber-400' : 'text-zinc-300'}`}>
              {eyeOverdue ? 'Eye rest now!' : 'Eye rest'}
            </p>
            <p className="text-[10px] text-zinc-600">
              {eyeOverdue ? `${fmtTimer(eyeElapsed - EYE_INTERVAL)} overdue` : `${fmtTimer(EYE_INTERVAL - eyeElapsed)} left`}
            </p>
          </div>
        </div>

        {/* Stretch */}
        <div
          onClick={resetStretch}
          className={`flex items-center gap-2.5 bg-zinc-800/60 rounded-lg px-2.5 py-2 cursor-pointer hover:bg-zinc-800 transition-colors ${stretchOverdue ? 'ring-1 ring-orange-500/50' : ''}`}
          title="Click when you've stretched"
        >
          <Ring pct={stretchElap / STRETCH_INTERVAL} color={stretchOverdue ? '#f97316' : '#a78bfa'} size={40}>
            <span className="text-[11px]">🧘</span>
          </Ring>
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-medium ${stretchOverdue ? 'text-orange-400' : 'text-zinc-300'}`}>
              {stretchOverdue ? 'Stretch now!' : 'Stretch'}
            </p>
            <p className="text-[10px] text-zinc-600">
              {stretchOverdue ? `${fmtTimer(stretchElap - STRETCH_INTERVAL)} overdue` : `${fmtTimer(STRETCH_INTERVAL - stretchElap)} left`}
            </p>
          </div>
        </div>

        {/* Steps */}
        {steps !== null && (
          <div className="flex items-center gap-2 mt-auto">
            <span className="text-lg">👟</span>
            <div>
              <p className="text-sm font-bold text-white">{steps.toLocaleString()}</p>
              <p className="text-[10px] text-zinc-600">steps today</p>
            </div>
          </div>
        )}
      </div>
    </BaseWidget>
  )
}
