import { useEffect, useRef } from 'react'
import { useDataStore } from '../store/dataStore'

const AGENT_WS = import.meta.env.VITE_AGENT_WS ?? 'ws://127.0.0.1:8765/ws'

export function useAgentSocket() {
  const wsRef = useRef<WebSocket | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    function connect() {
      const ws = new WebSocket(AGENT_WS)
      wsRef.current = ws

      ws.onmessage = (e) => {
        try {
          useDataStore.getState().setData(JSON.parse(e.data))
        } catch {}
      }

      ws.onclose = () => {
        timerRef.current = setTimeout(connect, 2000)
      }

      ws.onerror = () => {
        ws.close()
      }
    }

    connect()

    return () => {
      clearTimeout(timerRef.current)
      wsRef.current?.close()
    }
  }, [])
}
