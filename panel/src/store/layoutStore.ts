import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Layout } from 'react-grid-layout'

export interface WidgetConfig {
  id: string
  type: string
  config?: Record<string, unknown>
}

interface LayoutStore {
  widgets: WidgetConfig[]
  layout: Layout[]
  editMode: boolean
  addWidget: (type: string) => void
  removeWidget: (id: string) => void
  setLayout: (layout: Layout[]) => void
  toggleEdit: () => void
}

let _counter = Date.now()

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'cpu-default', type: 'cpu' },
  { id: 'ram-default', type: 'ram' },
  { id: 'clock-default', type: 'clock' },
  { id: 'net-default', type: 'net' },
  { id: 'disk-default', type: 'disk' },
  { id: 'battery-default', type: 'battery' },
]

const DEFAULT_LAYOUT: Layout[] = [
  { i: 'cpu-default',     x: 0, y: 0, w: 3, h: 2 },
  { i: 'ram-default',     x: 3, y: 0, w: 3, h: 2 },
  { i: 'clock-default',   x: 6, y: 0, w: 3, h: 2 },
  { i: 'net-default',     x: 9, y: 0, w: 3, h: 2 },
  { i: 'disk-default',    x: 0, y: 2, w: 3, h: 2 },
  { i: 'battery-default', x: 3, y: 2, w: 3, h: 2 },
]

export const useLayoutStore = create<LayoutStore>()(
  persist(
    (set) => ({
      widgets: DEFAULT_WIDGETS,
      layout: DEFAULT_LAYOUT,
      editMode: false,

      addWidget: (type) =>
        set((s) => {
          const id = `${type}-${++_counter}`
          return {
            widgets: [...s.widgets, { id, type }],
            layout: [
              ...s.layout,
              { i: id, x: 0, y: Infinity, w: 3, h: 2, minW: 2, minH: 1 },
            ],
          }
        }),

      removeWidget: (id) =>
        set((s) => ({
          widgets: s.widgets.filter((w) => w.id !== id),
          layout: s.layout.filter((l) => l.i !== id),
        })),

      setLayout: (layout) => set({ layout }),
      toggleEdit: () => set((s) => ({ editMode: !s.editMode })),
    }),
    { name: 'homebox-layout' },
  ),
)
