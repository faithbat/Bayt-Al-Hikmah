// src/lib/supabase.ts  — runs in the BROWSER
// NEXT_PUBLIC_ prefix = safe to expose (anon key only)
import { createClient } from '@supabase/supabase-js'
import type { Scholar, Connection, WikiRevision } from '@/types'
import { DEMO_SCHOLARS, DEMO_CONNECTIONS } from '@/data/demo'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const IS_DEMO = !url || !key

export const supabase = IS_DEMO ? null : createClient(url!, key!)

export async function fetchScholars(): Promise<Scholar[]> {
  if (IS_DEMO) return DEMO_SCHOLARS
  const { data, error } = await supabase!
    .from('scholars').select('*').order('born', { ascending: true })
  if (error) throw error
  return data as Scholar[]
}

export async function fetchConnections(): Promise<Connection[]> {
  if (IS_DEMO) return DEMO_CONNECTIONS
  const { data, error } = await supabase!.from('connections').select('*')
  if (error) throw error
  return data as Connection[]
}

export async function fetchScholar(id: string): Promise<Scholar> {
  if (IS_DEMO) {
    const s = DEMO_SCHOLARS.find(x => x.id === id)
    if (!s) throw new Error('Not found')
    return s
  }
  const { data, error } = await supabase!
    .from('scholars').select('*').eq('id', id).single()
  if (error) throw error
  return data as Scholar
}

export async function upsertScholar(
  scholar: Partial<Scholar> & { name: string; discipline: Scholar['discipline'] }
): Promise<Scholar> {
  if (IS_DEMO) throw new Error('Connect Supabase to add scholars')
  const { data, error } = await supabase!
    .from('scholars').upsert(scholar).select().single()
  if (error) throw error
  return data as Scholar
}

export async function upsertConnection(
  conn: Partial<Connection> & { source_id: string; target_id: string; type: Connection['type'] }
): Promise<Connection> {
  if (IS_DEMO) throw new Error('Connect Supabase to add connections')
  const { data, error } = await supabase!
    .from('connections').upsert(conn).select().single()
  if (error) throw error
  return data as Connection
}

export async function fetchRevisions(scholarId: string): Promise<WikiRevision[]> {
  if (IS_DEMO) return []
  const { data, error } = await supabase!
    .from('wiki_revisions').select('*')
    .eq('scholar_id', scholarId).order('created_at', { ascending: false })
  if (error) throw error
  return data as WikiRevision[]
}

export async function saveRevision(
  rev: Omit<WikiRevision, 'id' | 'created_at'>
): Promise<WikiRevision> {
  if (IS_DEMO) throw new Error('Connect Supabase to save revisions')
  const { data: revData, error: revErr } = await supabase!
    .from('wiki_revisions').insert(rev).select().single()
  if (revErr) throw revErr
  const { error: scErr } = await supabase!
    .from('scholars')
    .update({ wiki_content: rev.content, updated_at: new Date().toISOString() })
    .eq('id', rev.scholar_id)
  if (scErr) throw scErr
  return revData as WikiRevision
}

export async function deleteConnection(id: string): Promise<void> {
  if (IS_DEMO) throw new Error('Connect Supabase')
  const { error } = await supabase!.from('connections').delete().eq('id', id)
  if (error) throw error
}
