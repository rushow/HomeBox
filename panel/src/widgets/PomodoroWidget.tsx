import { useEffect, useRef, useState } from 'react'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

const PHASES = [
  { label: 'Focus',       duration: 25 * 60, color: 'text-rose-400',   ring: '#f43f5e' },
  { label: 'Short Break', duration:  5 * 60, color: 'text-emerald-400', ring: '#34d399' },
  { label: 'Long Break',  duration: 15 * 60, color: 'text-sky-400',     ring: '#38bdf8' },
]

function getPhaseIndex(session: number) {
  if (session > 0 && session % 4 === 0) return 2 // long break every 4
  return session % 2            // 0=focus 1=short break
}

const R = 36
const CIRC = 2 * Math.PI * R

export default function PomodoroWidget({ id }: WidgetProps) {
  const [session, setSession]   = useState(0)   // 0,1,2,… phase index derived
  const [timeLeft, setTimeLeft] = useState(PHASES[0].duration)
  const [running, setRunning]   = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval>>()

  const phaseIdx = getPhaseIndex(session)
  const phase    = PHASES[phaseIdx]
  const total    = phase.duration
  const pct      = timeLeft / total
  const dash     = pct * CIRC

  const notify = (msg: string) => {
    if (Notification.permission === 'granted') new Notification('HomeBox · Pomodoro', { body: msg })
    else if (Notification.permission !== 'denied') Notification.requestPermission()
  }

  useEffect(() => {
    clearInterval(intervalRef.current)
    if (!running) return
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current)
          setRunning(false)
          setSession((s) => {
            const next = s + 1
            notify(`${PHASES[getPhaseIndex(next)].label} time!`)
            return next
          })
          return PHASES[getPhaseIndex(session + 1)].duration
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, session])

  // reset timer when phase changes externally
  useEffect(() => {
    if (!running) setTimeLeft(PHASES[phaseIdx].duration)
  }, [phaseIdx])

  const toggle = () => {
    if (!running && Notification.permission !== 'granted') Notification.requestPermission()
    setRunning((r) => !r)
  }

  const skip = () => {
    clearInterval(intervalRef.current)
    setRunning(false)
    setSession((s) => s + 1)
  }

  const reset = () => {
    clearInterval(intervalRef.current)
    setRunning(false)
    setSession(0)
    setTimeLeft(PHASES[0].duration)
  }

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss = String(timeLeft % 60).padStart(2, '0')
  const focusSessions = Math.floor(session / 2) + (phaseIdx === 0 ? 1 : 0)

  return (
    <BaseWidget id={id} title="Pomodoro" accent={phase.color}>
      <div className="flex flex-col items-center justify-center h-full gap-3">
        {/* Ring */}
        <div className="relative">
          <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
            <circle cx="48" cy="48" r={R} fill="none" stroke="#27272a" strokeWidth="6" />
            <circle
              cx="48" cy="48" r={R}
              fill="none"
              stroke={phase.ring}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${CIRC}`}
              style={{ transition: 'stroke-dasharray 0.5s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-mono font-bold ${phase.color}`}>{mm}:{ss}</span>
            <span className="text-[10px] text-zinc-500">{phase.label}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={reset}
            className="text-zinc-600 hover:text-zinc-400 text-xs transition-colors"
            title="Reset"
          >↺</button>
          <button
            onClick={toggle}
            className={`w-9 h-9 rounded-full flex items-center justify-center text-sm transition-colors ${
              running
                ? 'bg-zinc-700 hover:bg-zinc-600 text-white'
                : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-400'
            }`}
          >
            {running ? '⏸' : '▶'}
          </button>
          <button
            onClick={skip}
            className="text-zinc-600 hover:text-zinc-400 text-xs transition-colors"
            title="Skip phase"
          >⏭</button>
        </div>

        {/* Session dots */}
        <div className="flex gap-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full ${
                i < (focusSessions % 4) ? 'bg-rose-400' : 'bg-zinc-700'
              }`}
            />
          ))}
        </div>
        <p className="text-[10px] text-zinc-600">{focusSessions} session{focusSessions !== 1 ? 's' : ''} today</p>
      </div>
    </BaseWidget>
  )
}
