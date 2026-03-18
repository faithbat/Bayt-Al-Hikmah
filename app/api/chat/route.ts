// app/api/chat/route.ts
//
// This is a Next.js API Route — it runs on the SERVER, not in the browser.
// Think of it like a Flask/FastAPI endpoint built into your Next.js app.
//
// Why proxy through the server?
// - LLM_BASE_URL stays server-side (not exposed to browser DevTools)
// - You can add rate limiting, auth, logging here later
// - Works even if llama.cpp is on a private network

import { NextRequest, NextResponse } from 'next/server'

const LLM_BASE_URL = process.env.LLM_BASE_URL || 'http://localhost:8080'
const LLM_MODEL    = process.env.LLM_MODEL    || 'local-model'

const SYSTEM_PROMPT = `You are a knowledgeable assistant specialising in Islamic intellectual history and the Golden Age of Islam (8th–14th centuries). You help users explore the Bayt al-Hikmah knowledge graph — a Wikipedia-style database of Muslim scholars, their works, and intellectual connections.

When answering:
- Be historically accurate and cite scholars by name
- Use both English and Arabic names where relevant
- Explain connections between scholars across disciplines
- Answer in a scholarly but accessible tone`

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    const payload = {
      model:       LLM_MODEL,
      messages:    [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.7,
      max_tokens:  1024,
      stream:      true,
    }

    // Forward to llama.cpp
    const upstream = await fetch(`${LLM_BASE_URL}/v1/chat/completions`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    })

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `LLM server error: ${upstream.status}` },
        { status: 502 }
      )
    }

    // Stream the response directly back to the browser
    // Next.js supports streaming responses natively
    return new NextResponse(upstream.body, {
      headers: {
        'Content-Type':  'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection':    'keep-alive',
      },
    })
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not reach LLM server. Is llama.cpp running?' },
      { status: 503 }
    )
  }
}

// Health check — GET /api/chat returns llama.cpp status
export async function GET() {
  try {
    const res = await fetch(`${LLM_BASE_URL}/health`, {
      signal: AbortSignal.timeout(3000),
    })
    return NextResponse.json({ online: res.ok })
  } catch {
    return NextResponse.json({ online: false })
  }
}
