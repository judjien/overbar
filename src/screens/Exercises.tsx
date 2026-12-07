import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { CATEGORIES, EQUIPMENT_LABEL, TYPE_LABEL, type Category, type Equipment, type ExerciseType } from '../data/exercises'
import { useExercises } from '../lib/exercises'
import { useSettings } from '../lib/settings'
import { currentStage, milestoneStatus } from '../lib/progress'
import { STAGES } from '../data/milestones'
import { navigate } from '../lib/router'
import { Sheet } from '../components/Sheet'

export function Exercises() {
  const all = useExercises()
  const [q, setQ] = useState('')
  const [creating, setCreating] = useState(false)
  const list = all.filter((e) => e.name.toLowerCase().includes(q.toLowerCase()))
  const sets = useLiveQuery(() => db.sets.toArray(), [])
  const { milestoneTargets } = useSettings()

  // Übungen, deren Ziele in der aktuellen Stufe noch offen sind
  const status = sets ? milestoneStatus(sets, milestoneTargets) : []
  const stage = sets ? currentStage(status) : 0
  const focusIds = new Set(
    status.filter((s) => s.milestone.stage === stage && !s.achievedAt).flatMap((s) => s.milestone.exerciseIds),
  )
  const focus = all.filter((e) => focusIds.has(e.id))

  return (
    <main className="screen">
      <h1>Übungen</h1>
      <button className="card guide-card" onClick={() => navigate('/guide')}>
        <span className="eyebrow">Grundlagen</span>
        <strong>Der Muscle-Up erklärt</strong>
        <span className="muted small">Die drei Phasen, False Grip, typische Fehler und wie du gesund bleibst</span>
      </button>
      {!q && focus.length > 0 && stage <= 5 && (
        <section>
          <h3 className="section-title">Jetzt wichtig · Stufe {stage} {STAGES.find((s) => s.stage === stage)?.name}</h3>
          <div className="chips">
            {focus.map((e) => (
              <button key={e.id} className="chip" onClick={() => navigate(`/exercises/${e.id}`)}>{e.name}</button>
            ))}
          </div>
        </section>
      )}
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
                  <div className="row-title">{e.name}{focusIds.has(e.id) && <span className="tag">Stufe {stage}</span>}</div>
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
