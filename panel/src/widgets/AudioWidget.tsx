import { useEffect, useState } from 'react'
import { fetchJson, sendAction } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

interface AudioDevice {
  id: string
  name: string
  is_default: boolean
}

export default function AudioWidget({ id }: WidgetProps) {
  const [devices, setDevices] = useState<AudioDevice[]>([])

  useEffect(() => {
    fetchJson<AudioDevice[]>('/audio/devices')
      .then(setDevices)
      .catch(() => {})
  }, [])

  const switchTo = (deviceId: string) =>
    sendAction('audio', { device_id: deviceId }).then(() =>
      setDevices((d) => d.map((x) => ({ ...x, is_default: x.id === deviceId })))
    )

  return (
    <BaseWidget id={id} title="Audio" accent="text-teal-400">
      <div className="flex flex-col gap-1 h-full overflow-y-auto">
        {devices.length === 0 && (
          <p className="text-xs text-zinc-600 mt-2">No devices</p>
        )}
        {devices.map((d) => (
          <button
            key={d.id}
            onClick={() => switchTo(d.id)}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-xs transition-colors ${
              d.is_default
                ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            }`}
          >
            <span>{d.is_default ? '🔊' : '🔈'}</span>
            <span className="truncate">{d.name}</span>
          </button>
        ))}
      </div>
    </BaseWidget>
  )
}
