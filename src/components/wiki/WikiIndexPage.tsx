'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { useGraphStore } from '@/store/graphStore'
import { DISCIPLINE_COLORS } from '@/types'

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export default function WikiIndexPage() {
  const { scholars } = useGraphStore()
  const [search, setSearch] = useState('')
  const [activeLetter, setActiveLetter] = useState<string | null>(null)

  const filtered = scholars.filter(s => {
    const q = search.toLowerCase()
    if (q) return s.name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q)
    if (activeLetter) return s.name[0].toUpperCase() === activeLetter
    return true
  }).sort((a, b) => a.name.localeCompare(b.name))

  const grouped: Record<string, typeof filtered> = {}
  filtered.forEach(s => {
    const l = s.name[0].toUpperCase()
    if (!grouped[l]) grouped[l] = []
    grouped[l].push(s)
  })

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-50 mb-1">Scholar Index</h1>
        <p className="text-sm text-ink-400">{scholars.length} scholars documented · Community-editable Wikipedia</p>
      </div>

      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <input type="text" value={search}
          onChange={e => { setSearch(e.target.value); setActiveLetter(null) }}
          placeholder="Search by name or city…"
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-ink-700 dark:text-ink-200 placeholder:text-ink-300 focus:outline-none focus:ring-1 focus:ring-gold-400"
        />
      </div>

      <div className="flex flex-wrap gap-1 mb-6">
        <button onClick={() => { setActiveLetter(null); setSearch('') }}
          className={`text-[11px] px-2 py-0.5 rounded font-medium ${!activeLetter && !search ? 'bg-gold-500 text-white' : 'text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-700'}`}>
          All
        </button>
        {ALPHA.map(l => {
          const has = scholars.some(s => s.name[0].toUpperCase() === l)
          return (
            <button key={l} onClick={() => { setActiveLetter(l); setSearch('') }} disabled={!has}
              className={`text-[11px] w-6 h-6 flex items-center justify-center rounded font-medium transition-colors ${
                activeLetter === l ? 'bg-gold-500 text-white' : has ? 'text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-700' : 'text-ink-200 dark:text-ink-700 cursor-default'
              }`}>{l}
            </button>
          )
        })}
      </div>

      <div className="space-y-8">
        {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([letter, list]) => (
          <div key={letter}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-lg font-bold text-gold-500">{letter}</span>
              <div className="flex-1 h-px bg-ink-100 dark:bg-ink-700" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {list.map(s => (
                <Link key={s.id} href={`/scholar/${s.id}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-ink-100 dark:border-ink-700 hover:border-gold-300 dark:hover:border-gold-700 hover:bg-gold-50/50 dark:hover:bg-gold-900/10 transition-colors group">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: DISCIPLINE_COLORS[s.discipline] }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-ink-800 dark:text-ink-100 group-hover:text-gold-700 dark:group-hover:text-gold-400 truncate">{s.name}</div>
                    <div className="text-[11px] text-ink-400 flex gap-2">
                      <span>{s.born}–{s.died}</span><span>·</span><span>{s.city}</span>
                    </div>
                  </div>
                  <div className="font-arabic text-sm text-ink-300 dark:text-ink-600 flex-shrink-0" dir="rtl">{s.arabic_name}</div>
                </Link>
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-ink-300 dark:text-ink-600">
            <div className="font-arabic text-4xl mb-2">؟</div>
            <p className="text-sm">No scholars found.</p>
          </div>
        )}
      </div>
    </div>
  )
}
