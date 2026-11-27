import { useEffect, useRef, useState } from 'react'
import { fetchJson } from '../api/rest'
import { agentBase } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

export default function NotesWidget({ id }: WidgetProps) {
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    fetchJson<{ content: string }>('/integrations/notes')
      .then((d) => setText(d.content))
      .catch(() => {})
  }, [])

  const onChange = (val: string) => {
    setText(val)
    setSaved(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      try {
        await fetch(`${agentBase}/integrations/notes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: val }),
        })
        setSaved(true)
      } catch {}
    }, 800)
  }

  return (
    <BaseWidget id={id} title={`Notes${saved ? '' : ' ·'}`} accent="text-lime-400">
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-full resize-none bg-transparent text-xs text-zinc-300 outline-none placeholder-zinc-700 leading-relaxed"
        placeholder="Start typing…"
        spellCheck={false}
      />
    </BaseWidget>
  )
}
