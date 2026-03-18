'use client'
// 'use client' tells Next.js: "this component runs in the browser"
// Without it, Next.js tries to render on the server — which breaks
// Zustand, D3, window/document access, useState, useEffect, etc.
//
// Rule of thumb:
//   - Anything with hooks (useState, useEffect) → 'use client'
//   - Anything with browser APIs (window, document) → 'use client'
//   - Pure display with no interactivity → can be Server Component

import { useEffect, useState } from 'react'
import { useGraphStore } from '@/store/graphStore'
import { IS_DEMO } from '@/lib/supabase'
import Navbar from '@/components/ui/Navbar'
import GraphPage from '@/components/GraphPage'

export default function AppShell() {
  const [dark, setDark] = useState(false)
  const { load, loading, error } = useGraphStore()

  // Detect system dark mode preference on mount
  useEffect(() => {
    setDark(window.matchMedia('(prefers-color-scheme: dark)').matches)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => { load() }, [load])

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4">
        <div className="font-arabic text-5xl text-gold-500 animate-pulse">بيت الحكمة</div>
        <div className="text-sm text-ink-400 animate-pulse">Loading the House of Wisdom…</div>
        <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 p-8">
        <div className="font-arabic text-4xl text-red-400">خطأ</div>
        <div className="text-sm font-semibold">Supabase connection failed</div>
        <pre className="text-xs text-red-400 bg-red-50 dark:bg-red-900/20 p-4 rounded-lg max-w-lg w-full overflow-x-auto">{error}</pre>
        <div className="text-xs text-ink-400 text-center max-w-sm">
          Set <code className="font-mono bg-ink-100 dark:bg-ink-800 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
          <code className="font-mono bg-ink-100 dark:bg-ink-800 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code className="font-mono bg-ink-100 dark:bg-ink-800 px-1 rounded">.env.local</code>
        </div>
        <button onClick={() => load()} className="text-sm px-4 py-2 rounded-lg bg-gold-500 text-white hover:bg-gold-600">
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {IS_DEMO && (
        <div className="bg-gold-100 dark:bg-gold-900/30 border-b border-gold-200 dark:border-gold-800 px-4 py-1.5 text-xs text-gold-800 dark:text-gold-300 flex-shrink-0">
          <strong>Demo mode</strong> — add Supabase keys to <code className="font-mono bg-gold-200/60 px-1 rounded">.env.local</code> to enable persistence.
        </div>
      )}
      <Navbar darkMode={dark} toggleDark={() => setDark(d => !d)} />
      <GraphPage />
    </div>
  )
}
