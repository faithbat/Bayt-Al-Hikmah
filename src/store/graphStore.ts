import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Scholar, Connection, Discipline, GraphNode, GraphLink } from '@/types'
import { fetchScholars, fetchConnections } from '@/lib/supabase'

interface GraphState {
  // Raw data
  scholars:    Scholar[]
  connections: Connection[]

  // UI state
  selectedId:     string | null
  hoveredId:      string | null
  disciplineFilter: Discipline | 'all'
  searchQuery:    string
  yearRange:      [number, number]   // [from, to]
  loading:        boolean
  error:          string | null
  sidebarOpen:    boolean
  view:           'graph' | 'map' | 'wiki' | 'timeline'

  // Derived (computed from filters)
  filteredNodes: GraphNode[]
  filteredLinks: GraphLink[]

  // Actions
  load:             () => Promise<void>
  setSelected:      (id: string | null) => void
  setHovered:       (id: string | null) => void
  setFilter:        (d: Discipline | 'all') => void
  setSearch:        (q: string) => void
  setYearRange:     (r: [number, number]) => void
  setSidebarOpen:   (v: boolean) => void
  setView:          (v: GraphState['view']) => void
  addScholar:       (s: Scholar) => void
  updateScholar:    (s: Scholar) => void
  removeScholar:    (id: string) => void
  addConnection:    (c: Connection) => void
  removeConnection: (id: string) => void
  recompute:        () => void
}

function computeGraph(
  scholars: Scholar[],
  connections: Connection[],
  filter: Discipline | 'all',
  search: string,
  yearRange: [number, number]
): { nodes: GraphNode[]; links: GraphLink[] } {
  const q = search.toLowerCase()

  const nodes: GraphNode[] = scholars
    .filter(s => {
      const inDisc  = filter === 'all' || s.discipline === filter
      const inYear  = s.born <= yearRange[1] && s.died >= yearRange[0]
      const inSearch = !q || [s.name, s.arabic_name, s.city, s.description]
        .some(v => v?.toLowerCase().includes(q))
      return inDisc && inYear && inSearch
    })
    .map(s => ({ ...s }))

  const nodeIds = new Set(nodes.map(n => n.id))

  const links: GraphLink[] = connections
    .filter(c => nodeIds.has(c.source_id) && nodeIds.has(c.target_id))
    .map(c => ({
      id:          c.id,
      source:      c.source_id,
      target:      c.target_id,
      type:        c.type,
      description: c.description,
    }))

  return { nodes, links }
}

export const useGraphStore = create<GraphState>()(
  devtools((set, get) => ({
    scholars:         [],
    connections:      [],
    selectedId:       null,
    hoveredId:        null,
    disciplineFilter: 'all',
    searchQuery:      '',
    yearRange:        [700, 1500],
    loading:          false,
    error:            null,
    sidebarOpen:      false,
    view:             'graph',
    filteredNodes:    [],
    filteredLinks:    [],

    load: async () => {
      set({ loading: true, error: null })
      try {
        const [scholars, connections] = await Promise.all([
          fetchScholars(),
          fetchConnections(),
        ])
        const { nodes, links } = computeGraph(scholars, connections, 'all', '', [700, 1500])
        set({ scholars, connections, filteredNodes: nodes, filteredLinks: links, loading: false })
      } catch (e) {
        set({ error: (e as Error).message, loading: false })
      }
    },

    recompute: () => {
      const { scholars, connections, disciplineFilter, searchQuery, yearRange } = get()
      const { nodes, links } = computeGraph(scholars, connections, disciplineFilter, searchQuery, yearRange)
      set({ filteredNodes: nodes, filteredLinks: links })
    },

    setSelected:  (id) => set({ selectedId: id, sidebarOpen: id !== null }),
    setHovered:   (id) => set({ hoveredId: id }),
    setSidebarOpen: (v) => set({ sidebarOpen: v }),
    setView:      (v) => set({ view: v }),

    setFilter: (d) => {
      set({ disciplineFilter: d })
      get().recompute()
    },
    setSearch: (q) => {
      set({ searchQuery: q })
      get().recompute()
    },
    setYearRange: (r) => {
      set({ yearRange: r })
      get().recompute()
    },

    addScholar: (s) => {
      set(st => ({ scholars: [...st.scholars, s] }))
      get().recompute()
    },
    updateScholar: (s) => {
      set(st => ({ scholars: st.scholars.map(x => x.id === s.id ? s : x) }))
      get().recompute()
    },
    removeScholar: (id) => {
      set(st => ({
        scholars:    st.scholars.filter(s => s.id !== id),
        connections: st.connections.filter(c => c.source_id !== id && c.target_id !== id),
        selectedId:  st.selectedId === id ? null : st.selectedId,
      }))
      get().recompute()
    },

    addConnection: (c) => {
      set(st => ({ connections: [...st.connections, c] }))
      get().recompute()
    },
    removeConnection: (id) => {
      set(st => ({ connections: st.connections.filter(c => c.id !== id) }))
      get().recompute()
    },
  }), { name: 'bayt-al-hikmah' })
)
