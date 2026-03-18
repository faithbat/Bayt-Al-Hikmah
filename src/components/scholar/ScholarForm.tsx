'use client'
import { useState } from 'react'
import { X } from 'lucide-react'
import { upsertScholar, upsertConnection } from '@/lib/supabase'
import { useGraphStore } from '@/store/graphStore'
import type { Scholar, Connection, Discipline, ConnectionType } from '@/types'
import { DISCIPLINE_COLORS, CONNECTION_LABELS } from '@/types'

const DISCIPLINES: Discipline[] = [
  'philosophy','medicine','mathematics','science','history',
  'theology','geography','chemistry','jurisprudence','literature','astronomy','other',
]
const CONN_TYPES: ConnectionType[] = [
  'teacher_student','influenced','debated','collaborated','contemporary','translated',
]

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-medium text-ink-500 dark:text-ink-400">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

function ScholarForm({ onClose }: { onClose: () => void }) {
  const { addScholar } = useGraphStore()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', arabic_name: '', born: '', died: '',
    city: '', lat: '', lng: '',
    discipline: 'philosophy' as Discipline,
    description: '', works: '', fact: '',
  })
  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const s = await upsertScholar({
        name: form.name, arabic_name: form.arabic_name,
        born: parseInt(form.born), died: parseInt(form.died),
        city: form.city, lat: parseFloat(form.lat) || 0, lng: parseFloat(form.lng) || 0,
        discipline: form.discipline, description: form.description,
        works: form.works.split('\n').map(w => w.trim()).filter(Boolean),
        fact: form.fact, wiki_content: '', created_by: 'community',
      } as Omit<Scholar, 'id' | 'created_at' | 'updated_at'>)
      addScholar(s); onClose()
    } catch (err) { alert((err as Error).message) }
    finally { setSaving(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name (English)" required><input className="input" value={form.name} onChange={set('name')} required /></Field>
        <Field label="الاسم بالعربية"><input className="input" dir="rtl" value={form.arabic_name} onChange={set('arabic_name')} /></Field>
        <Field label="Born (CE)" required><input className="input" type="number" value={form.born} onChange={set('born')} required /></Field>
        <Field label="Died (CE)" required><input className="input" type="number" value={form.died} onChange={set('died')} required /></Field>
        <Field label="City"><input className="input" value={form.city} onChange={set('city')} /></Field>
        <Field label="Discipline" required>
          <select className="input" value={form.discipline} onChange={set('discipline')}>
            {DISCIPLINES.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Latitude"><input className="input" type="number" step="0.0001" value={form.lat} onChange={set('lat')} /></Field>
        <Field label="Longitude"><input className="input" type="number" step="0.0001" value={form.lng} onChange={set('lng')} /></Field>
      </div>
      <Field label="Short description" required>
        <textarea className="input h-20 resize-none" value={form.description} onChange={set('description')} required />
      </Field>
      <Field label="Major works (one per line)">
        <textarea className="input h-20 resize-none font-mono text-xs" value={form.works} onChange={set('works')} />
      </Field>
      <Field label="Did you know (fun fact)">
        <textarea className="input h-16 resize-none" value={form.fact} onChange={set('fact')} />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-ghost text-sm px-4 py-1.5">Cancel</button>
        <button type="submit" disabled={saving} className="btn-primary text-sm px-4 py-1.5 disabled:opacity-50">
          {saving ? 'Saving…' : 'Add Scholar'}
        </button>
      </div>
    </form>
  )
}

function ConnectionForm({ onClose }: { onClose: () => void }) {
  const { scholars, addConnection } = useGraphStore()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ source_id: '', target_id: '', type: 'influenced' as ConnectionType, description: '' })
  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.source_id === form.target_id) { alert('Source and target must be different'); return }
    setSaving(true)
    try {
      const c = await upsertConnection({
        source_id: form.source_id, target_id: form.target_id,
        type: form.type, description: form.description, created_by: 'community',
      } as Omit<Connection, 'id' | 'created_at'>)
      addConnection(c); onClose()
    } catch (err) { alert((err as Error).message) }
    finally { setSaving(false) }
  }

  const sorted = [...scholars].sort((a, b) => a.name.localeCompare(b.name))
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="From scholar" required>
        <select className="input" value={form.source_id} onChange={set('source_id')} required>
          <option value="">Select…</option>
          {sorted.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="Relationship">
        <select className="input" value={form.type} onChange={set('type')}>
          {CONN_TYPES.map(t => <option key={t} value={t}>{CONNECTION_LABELS[t]}</option>)}
        </select>
      </Field>
      <Field label="To scholar" required>
        <select className="input" value={form.target_id} onChange={set('target_id')} required>
          <option value="">Select…</option>
          {sorted.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="Description (optional)">
        <textarea className="input h-16 resize-none" value={form.description} onChange={set('description')} />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-ghost text-sm px-4 py-1.5">Cancel</button>
        <button type="submit" disabled={saving} className="btn-primary text-sm px-4 py-1.5 disabled:opacity-50">
          {saving ? 'Saving…' : 'Add Connection'}
        </button>
      </div>
    </form>
  )
}

export default function AddModal({ onClose, mode }: { onClose: () => void; mode: 'scholar' | 'connection' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-ink-800 rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-200 dark:border-ink-700">
          <h2 className="font-semibold text-sm text-ink-800 dark:text-ink-100">
            {mode === 'scholar' ? 'Add Scholar' : 'Add Connection'}
          </h2>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-600"><X size={16} /></button>
        </div>
        <div className="p-5">
          {mode === 'scholar' ? <ScholarForm onClose={onClose} /> : <ConnectionForm onClose={onClose} />}
        </div>
      </div>
    </div>
  )
}
