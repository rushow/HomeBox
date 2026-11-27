import { Component } from 'react'
import type { ReactNode } from 'react'

interface Props {
  id: string
  children: ReactNode
}

interface State {
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="bg-zinc-900 border border-red-900/40 rounded-xl h-full flex flex-col items-center justify-center gap-1 px-3">
          <span className="text-xs text-red-400 font-medium">Widget error</span>
          <span className="text-[10px] text-zinc-600 text-center break-all">
            {this.state.error.message.slice(0, 80)}
          </span>
        </div>
      )
    }
    return this.props.children
  }
}
