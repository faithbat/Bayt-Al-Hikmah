'use client'
import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import Link from 'next/link'
import { useGraphStore } from '@/store/graphStore'
import { DISCIPLINE_COLORS } from '@/types'

function AutoFit({ coords }: { coords: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (coords.length > 0) map.fitBounds(coords, { padding: [40, 40] })
  }, [map, coords])
  return null
}

export default function GeoMap() {
  const { filteredNodes, selectedId, setSelected } = useGraphStore()
  const withCoords = filteredNodes.filter(n => n.lat && n.lng)
  const coords: [number, number][] = withCoords.map(n => [n.lat, n.lng])

  return (
    <div className="w-full h-full relative">
      <MapContainer center={[33, 44]} zoom={4} style={{ width: '100%', height: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://openstreetmap.org">OpenStreetMap</a>'
        />
        {coords.length > 0 && <AutoFit coords={coords} />}

        {withCoords.map(scholar => (
          <CircleMarker
            key={scholar.id}
            center={[scholar.lat, scholar.lng]}
            radius={selectedId === scholar.id ? 14 : 9}
            pathOptions={{
              color:       DISCIPLINE_COLORS[scholar.discipline],
              fillColor:   DISCIPLINE_COLORS[scholar.discipline],
              fillOpacity: selectedId === scholar.id ? 0.95 : 0.75,
              weight:      selectedId === scholar.id ? 3 : 1.5,
            }}
            eventHandlers={{ click: () => setSelected(scholar.id) }}
          >
            <Popup>
              <div className="min-w-[180px]">
                <div className="font-arabic text-lg" style={{ direction: 'rtl', color: DISCIPLINE_COLORS[scholar.discipline] }}>
                  {scholar.arabic_name}
                </div>
                <div className="font-semibold text-sm">{scholar.name}</div>
                <div className="text-xs text-gray-500 mb-1">{scholar.born}–{scholar.died} · {scholar.city}</div>
                <span className="text-[10px] px-2 py-0.5 rounded-full text-white"
                  style={{ background: DISCIPLINE_COLORS[scholar.discipline] }}>
                  {scholar.discipline}
                </span>
                <p className="text-xs mt-2 text-gray-600 line-clamp-2">{scholar.description}</p>
                <Link href={`/scholar/${scholar.id}`} className="block mt-2 text-[11px] text-blue-600 hover:underline">
                  Open wiki page →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Discipline legend */}
      <div className="absolute top-3 right-3 z-[1000] bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-lg p-3 shadow-md text-xs space-y-1.5 max-h-64 overflow-y-auto">
        <div className="font-semibold text-ink-600 dark:text-ink-300 mb-2">Discipline</div>
        {(Object.entries(DISCIPLINE_COLORS) as [string, string][]).map(([d, c]) => (
          <div key={d} className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: c }} />
            <span className="text-ink-600 dark:text-ink-400 capitalize">{d}</span>
          </div>
        ))}
      </div>

      <div className="absolute bottom-8 left-3 z-[1000] bg-white/90 dark:bg-ink-800/90 px-3 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 text-xs text-ink-500">
        {withCoords.length} scholars mapped
      </div>
    </div>
  )
}
