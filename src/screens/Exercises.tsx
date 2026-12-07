import { useState } from 'react'
import { db } from '../db'
import { CATEGORIES, EQUIPMENT_LABEL, TYPE_LABEL, type Category, type Equipment, type ExerciseType } from '../data/exercises'
import { useExercises } from '../lib/exercises'
import { navigate } from '../lib/router'
import { Sheet } from '../components/Sheet'

export function Exercises() {
  const all = useExercises()
  const [q, setQ] = useState('')
  const [creating, setCreating] = useState(false)
  const list = all.filter((e) => e.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <main className="screen">
      <h1>Übungen</h1>
      <input className="search" placeholder="Suchen …" value={q} onChange={(e) => setQ(e.target.value)} />
      {CATEGORIES.map((c) => {
        const items = list.filter((e) => e.category === c.id)
        if (!items.length) return null
        return (
          <section key={c.id}>
            <h3 className="section-title">{c.label}</h3>
            {items.map((e) => (
              <button key={e.id} className="row card" onClick={() => navigate(`/exercises/${e.id}`)}>
                <div>
                  <div className="row-title">{e.name}</div>
                  <div className="muted">{EQUIPMENT_LABEL[e.equipment]} · {TYPE_LABEL[e.type]}{e.custom ? ' · eigene' : ''}</div>
                </div>
                <span className="chev">›</span>
              </button>
            ))}
          </section>
        )
      })}
      <button className="secondary dashed" onClick={() => setCreating(true)}>+ Eigene Übung</button>
      {creating && <NewExercise onClose={() => setCreating(false)} />}
    </main>
  )
}

function NewExercise({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Category>('ziehen')
  const [type, setType] = useState<ExerciseType>('reps')
  const [equipment, setEquipment] = useState<Equipment>('stange')
  const [assistable, setAssistable] = useState(false)

  const save = async () => {
    const id = 'custom-' + Date.now().toString(36)
    await db.customExercises.add({
      id, name: name.trim(), category, type, equipment, assistable,
      short: '', steps: [], mistakes: [], custom: true,
    })
    onClose()
  }

  return (
    <Sheet title="Eigene Übung" onClose={onClose}>
      <label className="field"><span>Name</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. Typewriter Pull-ups" /></label>
      <label className="field"><span>Kategorie</span>
        <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </label>
      <label className="field"><span>Erfassen als</span>
        <select value={type} onChange={(e) => setType(e.target.value as ExerciseType)}>
          {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className="field"><span>Gerät</span>
        <select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
          {Object.entries(EQUIPMENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={assistable} onChange={(e) => setAssistable(e.target.checked)} />
        <span>Hilfe (Band/Sprung) erfassbar</span>
      </label>
      <button className="primary big" disabled={!name.trim()} onClick={save}>Speichern</button>
    </Sheet>
  )
}
