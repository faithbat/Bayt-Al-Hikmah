// In Next.js App Router, [id] in the folder name = dynamic segment.
// This replaces react-router's <Route path="/scholar/:id" />
//
// This is a Server Component — it fetches data on the server
// before sending HTML to the browser. Great for SEO.

import { fetchScholarServer } from '@/lib/supabase-server'
import ScholarWikiClient from '@/components/scholar/ScholarWikiClient'
import type { Metadata } from 'next'

interface Props {
  params: { id: string }
}

// Next.js generates <title> and <meta> tags server-side per scholar
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const scholar = await fetchScholarServer(params.id)
    return {
      title: `${scholar.name} — Bayt al-Hikmah`,
      description: scholar.description,
    }
  } catch {
    return { title: 'Scholar — Bayt al-Hikmah' }
  }
}

export default async function ScholarPage({ params }: Props) {
  // Fetch on the server — no loading spinner, data arrives with HTML
  let scholar = null
  try {
    scholar = await fetchScholarServer(params.id)
  } catch {
    // Will show not-found state in the client component
  }

  // Hand off to client component for interactivity
  // (editing, revision history, LLM draft button)
  return <ScholarWikiClient initialScholar={scholar} scholarId={params.id} />
}
