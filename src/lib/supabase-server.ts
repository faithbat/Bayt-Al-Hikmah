// src/lib/supabase-server.ts — runs only on the SERVER
// Can use server-side env vars (no NEXT_PUBLIC_ prefix needed)
// Used in app/scholar/[id]/page.tsx for SSR data fetching
import { createClient } from '@supabase/supabase-js'
import type { Scholar } from '@/types'
import { DEMO_SCHOLARS } from '@/data/demo'

function getServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key)
}

export async function fetchScholarServer(id: string): Promise<Scholar> {
  const client = getServerClient()
  if (!client) {
    const s = DEMO_SCHOLARS.find(x => x.id === id)
    if (!s) throw new Error('Scholar not found')
    return s
  }
  const { data, error } = await client
    .from('scholars').select('*').eq('id', id).single()
  if (error) throw error
  return data as Scholar
}
