'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { X, ExternalLink, BookOpen, Zap, MapPin, ChevronRight } from 'lucide-react'
import { useGraphStore } from '@/store/graphStore'
import { DISCIPLINE_COLORS, CONNECTION_LABELS, type Scholar } from '@/types'
import { chatStream } from '@/lib/llm'

export default function ScholarPanel() {
  const { selectedId, scholars, connections, setSelected, sidebarOpen, setSidebarOpen } = useGraphStore()
  const [llmBio,     setLlmBio]     = useState('')
  const [llmLoading, setLlmLoading] = useState(false)
  const [llmError,   setLlmError]   = useState('')

  const scholar: Scholar | undefined = scholars.find(s => s.id === selectedId)
  const related = connections
    .filter(c => c.source_id === selectedId || c.target_id === selectedId)
    .map(c => {
      const otherId = c.source_id === selectedId ? c.target_id : c.source_id
      const other   = scholars.find(s => s.id === otherId)
      const dir     = c.source_id === selectedId ? '→' : '←'
      return { conn: c, other, dir }
    })

  useEffect(() => { setLlmBio(''); setLlmError('') }, [selectedId])

  const handleAISummary = async () => {
    if (!scholar) return
    setLlmLoading(true); setLlmBio(''); setLlmError('')
    try {
      await chatStream(
        [{ role: 'user', content: `Give a 3-sentence scholarly summary of ${scholar.name} (${scholar.arabic_name}), their most important contribution, and their lasting legacy.` }],
        chunk => setLlmBio(prev => prev + chunk)
      )
    } catch (e) {
      setLlmError('LLM not reachable. Start llama.cpp and check NEXT_PUBLIC or server .env.')
    } finally {
      setLlmLoading(false)
    }
  }

  if (!sidebarOpen || !scholar) return null
  const color = DISCIPLINE_COLORS[scholar.discipline]

  return (
    <aside className="w-72 flex-shrink-0 border-l border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white dark:bg-ink-800 border-b border-ink-200 dark:border-ink-700">
        <div className="flex items-start justify-between p-4 pb-2">
          <div>
            <div className="font-arabic text-2xl leading-tight" style={{ color, direction: 'rtl' }}>
              {scholar.arabic_name}
            </div>
            <h2 className="text-sm font-semibold text-ink-800 dark:text-ink-100 mt-0.5">
              {scholar.name}
            </h2>
          </div>
          <button onClick={() => { setSelected(null); setSidebarOpen(false) }}
            className="p-1 rounded hover:bg-ink-100 dark:hover:bg-ink-700 text-ink-400">
            <X size={14} />
          </button>
        </div>
        <div className="flex items-center gap-2 px-4 pb-3 flex-wrap">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full text-white" style={{ background: color }}>
            {scholar.discipline}
          </span>
          <span className="text-[10px] text-ink-400 flex items-center gap-1">
            <MapPin size={10} />{scholar.city}
          </span>
          <span className="text-[10px] text-ink-400">{scholar.born}–{scholar.died}</span>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-5">
        {/* Biography */}
        <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{scholar.description}</p>

        {/* AI Summary */}
        <div>
          <button onClick={handleAISummary} disabled={llmLoading}
            className="w-full text-xs flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md border border-ink-200 dark:border-ink-600 hover:bg-ink-50 dark:hover:bg-ink-700 disabled:opacity-50 text-ink-600 dark:text-ink-300">
            <Zap size={11} />
            {llmLoading ? 'Generating…' : 'AI summary (llama.cpp)'}
          </button>
          {llmError && <p className="text-[10px] text-red-500 mt-1">{llmError}</p>}
          {llmBio && (
            <div className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300 p-3 rounded-md bg-gold-50 dark:bg-ink-700 border-l-2 border-gold-400">
              {llmBio}
            </div>
          )}
        </div>

        {/* Works */}
        <div>
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-ink-400 mb-2 flex items-center gap-1">
            <BookOpen size={10} /> Major Works
          </h3>
          <ul className="space-y-1">
            {scholar.works.map(w => (
              <li key={w} className="text-xs text-ink-600 dark:text-ink-300 flex items-start gap-1.5">
                <span className="mt-1.5 w-1 h-1 rounded-full bg-gold-400 flex-shrink-0" />{w}
              </li>
            ))}
          </ul>
        </div>

        {/* Fact */}
        {scholar.fact && (
          <div className="p-3 rounded-md bg-ink-50 dark:bg-ink-700 border-l-2 border-gold-400">
            <p className="text-xs italic text-ink-600 dark:text-ink-300 leading-relaxed">{scholar.fact}</p>
          </div>
        )}

        {/* Connections */}
        {related.length > 0 && (
          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-ink-400 mb-2">Connections</h3>
            <div className="space-y-1">
              {related.map(({ conn, other, dir }) => other && (
                <button key={conn.id} onClick={() => setSelected(other.id)}
                  className="w-full flex items-center gap-2 p-2 rounded-md hover:bg-ink-50 dark:hover:bg-ink-700 text-left group">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: DISCIPLINE_COLORS[other.discipline] }} />
                  <span className="flex-1 text-xs text-ink-700 dark:text-ink-200 truncate">{other.name}</span>
                  <span className="text-[10px] text-ink-400">{dir} {CONNECTION_LABELS[conn.type].toLowerCase()}</span>
                  <ChevronRight size={10} className="text-ink-300" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Wiki link — next/link */}
        <Link href={`/scholar/${scholar.id}`}
          className="flex items-center justify-center gap-1.5 w-full py-2 text-xs font-medium rounded-md border border-gold-300 text-gold-700 dark:text-gold-400 dark:border-gold-700 hover:bg-gold-50 dark:hover:bg-gold-900/20">
          <ExternalLink size={11} /> Open full wiki page
        </Link>
      </div>
    </aside>
  )
}
