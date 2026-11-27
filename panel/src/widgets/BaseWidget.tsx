import { useLayoutStore } from '../store/layoutStore'

interface Props {
  id: string
  title: string
  children: React.ReactNode
  accent?: string
}

export default function BaseWidget({ id, title, children, accent = 'text-zinc-400' }: Props) {
  const { editMode, removeWidget } = useLayoutStore()

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl h-full flex flex-col overflow-hidden">
      <div className="widget-drag-handle flex items-center justify-between px-3 pt-2.5 pb-1 shrink-0 cursor-grab active:cursor-grabbing">
        <span className={`text-[11px] font-medium uppercase tracking-wider ${accent}`}>{title}</span>
        {editMode && (
          <button
            onClick={(e) => { e.stopPropagation(); removeWidget(id) }}
            onMouseDown={(e) => e.stopPropagation()}
            className="widget-close-btn text-zinc-600 hover:text-red-400 transition-colors text-xs leading-none w-5 h-5 flex items-center justify-center"
            title="Remove widget"
          >
            ✕
          </button>
        )}
      </div>
      <div className="flex-1 min-h-0 px-3 pb-3">{children}</div>
    </div>
  )
}
