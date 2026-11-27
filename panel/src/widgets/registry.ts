import { lazy } from 'react'
import type { ComponentType } from 'react'

export interface WidgetProps {
  id: string
  config?: Record<string, unknown>
}

export interface WidgetDef {
  label: string
  component: ComponentType<WidgetProps>
  defaultSize: { w: number; h: number }
}

export const WIDGET_REGISTRY: Record<string, WidgetDef> = {
  cpu:      { label: 'CPU',           component: lazy(() => import('./CpuWidget')),      defaultSize: { w: 3, h: 2 } },
  ram:      { label: 'RAM',           component: lazy(() => import('./RamWidget')),      defaultSize: { w: 3, h: 2 } },
  disk:     { label: 'Disk',          component: lazy(() => import('./DiskWidget')),     defaultSize: { w: 3, h: 2 } },
  net:      { label: 'Network',       component: lazy(() => import('./NetworkWidget')),  defaultSize: { w: 3, h: 2 } },
  gpu:      { label: 'GPU',           component: lazy(() => import('./GpuWidget')),      defaultSize: { w: 3, h: 2 } },
  battery:  { label: 'Battery',       component: lazy(() => import('./BatteryWidget')),  defaultSize: { w: 3, h: 2 } },
  media:    { label: 'Media',         component: lazy(() => import('./MediaWidget')),    defaultSize: { w: 4, h: 2 } },
  shortcut: { label: 'App Shortcut',  component: lazy(() => import('./ShortcutWidget')), defaultSize: { w: 2, h: 1 } },
  macro:    { label: 'Macro',         component: lazy(() => import('./MacroWidget')),    defaultSize: { w: 2, h: 1 } },
  audio:    { label: 'Audio Routing', component: lazy(() => import('./AudioWidget')),    defaultSize: { w: 3, h: 2 } },
  clock:    { label: 'Clock',         component: lazy(() => import('./ClockWidget')),    defaultSize: { w: 3, h: 2 } },
  weather:  { label: 'Weather',       component: lazy(() => import('./WeatherWidget')),  defaultSize: { w: 3, h: 3 } },
  calendar: { label: 'Calendar',      component: lazy(() => import('./CalendarWidget')), defaultSize: { w: 3, h: 3 } },
  notes:    { label: 'Notes',         component: lazy(() => import('./NotesWidget')),    defaultSize: { w: 3, h: 3 } },
  claude:   { label: 'Claude Code',   component: lazy(() => import('./ClaudeWidget')),   defaultSize: { w: 3, h: 2 } },
  news:      { label: 'News',          component: lazy(() => import('./NewsWidget')),       defaultSize: { w: 4, h: 4 } },
  spotify:   { label: 'Spotify',       component: lazy(() => import('./SpotifyWidget')),   defaultSize: { w: 3, h: 3 } },
  pomodoro:  { label: 'Pomodoro',      component: lazy(() => import('./PomodoroWidget')),  defaultSize: { w: 2, h: 3 } },
  countdown: { label: 'Countdown',     component: lazy(() => import('./CountdownWidget')), defaultSize: { w: 3, h: 3 } },
  health:    { label: 'Health',        component: lazy(() => import('./HealthWidget')),    defaultSize: { w: 3, h: 4 } },
  jarvis:    { label: 'Jarvis',        component: lazy(() => import('./JarvisWidget')),    defaultSize: { w: 3, h: 4 } },
}
