'use client'
import { useState, useRef, useEffect } from 'react'
import dynamic from 'next/dynamic'     // next/dynamic — lazy load browser-only libs
import { MessageSquare } from 'lucide-react'
import { useGraphStore } from '@/store/graphStore'
import ScholarPanel from '@/components/scholar/ScholarPanel'
import LLMChat from '@/components/llm/LLMChat'
import WikiIndexPage from '@/components/wiki/WikiIndexPage'

// Dynamic imports with ssr: false — D3 and Leaflet use browser APIs
// (window, document) that don't exist on the server.
// next/dynamic with ssr:false = "only load this in the browser"
// This is the Next.js equivalent of React.lazy() but with SSR control.
const KnowledgeGraph = dynamic(() => import('@/components/graph/KnowledgeGraph'), { ssr: false })
const GeoMap         = dynamic(() => import('@/components/map/GeoMap'),           { ssr: false })
const TimelineSlider = dynamic(() => import('@/components/graph/TimelineSlider'), { ssr: false })

export default function GraphPage() {
  const { view, sidebarOpen } = useGraphStore()
  const [chatOpen,  setChatOpen]  = useState(false)
  const [chatWidth, setChatWidth] = useState(320)
  const dragging = useRef(false)

  // Drag-to-resize the chat panel
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return
      setChatWidth(Math.max(240, Math.min(520, window.innerWidth - e.clientX)))
    }
    const onUp = () => { dragging.current = false }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [])

  return (
    <div className="flex-1 flex overflow-hidden relative">
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-hidden">
          {view === 'graph' && <KnowledgeGraph />}
          {view === 'map'   && <GeoMap />}
          {view === 'wiki'  && (
            <div className="h-full overflow-y-auto bg-white dark:bg-ink-900">
              <WikiIndexPage />
            </div>
          )}
        </div>
        {(view === 'graph' || view === 'map') && <TimelineSlider />}
      </div>

      {/* Scholar detail sidebar */}
      {sidebarOpen && view !== 'wiki' && <ScholarPanel />}

      {/* AI chat toggle button */}
      <button
        onClick={() => setChatOpen(o => !o)}
        className={`absolute bottom-16 right-4 z-20 flex items-center gap-1.5 px-3 py-2 rounded-full shadow-md text-xs font-medium transition-all ${
          chatOpen
            ? 'bg-gold-500 text-white'
            : 'bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-gold-300'
        }`}
      >
        <MessageSquare size={13} />
        {chatOpen ? 'Close AI' : 'Ask AI'}
      </button>

      {/* Resizable AI chat panel */}
      {chatOpen && (
        <div
          className="flex-shrink-0 border-l border-ink-200 dark:border-ink-700 relative"
          style={{ width: chatWidth }}
        >
          {/* Drag handle */}
          <div
            onMouseDown={() => { dragging.current = true }}
            className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-gold-300/40 transition-colors z-10"
          />
          <LLMChat />
        </div>
      )}
    </div>
  )
}
