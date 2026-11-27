import { Suspense, useEffect, useState } from 'react'
import GridLayout from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import { useAgentSocket } from './api/ws'
import { useDataStore } from './store/dataStore'
import { useLayoutStore } from './store/layoutStore'
import { WIDGET_REGISTRY } from './widgets/registry'
import ErrorBoundary from './widgets/ErrorBoundary'

const COLS = 12
const ROW_H = 90

function WidgetPlaceholder() {
  return <div className="bg-zinc-900 rounded-xl h-full animate-pulse" />
}

export default function App() {
  useAgentSocket()

  const { widgets, layout, editMode, setLayout, toggleEdit, addWidget } = useLayoutStore()
  const connected = useDataStore((s) => s.data !== null)
  const [width, setWidth] = useState(window.innerWidth - 24)

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth - 24)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="min-h-screen bg-zinc-950 p-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className="text-white font-semibold text-sm tracking-tight">HomeBox</span>
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              connected ? 'bg-emerald-400' : 'bg-zinc-600'
            }`}
            title={connected ? 'Agent connected' : 'Connecting…'}
          />
        </div>

        <div className="flex items-center gap-2">
          {editMode && (
            <select
              className="text-xs bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-lg px-2 py-1 outline-none"
              onChange={(e) => {
                if (e.target.value) {
                  addWidget(e.target.value)
                  e.currentTarget.value = ''
                }
              }}
              defaultValue=""
            >
              <option value="" disabled>
                Add widget…
              </option>
              {Object.entries(WIDGET_REGISTRY).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={toggleEdit}
            className={`text-xs px-3 py-1 rounded-lg border transition-colors ${
              editMode
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                : 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-300'
            }`}
          >
            {editMode ? 'Done' : 'Edit'}
          </button>
        </div>
      </div>

      {/* Grid */}
      <GridLayout
        layout={layout}
        cols={COLS}
        rowHeight={ROW_H}
        width={width}
        isDraggable={editMode}
        draggableHandle=".widget-drag-handle"
        isResizable={true}
        resizeHandles={['se']}
        onLayoutChange={setLayout}
        margin={[8, 8]}
        containerPadding={[0, 0]}
      >
        {widgets.map((w) => {
          const def = WIDGET_REGISTRY[w.type]
          if (!def) return null
          const Comp = def.component
          return (
            <div key={w.id}>
              <ErrorBoundary id={w.id}>
                <Suspense fallback={<WidgetPlaceholder />}>
                  <Comp id={w.id} config={w.config} />
                </Suspense>
              </ErrorBoundary>
            </div>
          )
        })}
      </GridLayout>
    </div>
  )
}
