'use client'
import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import { useGraphStore } from '@/store/graphStore'

const MIN_YEAR = 650
const MAX_YEAR = 1450
const W = 600
const H = 48
const PAD = 24

export default function TimelineSlider() {
  const svgRef = useRef<SVGSVGElement>(null)
  const { yearRange, setYearRange, scholars } = useGraphStore()

  useEffect(() => {
    if (!svgRef.current) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const scale = d3.scaleLinear([MIN_YEAR, MAX_YEAR], [PAD, W - PAD])

    svg.append('rect')
      .attr('x', PAD).attr('y', H / 2 - 2)
      .attr('width', W - 2 * PAD).attr('height', 2)
      .attr('rx', 2).attr('fill', '#ccc8bb')

    const rangeFill = svg.append('rect')
      .attr('y', H / 2 - 2).attr('height', 4).attr('rx', 2).attr('fill', '#d4a017')

    // Scholar birth-year sparkline dots
    scholars.forEach(s => {
      const cx = scale(s.born)
      if (cx < PAD || cx > W - PAD) return
      svg.append('circle')
        .attr('cx', cx).attr('cy', H / 2 - 12)
        .attr('r', 2.5).attr('fill', '#d4a017').attr('opacity', 0.55)
    })

    const makeHandleDrag = (which: 'lo' | 'hi') =>
      d3.drag<SVGCircleElement, unknown>().on('drag', event => {
        const [lo, hi] = useGraphStore.getState().yearRange
        const v = Math.round(scale.invert(Math.max(PAD, Math.min(W - PAD, event.x))))
        if (which === 'lo' && v < hi - 20) setYearRange([v, hi])
        if (which === 'hi' && v > lo + 20) setYearRange([lo, v])
        update()
      })

    const handleLo = svg.append('circle').attr('cy', H / 2).attr('r', 9)
      .attr('fill', '#d4a017').attr('stroke', 'white').attr('stroke-width', 2)
      .attr('cursor', 'ew-resize').call(makeHandleDrag('lo'))

    const handleHi = svg.append('circle').attr('cy', H / 2).attr('r', 9)
      .attr('fill', '#d4a017').attr('stroke', 'white').attr('stroke-width', 2)
      .attr('cursor', 'ew-resize').call(makeHandleDrag('hi'))

    const labelLo = svg.append('text').attr('y', H / 2 + 22).attr('text-anchor', 'upper')
      .attr('font-size', 10).attr('fill', '#6b6760')
    const labelHi = svg.append('text').attr('y', H / 2 + 22).attr('text-anchor', 'middle')
      .attr('font-size', 10).attr('fill', '#6b6760')

    // Century tick marks
    for (let yr = 700; yr <= 1400; yr += 100) {
      const x = scale(yr)
      svg.append('text').attr('x', x).attr('y', H - 2).attr('text-anchor', 'middle')
        .attr('font-size', 9).attr('fill', '#aaa79a').text(`${yr}`)
      svg.append('line').attr('x1', x).attr('x2', x)
        .attr('y1', H / 2 + 5).attr('y2', H / 2 + 12)
        .attr('stroke', '#ccc8bb').attr('stroke-width', 1)
    }

    function update() {
      const [lo, hi] = useGraphStore.getState().yearRange
      const xLo = scale(lo), xHi = scale(hi)
      handleLo.attr('cx', xLo)
      handleHi.attr('cx', xHi)
      rangeFill.attr('x', xLo).attr('width', xHi - xLo)
      labelLo.attr('x', xLo).text(`${lo} CE`)
      labelHi.attr('x', xHi).text(`${hi} CE`)
    }

    update()

    // Subscribe to store changes so handles update when yearRange is set externally
    return useGraphStore.subscribe(() => update())
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scholars])

  return (
    <div className="px-4 py-2 border-t border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 flex-shrink-0">
      <div className="text-[10px] font-medium text-ink-400 uppercase tracking-widest mb-1">
        Timeline filter
      </div>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: H }} />
    </div>
  )
}
