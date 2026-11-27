import { useDataStore } from '../store/dataStore'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function DiskWidget({ id }: WidgetProps) {
  const disk = useDataStore((s) => s.data?.disk)

  const pct = disk?.percent ?? 0

  return (
    <BaseWidget id={id} title="Disk" accent="text-sky-400">
      <div className="flex flex-col gap-2 h-full justify-center">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{pct.toFixed(0)}%</span>
          {disk && (
            <span className="text-xs text-zinc-500">
              {disk.used_gb.toFixed(0)} / {disk.total_gb.toFixed(0)} GB
            </span>
          )}
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: pct > 90 ? '#f87171' : pct > 75 ? '#fbbf24' : '#38bdf8',
            }}
          />
        </div>
        {disk && (
          <span className="text-xs text-zinc-600">{(disk.total_gb - disk.used_gb).toFixed(0)} GB free</span>
        )}
      </div>
    </BaseWidget>
  )
}
