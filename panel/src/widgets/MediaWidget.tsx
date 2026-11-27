import { useDataStore } from '../store/dataStore'
import { sendAction } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

function Btn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="w-9 h-9 flex items-center justify-center rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors text-zinc-300 hover:text-white"
    >
      {children}
    </button>
  )
}

export default function MediaWidget({ id }: WidgetProps) {
  const media = useDataStore((s) => s.data?.media)

  const cmd = (c: string) => sendAction('media', { cmd: c })

  return (
    <BaseWidget id={id} title="Media" accent="text-pink-400">
      <div className="flex flex-col gap-2 h-full justify-center">
        <div className="min-h-0">
          <p className="text-sm font-medium text-white truncate">{media?.title || '—'}</p>
          <p className="text-xs text-zinc-500 truncate">{media?.artist || ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <Btn onClick={() => cmd('prev')}>⏮</Btn>
          <Btn onClick={() => cmd('play_pause')}>{media?.playing ? '⏸' : '▶'}</Btn>
          <Btn onClick={() => cmd('next')}>⏭</Btn>
        </div>
      </div>
    </BaseWidget>
  )
}
