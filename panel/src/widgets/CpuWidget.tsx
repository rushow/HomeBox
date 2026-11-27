import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'
import { useDataStore } from '../store/dataStore'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function CpuWidget({ id }: WidgetProps) {
  const data = useDataStore((s) => s.data)
  const history = useDataStore((s) => s.history)
  const cpu = data?.cpu

  return (
    <BaseWidget id={id} title="CPU" accent="text-indigo-400">
      <div className="flex flex-col h-full gap-1">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{cpu?.percent.toFixed(0) ?? '—'}%</span>
          {cpu?.temp != null && (
            <span className="text-xs text-zinc-500">{cpu.temp.toFixed(0)}°C</span>
          )}
        </div>
        {cpu?.freq_mhz != null && (
          <span className="text-xs text-zinc-600">{(cpu.freq_mhz / 1000).toFixed(1)} GHz</span>
        )}
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{ background: '#18181b', border: 'none', borderRadius: 6, fontSize: 11 }}
                formatter={(v: number) => [`${v.toFixed(1)}%`, 'CPU']}
                labelFormatter={() => ''}
              />
              <Area type="monotone" dataKey="cpu" stroke="#6366f1" strokeWidth={1.5} fill="url(#cpuGrad)" dot={false} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </BaseWidget>
  )
}
