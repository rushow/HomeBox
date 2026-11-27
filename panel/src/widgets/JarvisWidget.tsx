import { useEffect, useRef, useState } from 'react'
import { agentBase } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}

type State = 'idle' | 'listening' | 'thinking' | 'speaking'
interface Turn { role: 'user' | 'jarvis'; text: string }

function mkRec(): SpeechRecognition | null {
  const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition
  return SR ? new SR() : null
}

async function getVoice(): Promise<SpeechSynthesisVoice | null> {
  const ss = window.speechSynthesis
  if (!ss) return null
  let voices = ss.getVoices()
  if (!voices.length) {
    await new Promise<void>((r) => {
      ss.addEventListener('voiceschanged', () => r(), { once: true })
      setTimeout(r, 2000)
    })
    voices = ss.getVoices()
  }
  return (
    voices.find((v) => /samantha|karen|google us english/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith('en')) ??
    voices[0] ?? null
  )
}

function OrbButton({ state, onClick }: { state: State; onClick: () => void }) {
  const cfg = {
    idle:      { color: '#6366f1', icon: 'J',  pulse: false },
    listening: { color: '#22d3ee', icon: '🎤', pulse: true  },
    thinking:  { color: '#a78bfa', icon: '…',  pulse: false },
    speaking:  { color: '#34d399', icon: '🔊', pulse: true  },
  }[state]

  return (
    <button onClick={onClick} className="relative focus:outline-none group">
      {cfg.pulse && (
        <span className="absolute inset-0 rounded-full animate-ping opacity-30"
          style={{ backgroundColor: cfg.color }} />
      )}
      <div
        className="relative w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold transition-all duration-300 select-none"
        style={{
          background: `radial-gradient(circle at 35% 35%, ${cfg.color}dd, ${cfg.color}66)`,
          boxShadow: `0 0 24px ${cfg.color}66, inset 0 1px 0 rgba(255,255,255,0.1)`,
        }}
      >
        {cfg.icon}
      </div>
    </button>
  )
}

export default function JarvisWidget({ id }: WidgetProps) {
  const [state, setState]      = useState<State>('idle')
  const [interim, setInterim]  = useState('')
  const [history, setHistory]  = useState<Turn[]>([])
  const [error, setError]      = useState('')
  const [textInput, setTextInput] = useState('')
  const [showText, setShowText]= useState(false)

  const recRef      = useRef<SpeechRecognition | null>(null)
  const stateRef    = useRef<State>('idle')
  const histRef     = useRef<HTMLDivElement>(null)
  const thinkRef    = useRef<ReturnType<typeof setTimeout>>()

  const setS = (s: State) => { stateRef.current = s; setState(s) }

  useEffect(() => {
    if (!mkRec()) setError('Speech recognition not supported. Use Chrome.')
  }, [])

  useEffect(() => {
    if (histRef.current) histRef.current.scrollTop = histRef.current.scrollHeight
  }, [history])

  useEffect(() => () => {
    recRef.current?.abort()
    window.speechSynthesis?.cancel()
    clearTimeout(thinkRef.current)
  }, [])

  const speak = async (text: string) => {
    const ss = window.speechSynthesis
    if (!ss) { setS('idle'); return }
    ss.cancel()
    setS('speaking')
    const utt = new SpeechSynthesisUtterance(text)
    utt.rate = 1.05
    utt.pitch = 0.9
    const voice = await getVoice()
    if (voice) utt.voice = voice
    utt.onend   = () => setS('idle')
    utt.onerror = () => setS('idle')
    ss.speak(utt)
    // Chrome bug: sometimes pauses immediately — kick it
    setTimeout(() => { if (ss.paused) ss.resume() }, 100)
  }

  const sendQuery = async (query: string) => {
    const q = query.trim()
    if (!q) { setS('idle'); return }
    setHistory((h) => [...h, { role: 'user', text: q }])
    setS('thinking')
    setError('')
    clearTimeout(thinkRef.current)
    thinkRef.current = setTimeout(() => {
      if (stateRef.current === 'thinking') { setS('idle'); setError('Request timed out.') }
    }, 15000)
    try {
      const res = await fetch(`${agentBase}/integrations/jarvis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const { reply } = await res.json()
      clearTimeout(thinkRef.current)
      setHistory((h) => [...h, { role: 'jarvis', text: reply }])
      speak(reply)
    } catch (e) {
      clearTimeout(thinkRef.current)
      const msg = 'Could not reach agent.'
      setHistory((h) => [...h, { role: 'jarvis', text: msg }])
      setError(String(e))
      speak(msg)
    }
  }

  const startListening = () => {
    recRef.current?.abort()
    const rec = mkRec()
    if (!rec) { setError('Speech recognition not supported. Use Chrome.'); return }
    recRef.current = rec
    rec.lang = 'en-US'
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1

    setInterim('')
    setError('')
    setS('listening')

    rec.onresult = (e) => {
      const idx = e.resultIndex
      const t   = e.results[idx][0].transcript
      if (e.results[idx].isFinal) {
        setInterim('')
        rec.stop()
        sendQuery(t)
      } else {
        setInterim(t)
      }
    }

    rec.onerror = (e) => {
      setS('idle')
      if (e.error === 'not-allowed')  setError('Mic access denied — allow it in Chrome settings.')
      else if (e.error === 'no-speech') setError('No speech detected — try again.')
      else if (e.error !== 'aborted') setError(`Mic error: ${e.error}`)
    }

    rec.onend = () => {
      if (stateRef.current === 'listening') setS('idle')
    }

    try {
      rec.start()
    } catch (e) {
      setS('idle')
      setError(`Could not start mic: ${e}`)
    }
  }

  const handleOrb = () => {
    if (state === 'speaking') {
      window.speechSynthesis?.cancel()
      setS('idle')
    } else if (state === 'listening') {
      recRef.current?.stop()   // triggers isFinal on what was heard
    } else if (state === 'idle') {
      startListening()
    }
  }

  const handleTextSend = () => {
    const q = textInput.trim()
    if (!q) return
    setTextInput('')
    setShowText(false)
    sendQuery(q)
  }

  const label: Record<State, string> = {
    idle:      'Tap to talk',
    listening: interim || 'Listening…',
    thinking:  'Thinking…',
    speaking:  'Speaking — tap to stop',
  }
  const labelColor: Record<State, string> = {
    idle:      'text-zinc-500',
    listening: 'text-cyan-400',
    thinking:  'text-purple-400',
    speaking:  'text-emerald-400',
  }

  return (
    <BaseWidget id={id} title="Jarvis" accent="text-indigo-400">
      <div className="flex flex-col h-full gap-2">
        {/* Orb */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <OrbButton state={state} onClick={handleOrb} />
          <p className={`text-xs text-center transition-colors ${labelColor[state]}`}>
            {label[state]}
          </p>
          {error && <p className="text-[10px] text-red-400 text-center px-2">{error}</p>}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div ref={histRef} className="flex-1 min-h-0 overflow-y-auto space-y-1.5">
            {history.map((t, i) => (
              <div key={i} className={`text-xs rounded-lg px-2.5 py-1.5 leading-relaxed ${
                t.role === 'user'
                  ? 'bg-zinc-800 text-zinc-300 ml-4'
                  : 'bg-indigo-500/15 text-indigo-200 mr-4'
              }`}>{t.text}</div>
            ))}
          </div>
        )}

        {/* Text input + clear */}
        <div className="mt-auto space-y-1.5">
          {showText && (
            <div className="flex gap-1.5">
              <input
                autoFocus
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleTextSend() }}
                placeholder="Ask Jarvis…"
                className="flex-1 text-xs bg-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-200 outline-none placeholder-zinc-600"
              />
              <button onClick={handleTextSend}
                className="text-indigo-400 hover:text-indigo-300 px-2 text-sm">↵</button>
              <button onClick={() => setShowText(false)}
                className="text-zinc-600 hover:text-zinc-400 text-xs px-1">✕</button>
            </div>
          )}
          <div className="flex justify-between">
            <button onClick={() => setShowText((v) => !v)}
              className="text-[10px] text-zinc-700 hover:text-zinc-500 transition-colors">
              {showText ? 'hide keyboard' : 'type instead'}
            </button>
            {history.length > 0 && (
              <button onClick={() => setHistory([])}
                className="text-[10px] text-zinc-700 hover:text-zinc-500 transition-colors">
                clear
              </button>
            )}
          </div>
        </div>
      </div>
    </BaseWidget>
  )
}
