import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { useExerciseMap } from '../lib/exercises'
import { deleteWorkout } from '../lib/workout'
import { navigate } from '../lib/router'
import { formatDay, formatDuration, formatLongDay, formatSet } from '../lib/format'
import { Sheet } from '../components/Sheet'

const monthFmt = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' })

export function History() {
  const workouts = useLiveQuery(() => db.workouts.orderBy('startedAt').reverse().filter((w) => !!w.finishedAt).toArray(), [])
  const sets = useLiveQuery(() => db.sets.toArray(), [])
  if (!workouts || !sets) return null

  const count = new Map<number, number>()
  for (const s of sets) count.set(s.workoutId, (count.get(s.workoutId) ?? 0) + 1)

  let lastMonth = ''
  return (
    <main className="screen">
      <h1>Verlauf</h1>
      {!workouts.length && <p className="empty">Noch keine Workouts. Dein erstes Training erscheint hier.</p>}
      {workouts.map((w) => {
        const month = monthFmt.format(w.startedAt)
        const header = month !== lastMonth ? <h3 className="section-title">{(lastMonth = month)}</h3> : null
        return (
          <div key={w.id}>
            {header}
            <button className="row card" onClick={() => navigate(`/history/${w.id}`)}>
              <div>
                <div className="row-title">{w.title}{w.pain && <span className="pain-dot" title="Schmerzen notiert"> ●</span>}</div>
                <div className="muted">
                  {formatDay(w.startedAt)} · {formatDuration(w.finishedAt! - w.startedAt)} · {count.get(w.id!) ?? 0} Sätze
                </div>
              </div>
              <span className="chev">›</span>
            </button>
          </div>
        )
      })}
    </main>
  )
}

export function HistoryDetail({ id }: { id: number }) {
  const workout = useLiveQuery(async () => (await db.workouts.get(id)) ?? null, [id])
  const sets = useLiveQuery(() => db.sets.where('workoutId').equals(id).sortBy('createdAt'), [id])
  const exercises = useExerciseMap()
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (workout === undefined || !sets) return null
  if (workout === null) return <main className="screen"><p className="empty">Workout nicht gefunden.</p></main>

  const order = [...new Set([...workout.exerciseIds, ...sets.map((s) => s.exerciseId)])]
  const reps = sets.reduce((sum, s) => sum + (s.reps ?? 0), 0)

  return (
    <main className="screen">
      <button className="link back" onClick={() => navigate('/history')}>‹ Verlauf</button>
      <div className="eyebrow">{formatLongDay(workout.startedAt)}</div>
      <h1>{workout.title}</h1>
      <section className="stats">
        <div className="stat"><div className="stat-value">{formatDuration((workout.finishedAt ?? Date.now()) - workout.startedAt)}</div><div className="stat-label">Dauer</div></div>
        <div className="stat"><div className="stat-value">{sets.length}</div><div className="stat-label">Sätze</div></div>
        <div className="stat"><div className="stat-value">{reps}</div><div className="stat-label">Wiederholungen</div></div>
      </section>

      {order.map((exId) => {
        const exSets = sets.filter((s) => s.exerciseId === exId)
        if (!exSets.length) return null
        const ex = exercises.get(exId)
        return (
          <section key={exId} className="card">
            <h2>{ex?.name ?? 'Gelöschte Übung'}</h2>
            <div className="set-chips">
              {exSets.map((s, i) => (
                <span key={s.id} className={`set-chip feel-${s.feel ?? 'none'}`}><small>{i + 1}</small> {formatSet(s, ex)}</span>
              ))}
            </div>
          </section>
        )
      })}

      {(workout.note || workout.pain) && (
        <section className="card">
          {workout.pain && <p className="hint">Schmerzen oder Zwicken notiert</p>}
          {workout.note && <p>{workout.note}</p>}
        </section>
      )}

      <button className="danger" onClick={() => setConfirmDelete(true)}>Workout löschen</button>
      {confirmDelete && (
        <Sheet title="Workout löschen?" onClose={() => setConfirmDelete(false)}>
          <p className="muted">Das Workout und alle {sets.length} Sätze werden gelöscht.</p>
          <button className="danger" onClick={async () => { await deleteWorkout(id); navigate('/history', true) }}>Endgültig löschen</button>
        </Sheet>
      )}
    </main>
  )
}
