import { useDataStore } from '../store/dataStore'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function ClaudeWidget({ id }: WidgetProps) {
  const claude = useDataStore((s) => s.data?.claude)

  if (!claude) {
    return (
      <BaseWidget id={id} title="Claude Code" accent="text-orange-400">
        <div className="flex items-center justify-center h-full text-xs text-zinc-600">No data</div>
      </BaseWidget>
    )
  }

  const pct = claude.tokens_limit > 0 ? (claude.tokens_used / claude.tokens_limit) * 100 : 0
  const used_k = (claude.tokens_used / 1000).toFixed(0)
  const limit_k = (claude.tokens_limit / 1000).toFixed(0)

  return (
    <BaseWidget id={id} title="Claude Code" accent="text-orange-400">
      <div className="flex flex-col gap-2 h-full justify-center">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{used_k}k</span>
          <span className="text-xs text-zinc-500">/ {limit_k}k tokens</span>
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${Math.min(pct, 100)}%`,
              background: pct > 90 ? '#f87171' : pct > 70 ? '#fbbf24' : '#fb923c',
            }}
          />
        </div>
        <div className="text-xs text-zinc-600">{claude.sessions} session{claude.sessions !== 1 ? 's' : ''}</div>
      </div>
    </BaseWidget>
  )
}
