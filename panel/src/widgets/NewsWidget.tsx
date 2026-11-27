import { useEffect, useRef, useState } from 'react'
import { fetchJson } from '../api/rest'
import BaseWidget from './BaseWidget'
import type { WidgetProps } from './registry'

interface Article {
  title: string
  link: string
  desc: string
  pub: string
  source: string
  region: string
}

const REGION_COLOR: Record<string, string> = {
  regina:       'bg-indigo-500/20 text-indigo-300',
  saskatchewan: 'bg-purple-500/20 text-purple-300',
  canada:       'bg-red-500/20 text-red-300',
  world:        'bg-zinc-600/40 text-zinc-400',
}

const REGION_LABEL: Record<string, string> = {
  regina:       'Regina',
  saskatchewan: 'SK',
  canada:       'Canada',
  world:        'World',
}

export default function NewsWidget({ id }: WidgetProps) {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchJson<Article[]>('/integrations/news')
      .then(setArticles)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <BaseWidget id={id} title="News" accent="text-sky-400">
      <div ref={scrollRef} className="h-full overflow-y-auto space-y-2 pr-0.5">
        {loading && (
          <p className="text-xs text-zinc-600 animate-pulse pt-1">Fetching news…</p>
        )}
        {!loading && articles.length === 0 && (
          <p className="text-xs text-zinc-600 pt-1">No articles loaded</p>
        )}
        {articles.map((a, i) => (
          <a
            key={i}
            href={a.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className="flex items-start gap-2 py-1.5 border-b border-zinc-800 last:border-0">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${REGION_COLOR[a.region] ?? REGION_COLOR.world}`}>
                    {REGION_LABEL[a.region] ?? a.region}
                  </span>
                  <span className="text-[10px] text-zinc-600 truncate">{a.source}</span>
                </div>
                <p className="text-xs font-medium text-zinc-200 group-hover:text-white leading-tight line-clamp-2 transition-colors">
                  {a.title}
                </p>
              </div>
            </div>
          </a>
        ))}
      </div>
    </BaseWidget>
  )
}
