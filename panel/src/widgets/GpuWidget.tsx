import { useDataStore } from '../store/dataStore'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function GpuWidget({ id }: WidgetProps) {
  const gpu = useDataStore((s) => s.data?.gpu)

  if (gpu === null || gpu === undefined) {
    return (
      <BaseWidget id={id} title="GPU" accent="text-purple-400">
        <div className="flex items-center justify-center h-full text-xs text-zinc-600">No GPU detected</div>
      </BaseWidget>
    )
  }

  const pct = gpu.percent

  return (
    <BaseWidget id={id} title="GPU" accent="text-purple-400">
      <div className="flex flex-col gap-2 h-full justify-center">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{pct.toFixed(0)}%</span>
          <span className="text-xs text-zinc-500">{gpu.temp.toFixed(0)}°C</span>
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: pct > 90 ? '#f87171' : '#a78bfa',
            }}
          />
        </div>
        <div className="text-xs text-zinc-600 truncate">
          {gpu.name} · {gpu.vram_used_gb.toFixed(1)}/{gpu.vram_total_gb.toFixed(0)} GB VRAM
        </div>
      </div>
    </BaseWidget>
  )
}
