import { useEffect, useState } from 'react'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function ClockWidget({ id }: WidgetProps) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const h = now.getHours()
  const m = pad(now.getMinutes())
  const s = pad(now.getSeconds())
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12

  const dateStr = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

  return (
    <BaseWidget id={id} title="Clock" accent="text-zinc-400">
      <div className="flex flex-col items-start justify-center h-full gap-0.5">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white tabular-nums">
            {h12}:{m}
          </span>
          <span className="text-sm text-zinc-500 tabular-nums">{s}</span>
          <span className="text-xs text-zinc-600 ml-0.5">{ampm}</span>
        </div>
        <span className="text-xs text-zinc-500">{dateStr}</span>
      </div>
    </BaseWidget>
  )
}
