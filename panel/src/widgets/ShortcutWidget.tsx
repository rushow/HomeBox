import { sendAction } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function ShortcutWidget({ id, config }: WidgetProps) {
  const label = (config?.label as string) ?? 'Shortcut'
  const target = (config?.target as string) ?? ''
  const emoji = (config?.emoji as string) ?? '🔗'

  return (
    <BaseWidget id={id} title="Shortcut" accent="text-orange-400">
      <button
        onClick={() => sendAction('shortcut', { target })}
        className="w-full h-full flex flex-col items-center justify-center gap-1 rounded-lg hover:bg-zinc-800 transition-colors"
      >
        <span className="text-2xl">{emoji}</span>
        <span className="text-xs text-zinc-300 truncate max-w-full px-2">{label}</span>
      </button>
    </BaseWidget>
  )
}
