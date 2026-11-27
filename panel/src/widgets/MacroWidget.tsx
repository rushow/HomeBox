import { sendAction } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function MacroWidget({ id, config }: WidgetProps) {
  const label = (config?.label as string) ?? 'Macro'
  const hotkey = (config?.hotkey as string) ?? ''
  const text = (config?.text as string) ?? ''

  const run = () => sendAction('macro', { hotkey, text })

  return (
    <BaseWidget id={id} title="Macro" accent="text-amber-400">
      <button
        onClick={run}
        className="w-full h-full flex flex-col items-center justify-center gap-1 rounded-lg hover:bg-zinc-800 transition-colors"
      >
        <span className="text-xl">⚡</span>
        <span className="text-xs text-zinc-300 truncate max-w-full px-2">{label}</span>
        {hotkey && <span className="text-[10px] text-zinc-600 font-mono">{hotkey}</span>}
      </button>
    </BaseWidget>
  )
}
