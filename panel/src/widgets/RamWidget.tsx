import { useDataStore } from '../store/dataStore'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function RamWidget({ id }: WidgetProps) {
  const ram = useDataStore((s) => s.data?.ram)

  const pct = ram?.percent ?? 0

  return (
    <BaseWidget id={id} title="RAM" accent="text-emerald-400">
      <div className="flex flex-col gap-2 h-full justify-center">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{pct.toFixed(0)}%</span>
          {ram && (
            <span className="text-xs text-zinc-500">
              {ram.used_gb.toFixed(1)} / {ram.total_gb.toFixed(0)} GB
            </span>
          )}
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: pct > 85 ? '#f87171' : pct > 65 ? '#fbbf24' : '#34d399',
            }}
          />
        </div>
      </div>
    </BaseWidget>
  )
}
