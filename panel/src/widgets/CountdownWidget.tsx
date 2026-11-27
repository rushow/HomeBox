import { useEffect, useState } from 'react'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

interface CountdownEvent {
  id: string
  name: string
  target: string // ISO datetime string
}

const STORAGE_KEY = 'homebox-countdowns'

function load(): CountdownEvent[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') } catch { return [] }
}
function save(events: CountdownEvent[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

function diff(target: string) {
  const ms = new Date(target).getTime() - Date.now()
  if (ms <= 0) return null
  const s   = Math.floor(ms / 1000)
  const d   = Math.floor(s / 86400)
  const h   = Math.floor((s % 86400) / 3600)
  const m   = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return { d, h, m, s: sec }
}

function Pad({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-base font-mono font-bold text-white leading-none">
        {String(n).padStart(2, '0')}
      </span>
      <span className="text-[9px] text-zinc-600 uppercase">{label}</span>
    </div>
  )
}

export default function CountdownWidget({ id }: WidgetProps) {
  const [events, setEvents]   = useState<CountdownEvent[]>(load)
  const [adding, setAdding]   = useState(false)
  const [name, setName]       = useState('')
  const [target, setTarget]   = useState('')
  const [, tick]              = useState(0)

  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const add = () => {
    if (!name.trim() || !target) return
    const updated = [...events, { id: `${Date.now()}`, name: name.trim(), target }]
      .sort((a, b) => new Date(a.target).getTime() - new Date(b.target).getTime())
    setEvents(updated)
    save(updated)
    setName('')
    setTarget('')
    setAdding(false)
  }

  const remove = (eid: string) => {
    const updated = events.filter((e) => e.id !== eid)
    setEvents(updated)
    save(updated)
  }

  return (
    <BaseWidget id={id} title="Countdown" accent="text-amber-400">
      <div className="flex flex-col h-full gap-2 overflow-y-auto">
        {events.length === 0 && !adding && (
          <p className="text-xs text-zinc-600 pt-1">No countdowns yet</p>
        )}

        {events.map((ev) => {
          const d = diff(ev.target)
          return (
            <div key={ev.id} className="bg-zinc-800/60 rounded-lg px-2.5 py-2 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-200 truncate">{ev.name}</span>
                <button
                  onClick={() => remove(ev.id)}
                  className="text-zinc-700 hover:text-red-400 text-[10px] ml-1 shrink-0"
                >✕</button>
              </div>
              {d ? (
                <div className="flex items-end gap-2">
                  {d.d > 0 && <Pad n={d.d} label="d" />}
                  <Pad n={d.h} label="h" />
                  <Pad n={d.m} label="m" />
                  <Pad n={d.s} label="s" />
                </div>
              ) : (
                <span className="text-xs text-emerald-400 font-medium">🎉 Passed!</span>
              )}
            </div>
          )
        })}

        {adding ? (
          <div className="bg-zinc-800/60 rounded-lg px-2.5 py-2 flex flex-col gap-1.5">
            <input
              autoFocus
              placeholder="Event name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-xs bg-zinc-700 rounded px-2 py-1 text-zinc-200 outline-none placeholder-zinc-600 w-full"
            />
            <input
              type="datetime-local"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="text-xs bg-zinc-700 rounded px-2 py-1 text-zinc-200 outline-none w-full"
            />
            <div className="flex gap-1.5">
              <button
                onClick={add}
                className="flex-1 text-xs bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded py-1 transition-colors"
              >Add</button>
              <button
                onClick={() => setAdding(false)}
                className="flex-1 text-xs bg-zinc-700 hover:bg-zinc-600 text-zinc-400 rounded py-1 transition-colors"
              >Cancel</button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="text-xs text-zinc-600 hover:text-amber-400 transition-colors text-left mt-auto"
          >
            + Add event
          </button>
        )}
      </div>
    </BaseWidget>
  )
}
