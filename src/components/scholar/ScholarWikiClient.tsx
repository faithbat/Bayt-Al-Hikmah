'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Edit, Save, X, Clock, User, Zap } from 'lucide-react'
import { fetchRevisions, saveRevision } from '@/lib/supabase'
import { chatStream } from '@/lib/llm'
import type { Scholar, WikiRevision } from '@/types'
import { DISCIPLINE_COLORS } from '@/types'

interface Props {
  initialScholar: Scholar | null
  scholarId: string
}

function renderMd(md: string): string {
  return md
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold mt-4 mb-1 text-ink-800 dark:text-ink-100">$1</h3>')
    .replace(/^## (.+)$/gm,  '<h2 class="text-lg font-semibold mt-6 mb-2 text-ink-800 dark:text-ink-100 border-b border-ink-200 dark:border-ink-700 pb-1">$1</h2>')
    .replace(/^# (.+)$/gm,   '<h1 class="text-2xl font-bold mt-2 mb-3 text-ink-900 dark:text-ink-50">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g,    '<em>$1</em>')
    .replace(/^- (.+)$/gm,   '<li class="ml-4 list-disc text-sm">$1</li>')
    .replace(/^> (.+)$/gm,   '<blockquote class="border-l-2 border-gold-400 pl-3 my-2 italic text-ink-500 dark:text-ink-400 text-sm">$1</blockquote>')
    .replace(/\n\n/g, '</p><p class="text-sm text-ink-600 dark:text-ink-300 leading-relaxed mb-3">')
}

function defaultContent(s: Scholar): string {
  return `# ${s.name}

**${s.arabic_name}** (${s.born}–${s.died} CE) was a ${s.discipline} scholar born in ${s.city}.

## Biography

${s.description}

## Major Works

${s.works.map(w => `- ${w}`).join('\n')}

## Legacy

> ${s.fact}

## Further Reading

*This section is open for community contributions.*
`
}

export default function ScholarWikiClient({ initialScholar, scholarId }: Props) {
  const [scholar,     setScholar]     = useState<Scholar | null>(initialScholar)
  const [revisions,   setRevisions]   = useState<WikiRevision[]>([])
  const [revsLoaded,  setRevsLoaded]  = useState(false)
  const [editing,     setEditing]     = useState(false)
  const [content,     setContent]     = useState(
    initialScholar ? (initialScholar.wiki_content || defaultContent(initialScholar)) : ''
  )
  const [summary,     setSummary]     = useState('')
  const [saving,      setSaving]      = useState(false)
  const [llmGen,      setLlmGen]      = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const loadRevisions = async () => {
    if (revsLoaded) return
    const revs = await fetchRevisions(scholarId)
    setRevisions(revs)
    setRevsLoaded(true)
  }

  const handleSave = async () => {
    if (!scholar) return
    setSaving(true)
    try {
      const rev = await saveRevision({
        scholar_id:   scholar.id,
        content,
        edited_by:    'community',
        edit_summary: summary || 'Updated wiki content',
      })
      setRevisions(r => [rev, ...r])
      setScholar(s => s ? { ...s, wiki_content: content } : s)
      setEditing(false)
      setSummary('')
    } catch (e) { alert((e as Error).message) }
    finally { setSaving(false) }
  }

  const generateWithLLM = async () => {
    if (!scholar) return
    setLlmGen(true)
    try {
      let text = ''
      await chatStream(
        [{ role: 'user', content: `Write a comprehensive Wikipedia-style article about ${scholar.name} (${scholar.arabic_name}). Include biography, contributions, major works, influence, and legacy. Use markdown headings.` }],
        chunk => { text += chunk; setContent(text) }
      )
    } catch { alert('LLM not reachable. Is llama.cpp running?') }
    finally { setLlmGen(false) }
  }

  if (!scholar) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="text-4xl font-arabic text-ink-300">؟</div>
        <p className="text-sm text-ink-400">Scholar not found.</p>
        <Link href="/" className="text-xs text-gold-600 hover:underline">← Back to graph</Link>
      </div>
    )
  }

  const color = DISCIPLINE_COLORS[scholar.discipline]

  return (
    <div className="flex h-full overflow-hidden bg-white dark:bg-ink-900">
      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-ink-400 hover:text-ink-600 mb-6">
            <ArrowLeft size={12} /> Back to graph
          </Link>

          {/* Hero */}
          <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
            <div>
              <div className="font-arabic text-4xl leading-tight mb-1" style={{ color, direction: 'rtl' }}>
                {scholar.arabic_name}
              </div>
              <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-50">{scholar.name}</h1>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="text-xs px-2.5 py-0.5 rounded-full text-white font-medium" style={{ background: color }}>
                  {scholar.discipline}
                </span>
                <span className="text-xs text-ink-400">{scholar.born}–{scholar.died} CE</span>
                <span className="text-xs text-ink-400">📍 {scholar.city}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => { setShowHistory(h => !h); loadRevisions() }}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-ink-200 dark:border-ink-700 text-ink-500 hover:bg-ink-50 dark:hover:bg-ink-700"
              >
                <Clock size={11} /> History ({revisions.length})
              </button>
              {!editing ? (
                <button onClick={() => setEditing(true)}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-gold-300 text-gold-700 dark:text-gold-400 dark:border-gold-700 hover:bg-gold-50 dark:hover:bg-gold-900/20">
                  <Edit size={11} /> Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={generateWithLLM} disabled={llmGen}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-ink-200 dark:border-ink-700 text-ink-500 hover:bg-ink-50 disabled:opacity-50">
                    <Zap size={11} /> {llmGen ? 'Generating…' : 'AI draft'}
                  </button>
                  <button onClick={() => { setEditing(false); setContent(scholar.wiki_content || defaultContent(scholar)) }}
                    className="p-1.5 rounded-md text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-700">
                    <X size={14} />
                  </button>
                  <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md bg-gold-500 text-white hover:bg-gold-600 disabled:opacity-50">
                    <Save size={11} /> {saving ? 'Saving…' : 'Save'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="h-0.5 w-full mb-6 rounded" style={{ background: `linear-gradient(to right, ${color}, transparent)` }} />

          {editing ? (
            <div className="space-y-3">
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full h-[60vh] font-mono text-xs p-4 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900 text-ink-800 dark:text-ink-200 resize-none focus:outline-none focus:ring-1 focus:ring-gold-400"
              />
              <div>
                <label className="text-xs text-ink-400 block mb-1">Edit summary</label>
                <input type="text" value={summary} onChange={e => setSummary(e.target.value)}
                  placeholder="Describe your changes…"
                  className="input" />
              </div>
            </div>
          ) : (
            <div className="space-y-1"
              dangerouslySetInnerHTML={{ __html: renderMd(content) }} />
          )}
        </div>
      </div>

      {/* Revision history sidebar */}
      {showHistory && (
        <div className="w-64 border-l border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 overflow-y-auto flex-shrink-0">
          <div className="sticky top-0 px-4 py-3 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800">
            <div className="text-xs font-semibold text-ink-700 dark:text-ink-200">Revision History</div>
          </div>
          {revisions.length === 0 ? (
            <div className="p-4 text-xs text-ink-400">No revisions yet.</div>
          ) : (
            <div className="divide-y divide-ink-100 dark:divide-ink-700">
              {revisions.map(rev => (
                <div key={rev.id} className="px-4 py-3 hover:bg-ink-50 dark:hover:bg-ink-700">
                  <div className="flex items-center gap-1.5 mb-1">
                    <User size={10} className="text-ink-400" />
                    <span className="text-[10px] text-ink-500">{rev.edited_by}</span>
                  </div>
                  <div className="text-[10px] text-ink-400 mb-1">
                    {new Date(rev.created_at).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-ink-600 dark:text-ink-300 mb-2 line-clamp-2">
                    {rev.edit_summary}
                  </div>
                  <button
                    onClick={() => { setContent(rev.content); setShowHistory(false); setEditing(true); setSummary(`Restored from ${new Date(rev.created_at).toLocaleDateString()}`) }}
                    className="text-[10px] text-gold-600 dark:text-gold-400 hover:underline"
                  >
                    Restore this version
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
