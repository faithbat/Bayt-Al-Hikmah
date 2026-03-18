export type Discipline =
  | 'philosophy' | 'medicine'   | 'mathematics' | 'science'
  | 'history'    | 'theology'   | 'geography'   | 'chemistry'
  | 'jurisprudence' | 'literature' | 'astronomy' | 'other'

export const DISCIPLINE_COLORS: Record<Discipline, string> = {
  philosophy:    '#7F77DD', medicine:    '#1D9E75',
  mathematics:   '#BA7517', science:     '#378ADD',
  history:       '#D85A30', theology:    '#C4407C',
  geography:     '#2E9922', chemistry:   '#8B2FC9',
  jurisprudence: '#E08020', literature:  '#C44055',
  astronomy:     '#2255CC', other:       '#888880',
}

export interface Scholar {
  id: string
  name: string
  arabic_name: string
  born: number
  died: number
  city: string
  lat: number
  lng: number
  discipline: Discipline
  description: string
  works: string[]
  fact: string
  wiki_content: string
  created_at: string
  updated_at: string
  created_by: string | null
}

export type ConnectionType =
  | 'teacher_student' | 'influenced' | 'debated'
  | 'collaborated'    | 'contemporary' | 'translated'

export const CONNECTION_LABELS: Record<ConnectionType, string> = {
  teacher_student: 'Teacher → Student', influenced:   'Influenced',
  debated:         'Debated',           collaborated: 'Collaborated',
  contemporary:    'Contemporary',      translated:   'Translated',
}

export const CONNECTION_COLORS: Record<ConnectionType, string> = {
  teacher_student: '#c9a84c', influenced:   '#4db6ac',
  debated:         '#e05555', collaborated: '#85b0d0',
  contemporary:    '#888888', translated:   '#88cc66',
}

export interface Connection {
  id: string
  source_id: string
  target_id: string
  type: ConnectionType
  description: string
  created_at: string
  created_by: string | null
}

export interface GraphNode extends Scholar {
  x?: number; y?: number; vx?: number; vy?: number
  fx?: number | null; fy?: number | null
}

export interface GraphLink {
  source: GraphNode | string
  target: GraphNode | string
  type: ConnectionType
  description: string
  id: string
}

export interface WikiRevision {
  id: string
  scholar_id: string
  content: string
  edited_by: string
  edit_summary: string
  created_at: string
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}
