// src/lib/llm.ts — browser-side LLM client
// Calls /api/chat (our Next.js server route) — NOT llama.cpp directly.
// This keeps LLM_BASE_URL server-side only.
import type { ChatMessage } from '@/types'

export async function chatStream(
  messages: ChatMessage[],
  onChunk: (token: string) => void
): Promise<string> {
  const res = await fetch('/api/chat', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ messages }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || `HTTP ${res.status}`)
  }

  const reader = res.body?.getReader()
  if (!reader) throw new Error('No stream')

  const decoder = new TextDecoder()
  let full = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const chunk = decoder.decode(value, { stream: true })
    for (const line of chunk.split('\n')) {
      const trimmed = line.replace(/^data: /, '').trim()
      if (!trimmed || trimmed === '[DONE]') continue
      try {
        const json = JSON.parse(trimmed)
        const token = json.choices?.[0]?.delta?.content ?? ''
        if (token) { onChunk(token); full += token }
      } catch { /* skip malformed lines */ }
    }
  }
  return full
}

// Check if LLM is reachable via our API route
export async function checkLLMStatus(): Promise<boolean> {
  try {
    const res = await fetch('/api/chat')
    const json = await res.json()
    return json.online === true
  } catch {
    return false
  }
}
