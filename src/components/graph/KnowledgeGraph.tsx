'use client'
import { useEffect, useRef, useCallback } from 'react'
import * as d3 from 'd3'
import { useGraphStore } from '@/store/graphStore'
import type { GraphNode, GraphLink } from '@/types'
import { DISCIPLINE_COLORS, CONNECTION_COLORS } from '@/types'

const NODE_MIN_R = 10
const NODE_MAX_R = 28

function nodeRadius(id: string, links: GraphLink[]): number {
  const degree = links.filter(l => {
    const s = typeof l.source === 'object' ? (l.source as GraphNode).id : l.source
    const t = typeof l.target === 'object' ? (l.target as GraphNode).id : l.target
    return s === id || t === id
  }).length
  return Math.min(NODE_MAX_R, NODE_MIN_R + degree * 2.5)
}

export default function KnowledgeGraph() {
  const svgRef  = useRef<SVGSVGElement>(null)
  const simRef  = useRef<d3.Simulation<GraphNode, GraphLink> | null>(null)
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null)

  const { filteredNodes, filteredLinks, selectedId, hoveredId, setSelected, setHovered } = useGraphStore()

  const rebuild = useCallback(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    const w = svgRef.current.clientWidth
    const h = svgRef.current.clientHeight

    svg.selectAll('.graph-root').remove()
    const root = svg.append('g').attr('class', 'graph-root')

    // Arrow markers for each connection type
    const defs = svg.select('defs')
    Object.entries(CONNECTION_COLORS).forEach(([type, color]) => {
      defs.selectAll(`#arrow-${type}`).remove()
      defs.append('marker')
        .attr('id', `arrow-${type}`)
        .attr('viewBox', '0 0 10 10').attr('refX', 18).attr('refY', 5)
        .attr('markerWidth', 5).attr('markerHeight', 5).attr('orient', 'auto-start-reverse')
        .append('path').attr('d', 'M2 1L8 5L2 9').attr('fill', 'none')
        .attr('stroke', color).attr('stroke-width', 1.5)
        .attr('stroke-linecap', 'round').attr('stroke-linejoin', 'round')
    })

    const nodes: GraphNode[] = filteredNodes.map(n => ({ ...n }))
    const links: GraphLink[]  = filteredLinks.map(l => ({ ...l }))

    if (simRef.current) simRef.current.stop()

    simRef.current = d3.forceSimulation<GraphNode, GraphLink>(nodes)
      .force('link', d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(120).strength(0.5))
      .force('charge', d3.forceManyBody().strength(-380))
      .force('center', d3.forceCenter(w / 2, h / 2))
      .force('collide', d3.forceCollide<GraphNode>(d => nodeRadius(d.id, links) + 16))
      .force('x', d3.forceX(w / 2).strength(0.03))
      .force('y', d3.forceY(h / 2).strength(0.03))

    const link = root.append('g').selectAll('line').data(links).join('line')
      .attr('stroke', d => CONNECTION_COLORS[d.type])
      .attr('stroke-width', d => d.type === 'teacher_student' ? 2.5 : 1.5)
      .attr('stroke-opacity', 0.55)
      .attr('stroke-dasharray', d => d.type === 'debated' ? '5,4' : null)
      .attr('marker-end', d => `url(#arrow-${d.type})`)

    const node = root.append('g')
      .selectAll<SVGGElement, GraphNode>('g')
      .data(nodes, d => d.id)
      .join('g')
      .attr('cursor', 'pointer')
      .on('mouseenter', (_, d) => setHovered(d.id))
      .on('mouseleave', () => setHovered(null))
      .on('click', (e, d) => {
        e.stopPropagation()
        setSelected(d.id === useGraphStore.getState().selectedId ? null : d.id)
      })
      .call(
        d3.drag<SVGGElement, GraphNode>()
          .on('start', (event, d) => {
            if (!event.active) simRef.current?.alphaTarget(0.3).restart()
            d.fx = d.x; d.fy = d.y
          })
          .on('drag',  (event, d) => { d.fx = event.x; d.fy = event.y })
          .on('end',   (event, d) => {
            if (!event.active) simRef.current?.alphaTarget(0)
            d.fx = null; d.fy = null
          })
      )

    // Glow ring
    node.append('circle')
      .attr('r', d => nodeRadius(d.id, links) + 7)
      .attr('fill', d => DISCIPLINE_COLORS[d.discipline])
      .attr('opacity', 0.12)

    // Main circle
    node.append('circle')
      .attr('r', d => nodeRadius(d.id, links))
      .attr('fill', d => DISCIPLINE_COLORS[d.discipline])
      .attr('fill-opacity', 0.85)
      .attr('stroke', d => DISCIPLINE_COLORS[d.discipline])
      .attr('stroke-width', 2).attr('stroke-opacity', 0.4)

    // Label
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => nodeRadius(d.id, links) + 14)
      .attr('font-size', 10)
      .attr('fill', 'currentColor')
      .attr('pointer-events', 'none')
      .text(d => d.name.length > 18 ? d.name.slice(0, 16) + '…' : d.name)

    simRef.current.on('tick', () => {
      link
        .attr('x1', d => (d.source as GraphNode).x ?? 0)
        .attr('y1', d => (d.source as GraphNode).y ?? 0)
        .attr('x2', d => (d.target as GraphNode).x ?? 0)
        .attr('y2', d => (d.target as GraphNode).y ?? 0)
      node.attr('transform', d => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    if (!zoomRef.current) {
      zoomRef.current = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.15, 5])
        .on('zoom', e => root.attr('transform', e.transform))
      svg.call(zoomRef.current).on('dblclick.zoom', null)
    }
  }, [filteredNodes, filteredLinks, setSelected, setHovered])

  useEffect(() => { rebuild() }, [rebuild])

  // Highlight on selection or hover
  useEffect(() => {
    const svg = d3.select(svgRef.current!)
    const activeId = selectedId ?? hoveredId
    if (!activeId) {
      svg.selectAll('.graph-root g').attr('opacity', 1)
      svg.selectAll('.graph-root line').attr('opacity', 0.55)
      return
    }
    const connected = new Set([activeId])
    filteredLinks.forEach(l => {
      const s = typeof l.source === 'object' ? (l.source as GraphNode).id : l.source as string
      const t = typeof l.target === 'object' ? (l.target as GraphNode).id : l.target as string
      if (s === activeId) connected.add(t)
      if (t === activeId) connected.add(s)
    })
    svg.selectAll<SVGGElement, GraphNode>('.graph-root g g')
      .attr('opacity', d => connected.has(d.id) ? 1 : 0.1)
    svg.selectAll<SVGLineElement, GraphLink>('.graph-root line')
      .attr('opacity', l => {
        const s = typeof l.source === 'object' ? (l.source as GraphNode).id : l.source as string
        const t = typeof l.target === 'object' ? (l.target as GraphNode).id : l.target as string
        return (s === activeId || t === activeId) ? 0.9 : 0.04
      })
  }, [selectedId, hoveredId, filteredLinks])

  const doZoom  = (k: number) =>
    d3.select(svgRef.current!).transition().duration(300).call(zoomRef.current!.scaleBy, k)
  const doReset = () =>
    d3.select(svgRef.current!).transition().duration(400).call(zoomRef.current!.transform, d3.zoomIdentity)

  return (
    <div className="relative w-full h-full">
      <svg
        ref={svgRef}
        className="w-full h-full bg-ink-50 dark:bg-ink-900 cursor-grab active:cursor-grabbing"
        onClick={() => setSelected(null)}
      >
        <defs />
      </svg>

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-1 z-10">
        {[{ l: '+', fn: () => doZoom(1.3) }, { l: '−', fn: () => doZoom(0.77) }, { l: '↺', fn: doReset }].map(({ l, fn }) => (
          <button key={l} onClick={fn}
            className="w-8 h-8 flex items-center justify-center rounded-md border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm hover:bg-ink-50 dark:hover:bg-ink-700 shadow-sm">
            {l}
          </button>
        ))}
      </div>

      <div className="absolute bottom-4 left-4 text-xs text-ink-400 bg-white/80 dark:bg-ink-800/80 px-2 py-1 rounded-md border border-ink-200 dark:border-ink-700">
        {filteredNodes.length} scholars · {filteredLinks.length} connections
      </div>
    </div>
  )
}
