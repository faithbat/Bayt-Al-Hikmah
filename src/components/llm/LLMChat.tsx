'use client'
import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Wifi } from 'lucide-react'
import { chatStream, checkLLMStatus } from '@/lib/llm'
import type { ChatMessage } from '@/types'

const QUICK_PROMPTS = [
  'Who was the greatest physician of the Islamic Golden Age?',
  'Explain the relationship between Al-Farabi and Ibn Sina',
  'What was the House of Wisdom in Baghdad?',
  'How did Islamic scholars preserve Greek knowledge?',
  'Who founded algebra and why is it called that?',
]

export default function LLMChat() {
  const [messages,  setMessages]  = useState<ChatMessage[]>([])
  const [input,     setInput]     = useState('')
  const [streaming, setStreaming] = useState(false)
  const [online,    setOnline]    = useState<boolean | null>(null)
  const [streamBuf, setStreamBuf] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { checkLLMStatus().then(setOnline) }, [])
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, streamBuf])

  const send = async () => {
    const text = input.trim()
    if (!text || streaming) return
    setInput('')
    const userMsg: ChatMessage = { role: 'user', content: text }
    setMessages(m => [...m, userMsg])
    setStreaming(true); setStreamBuf('')
    try {
      let full = ''
      await chatStream([...messages, userMsg], chunk => {
        full += chunk; setStreamBuf(full)
      })
      setMessages(m => [...m, { role: 'assistant', content: full }])
    } catch (e) {
      setMessages(m => [...m, { role: 'assistant', content: `⚠️ ${(e as Error).message}` }])
    } finally { setStreamBuf(''); setStreaming(false) }
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-ink-900">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-ink-200 dark:border-ink-700 flex-shrink-0">
        <div className="p-1.5 rounded-md bg-gold-100 dark:bg-gold-900/30">
          <Bot size={16} className="text-gold-600 dark:text-gold-400" />
        </div>
        <div>
          <div className="text-sm font-semibold text-ink-800 dark:text-ink-100">Al-Mustawda — AI Scholar</div>
          <div className="text-[11px] text-ink-400 flex items-center gap-1.5">
            <Wifi size={10} className={online === true ? 'text-green-500' : 'text-red-400'} />
            {online === null ? 'Checking llama.cpp…' : online ? 'llama.cpp connected' : 'offline — start llama-server on port 8080'}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="space-y-3">
            <div className="text-center py-6">
              <div className="font-arabic text-4xl text-gold-500 mb-2">المستودع</div>
              <p className="text-sm text-ink-500 dark:text-ink-400">Ask anything about Islamic scholarship.</p>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {QUICK_PROMPTS.map(p => (
                <button key={p} onClick={() => setInput(p)}
                  className="text-left text-xs px-3 py-2 rounded-md border border-ink-200 dark:border-ink-700 hover:bg-ink-50 dark:hover:bg-ink-800 text-ink-600 dark:text-ink-300 transition-colors">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-gold-100 dark:bg-gold-900/40' : 'bg-ink-100 dark:bg-ink-700'}`}>
              {m.role === 'user'
                ? <User size={13} className="text-gold-600 dark:text-gold-400" />
                : <Bot  size={13} className="text-ink-500 dark:text-ink-300" />
              }
            </div>
            <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-gold-500 text-white rounded-tr-sm'
                : 'bg-ink-50 dark:bg-ink-800 text-ink-700 dark:text-ink-200 rounded-tl-sm'
            }`}>
              {m.content}
            </div>
          </div>
        ))}

        {streaming && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 bg-ink-100 dark:bg-ink-700">
              <Bot size={13} className="text-ink-500 animate-pulse" />
            </div>
            <div className="max-w-[85%] rounded-xl rounded-tl-sm px-3.5 py-2.5 text-sm leading-relaxed bg-ink-50 dark:bg-ink-800 text-ink-700 dark:text-ink-200 whitespace-pre-wrap">
              {streamBuf || (
                <span className="inline-flex gap-1">
                  {[0, 150, 300].map(d => (
                    <span key={d} className="animate-bounce" style={{ animationDelay: `${d}ms` }}>·</span>
                  ))}
                </span>
              )}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-ink-200 dark:border-ink-700 p-3 flex-shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder="Ask about Islamic history, scholars, works…"
            rows={2}
            className="flex-1 resize-none rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 py-2 text-sm text-ink-800 dark:text-ink-200 placeholder:text-ink-300 focus:outline-none focus:ring-1 focus:ring-gold-400"
          />
          <button onClick={send} disabled={!input.trim() || streaming}
            className="p-2.5 rounded-lg bg-gold-500 hover:bg-gold-600 disabled:opacity-40 text-white flex-shrink-0 transition-colors">
            <Send size={15} />
          </button>
        </div>
        <p className="text-[10px] text-ink-300 dark:text-ink-600 mt-1.5 text-center">
          Powered by llama.cpp via /api/chat · Shift+Enter for newline
        </p>
      </div>
    </div>
  )
}
