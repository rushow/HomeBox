import { useEffect, useState } from 'react'
import { fetchJson } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

interface CalEvent {
  title: string
  start: string
  end: string
}

export default function CalendarWidget({ id }: WidgetProps) {
  const [events, setEvents] = useState<CalEvent[]>([])

  useEffect(() => {
    fetchJson<CalEvent[]>('/integrations/calendar').then(setEvents).catch(() => {})
  }, [])

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <BaseWidget id={id} title="Calendar" accent="text-rose-400">
      <div className="flex flex-col gap-1 h-full">
        <p className="text-xs text-zinc-500 shrink-0">{today}</p>
        {events.length === 0 ? (
          <p className="text-xs text-zinc-600 mt-2">No events today</p>
        ) : (
          <div className="flex flex-col gap-1 overflow-y-auto flex-1">
            {events.map((e, i) => (
              <div key={i} className="flex gap-2 items-start">
                <div className="w-1 rounded-full bg-rose-500 mt-1 self-stretch shrink-0" />
                <div>
                  <p className="text-xs font-medium text-zinc-200 truncate">{e.title}</p>
                  <p className="text-[10px] text-zinc-600">
                    {new Date(e.start).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    {' – '}
                    {new Date(e.end).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BaseWidget>
  )
}
