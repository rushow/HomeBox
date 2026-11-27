import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'
import { useDataStore } from '../store/dataStore'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

function fmt(mbps: number) {
  if (mbps >= 1) return `${mbps.toFixed(1)} MB/s`
  return `${(mbps * 1024).toFixed(0)} KB/s`
}

export default function NetworkWidget({ id }: WidgetProps) {
  const net = useDataStore((s) => s.data?.net)
  const history = useDataStore((s) => s.history)

  return (
    <BaseWidget id={id} title="Network" accent="text-cyan-400">
      <div className="flex flex-col h-full gap-1">
        <div className="flex gap-3 text-xs">
          <span className="text-zinc-400">↓ <span className="text-white font-medium">{fmt(net?.down_mbps ?? 0)}</span></span>
          <span className="text-zinc-400">↑ <span className="text-white font-medium">{fmt(net?.up_mbps ?? 0)}</span></span>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{ background: '#18181b', border: 'none', borderRadius: 6, fontSize: 11 }}
                formatter={(v: number) => [fmt(v), '↓']}
                labelFormatter={() => ''}
              />
              <Area type="monotone" dataKey="down" stroke="#22d3ee" strokeWidth={1.5} fill="url(#netGrad)" dot={false} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </BaseWidget>
  )
}
