import { useDataStore } from '../store/dataStore'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function BatteryWidget({ id }: WidgetProps) {
  const battery = useDataStore((s) => s.data?.battery)

  if (!battery) {
    return (
      <BaseWidget id={id} title="Battery" accent="text-yellow-400">
        <div className="flex items-center justify-center h-full text-xs text-zinc-600">No battery</div>
      </BaseWidget>
    )
  }

  const pct = battery.percent
  const color = battery.charging ? '#34d399' : pct < 20 ? '#f87171' : pct < 40 ? '#fbbf24' : '#a3e635'

  return (
    <BaseWidget id={id} title="Battery" accent="text-yellow-400">
      <div className="flex flex-col gap-2 h-full justify-center">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{pct.toFixed(0)}%</span>
          <span className="text-xs text-zinc-500">{battery.charging ? '⚡ Charging' : 'On battery'}</span>
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
        {battery.time_left_min != null && !battery.charging && (
          <span className="text-xs text-zinc-600">{Math.floor(battery.time_left_min / 60)}h {battery.time_left_min % 60}m left</span>
        )}
      </div>
    </BaseWidget>
  )
}
