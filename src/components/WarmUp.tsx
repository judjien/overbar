import { useState } from 'react'

const ITEMS = [
  'Handgelenke kreisen und dehnen · 30 s',
  'Armkreisen vor und zurück · 30 s',
  'Scapula Push-ups · 10 Wdh.',
  'Australian Pull-ups locker · 10 Wdh.',
  'Dead Hang · 20 s',
  'Erste Übung: 1–2 leichte Sätze',
]

const key = (id: number) => `overbar.warmup.${id}`

/** Aufwärm-Checkliste zu Beginn eines Workouts (Zustand pro Workout im Gerät gespeichert) */
export function WarmUp({ workoutId }: { workoutId: number }) {
  const [state, setState] = useState<number[] | 'skip'>(() => {
    try {
      return JSON.parse(localStorage.getItem(key(workoutId)) || '[]')
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)
  const save = (next: number[] | 'skip') => {
    setState(next)
    localStorage.setItem(key(workoutId), JSON.stringify(next))
  }
  const done = state === 'skip' ? [] : state
  const complete = done.length === ITEMS.length

  if ((complete || state === 'skip') && !open) {
    return (
      <button className="warmup-done" onClick={() => setOpen(true)}>
        {complete ? '✓ Aufgewärmt' : 'Aufwärmen übersprungen'}
        <span className="muted"> · anzeigen</span>
      </button>
    )
  }

  return (
    <section className="card warmup">
      <div className="warmup-head">
        <div>
          <strong>Aufwärmen</strong>
          <div className="muted small">ca. 5 Minuten · schützt Ellbogen, Schultern und Handgelenke</div>
        </div>
        <span className="muted small">{done.length} / {ITEMS.length}</span>
      </div>
      <ul className="checklist">
        {ITEMS.map((item, i) => {
          const checked = done.includes(i)
          return (
            <li key={item}>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => save(checked ? done.filter((x) => x !== i) : [...done, i])}
                />
                <span className={checked ? 'muted' : ''}>{item}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <div className="warmup-actions">
        {open ? (
          <button className="link" onClick={() => setOpen(false)}>Einklappen</button>
        ) : (
          <button className="link" onClick={() => save('skip')}>Überspringen</button>
        )}
      </div>
    </section>
  )
}

export const clearWarmUp = (workoutId: number) => localStorage.removeItem(key(workoutId))
