'use client'
import { useState } from 'react'
import Link from 'next/link'           // next/link — not react-router-dom
import { Search, Plus, Network, Map, BookOpen, X, Moon, Sun } from 'lucide-react'
import { useGraphStore } from '@/store/graphStore'
import { DISCIPLINE_COLORS, type Discipline } from '@/types'
import AddModal from '@/components/scholar/ScholarForm'

const DISCIPLINES: (Discipline | 'all')[] = [
  'all','philosophy','medicine','mathematics','science','history',
  'theology','geography','chemistry','jurisprudence','literature','astronomy',
]

interface Props {
  darkMode: boolean
  toggleDark: () => void
}

export default function Navbar({ darkMode, toggleDark }: Props) {
  const { searchQuery, setSearch, disciplineFilter, setFilter, view, setView, filteredNodes } = useGraphStore()
  const [addModal,    setAddModal]    = useState<'scholar' | 'connection' | null>(null)
  const [showFilters, setShowFilters] = useState(false)

  const views = [
    { id: 'graph', icon: Network,   label: 'Graph' },
    { id: 'map',   icon: Map,       label: 'Map'   },
    { id: 'wiki',  icon: BookOpen,  label: 'Wiki'  },
  ] as const

  return (
    <>
      <header className="h-12 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 flex items-center gap-3 px-4 flex-shrink-0 z-20">
        {/* Logo — Link to home */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0 no-underline">
          <span className="font-arabic text-xl text-gold-500 leading-none">ب</span>
          <span className="font-semibold text-sm text-ink-800 dark:text-ink-100 hidden sm:block">
            Bayt al-Hikmah
          </span>
        </Link>

        {/* View switcher */}
        <div className="flex border border-ink-200 dark:border-ink-700 rounded-md overflow-hidden">
          {views.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs transition-colors ${
                view === id
                  ? 'bg-gold-500 text-white'
                  : 'text-ink-500 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-ink-700'
              }`}
            >
              <Icon size={12} />
              <span className="hidden sm:block">{label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-300" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search scholars, cities, works…"
            className="w-full pl-8 pr-8 py-1.5 text-xs rounded-md border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-700 text-ink-700 dark:text-ink-200 placeholder:text-ink-300 focus:outline-none focus:ring-1 focus:ring-gold-400"
          />
          {searchQuery && (
            <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-500">
              <X size={11} />
            </button>
          )}
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setShowFilters(f => !f)}
          className={`text-xs px-2.5 py-1.5 rounded-md border transition-colors flex items-center gap-1 ${
            disciplineFilter !== 'all'
              ? 'border-gold-400 text-gold-700 dark:text-gold-400 bg-gold-50 dark:bg-gold-900/20'
              : 'border-ink-200 dark:border-ink-700 text-ink-500 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-ink-700'
          }`}
        >
          {disciplineFilter === 'all' ? 'Filter' : disciplineFilter}
          <span className="font-medium text-ink-400 dark:text-ink-500 ml-1">{filteredNodes.length}</span>
        </button>

        {/* Add buttons */}
        <div className="flex gap-1 flex-shrink-0">
          <button
            onClick={() => setAddModal('scholar')}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-gold-300 dark:border-gold-700 text-gold-700 dark:text-gold-400 hover:bg-gold-50 dark:hover:bg-gold-900/20"
          >
            <Plus size={11} /> Scholar
          </button>
          <button
            onClick={() => setAddModal('connection')}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-ink-200 dark:border-ink-700 text-ink-600 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-ink-700"
          >
            <Plus size={11} /> Link
          </button>
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={toggleDark}
          className="p-1.5 rounded-md text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-700 flex-shrink-0"
        >
          {darkMode ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </header>

      {/* Discipline filter bar */}
      {showFilters && (
        <div className="flex gap-1.5 px-4 py-2 border-b border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800/50 flex-wrap flex-shrink-0">
          {DISCIPLINES.map(d => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              className={`text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${
                disciplineFilter === d
                  ? 'text-white border-transparent'
                  : 'border-ink-200 dark:border-ink-700 text-ink-600 dark:text-ink-400 hover:border-ink-300'
              }`}
              style={
                disciplineFilter === d
                  ? { background: d === 'all' ? '#6b6760' : DISCIPLINE_COLORS[d as Discipline] }
                  : {}
              }
            >
              {d === 'all' ? 'All disciplines' : d}
            </button>
          ))}
        </div>
      )}

      {addModal && <AddModal mode={addModal} onClose={() => setAddModal(null)} />}
    </>
  )
}
