import { useEffect, useRef, useState } from 'react'
import { agentBase } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

interface SpotifyData {
  title: string
  artist: string
  album: string
  artwork_url: string
  playing: boolean
  position: number
  duration: number
  volume: number
}

async function spotifyFetch(): Promise<SpotifyData | null> {
  const res = await fetch(`${agentBase}/integrations/spotify`)
  const data = await res.json()
  if (!data || !data.title) return null
  return data as SpotifyData
}

async function spotifyCmd(cmd: string, value?: number) {
  await fetch(`${agentBase}/integrations/spotify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cmd, value }),
  })
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

function Btn({ onClick, children, large }: { onClick: () => void; children: React.ReactNode; large?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center rounded-full transition-colors text-zinc-300 hover:text-white ${
        large ? 'w-9 h-9 bg-white/10 hover:bg-white/20' : 'w-7 h-7 hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  )
}

export default function SpotifyWidget({ id }: WidgetProps) {
  const [data, setData] = useState<SpotifyData | null>(null)
  const [localPos, setLocalPos] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval>>()
  const tickRef = useRef<ReturnType<typeof setInterval>>()

  const refresh = () => {
    spotifyFetch().then((d) => {
      setData(d)
      setLocalPos(d?.position ?? 0)
    })
  }

  useEffect(() => {
    refresh()
    intervalRef.current = setInterval(refresh, 3000)
    return () => clearInterval(intervalRef.current)
  }, [])

  // Advance progress bar locally every second when playing
  useEffect(() => {
    clearInterval(tickRef.current)
    if (data?.playing) {
      tickRef.current = setInterval(() => {
        setLocalPos((p) => Math.min(p + 1, data.duration))
      }, 1000)
    }
    return () => clearInterval(tickRef.current)
  }, [data?.playing, data?.duration])

  const cmd = async (c: string, value?: number) => {
    await spotifyCmd(c, value)
    setTimeout(refresh, 400)
  }

  if (!data) {
    return (
      <BaseWidget id={id} title="Spotify" accent="text-green-400">
        <div className="flex items-center justify-center h-full text-xs text-zinc-600">
          Spotify not running
        </div>
      </BaseWidget>
    )
  }

  const pct = data.duration > 0 ? (localPos / data.duration) * 100 : 0

  return (
    <BaseWidget id={id} title="Spotify" accent="text-green-400">
      <div className="flex flex-col h-full gap-2">
        {/* Track info + art */}
        <div className="flex gap-2 items-center min-h-0">
          {data.artwork_url ? (
            <img
              src={data.artwork_url}
              alt="art"
              className="w-12 h-12 rounded-lg shrink-0 object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg shrink-0 bg-zinc-800 flex items-center justify-center text-xl">🎵</div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{data.title}</p>
            <p className="text-xs text-zinc-400 truncate">{data.artist}</p>
            <p className="text-xs text-zinc-600 truncate">{data.album}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="w-full h-1 bg-zinc-700 rounded-full overflow-hidden mb-1">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-1000"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>{fmt(localPos)}</span>
            <span>{fmt(data.duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 mt-auto">
          <Btn onClick={() => cmd('prev')}>⏮</Btn>
          <Btn large onClick={() => cmd('play_pause')}>
            {data.playing ? '⏸' : '▶'}
          </Btn>
          <Btn onClick={() => cmd('next')}>⏭</Btn>
        </div>

        {/* Volume */}
        <input
          type="range"
          min={0}
          max={100}
          value={data.volume}
          onChange={(e) => cmd('volume', Number(e.target.value))}
          className="w-full h-1 accent-green-500 cursor-pointer"
        />
      </div>
    </BaseWidget>
  )
}
