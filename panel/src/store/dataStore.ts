import { create } from 'zustand'

export interface CpuData {
  percent: number
  temp: number | null
  cores: number[]
  freq_mhz: number | null
}

export interface RamData {
  used_gb: number
  total_gb: number
  percent: number
}

export interface DiskData {
  used_gb: number
  total_gb: number
  percent: number
}

export interface NetData {
  up_mbps: number
  down_mbps: number
}

export interface GpuData {
  percent: number
  vram_used_gb: number
  vram_total_gb: number
  temp: number
  name: string
}

export interface BatteryData {
  percent: number
  charging: boolean
  time_left_min: number | null
}

export interface MediaData {
  title: string
  artist: string
  playing: boolean
}

export interface ClaudeData {
  tokens_used: number
  tokens_limit: number
  sessions: number
}

export interface AgentData {
  ts: number
  cpu?: CpuData
  ram?: RamData
  disk?: DiskData
  net?: NetData
  gpu?: GpuData | null
  battery?: BatteryData | null
  media?: MediaData | null
  claude?: ClaudeData | null
}

export interface HistoryPoint {
  ts: number
  cpu: number
  down: number
}

interface DataStore {
  data: AgentData | null
  history: HistoryPoint[]
  setData: (d: AgentData) => void
}

export const useDataStore = create<DataStore>((set) => ({
  data: null,
  history: [],
  setData: (d) =>
    set((s) => ({
      data: d,
      history: [
        ...s.history.slice(-59),
        {
          ts: d.ts,
          cpu: d.cpu?.percent ?? 0,
          down: d.net?.down_mbps ?? 0,
        },
      ],
    })),
}))
