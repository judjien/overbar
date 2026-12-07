import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { CATEGORIES, EQUIPMENT_LABEL, TYPE_LABEL, type Exercise } from '../data/exercises'
import { useExerciseMap } from '../lib/exercises'
import { bestValue } from '../lib/workout'
import { formatDay, formatSet } from '../lib/format'
import { navigate } from '../lib/router'
import { Sheet } from '../components/Sheet'
import { LineChart } from '../components/charts'
import { dailyBest } from '../lib/progress'
import { ExerciseAnimation } from '../components/ExerciseAnimation'
import { TECHNIQUE } from '../data/technique'

/** Technik-Inhalt, auch im Workout als Sheet genutzt */
export function ExerciseInfo({ exercise }: { exercise: Exercise }) {
  const videoUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.name + ' Calisthenics Tutorial')}`
  const tech = TECHNIQUE[exercise.id]
  return (
    <div className="ex-info">
      <ExerciseAnimation exerciseId={exercise.id} />
      <div className="tags">
        <span className="tag">{CATEGORIES.find((c) => c.id === exercise.category)?.label}</span>
        <span className="tag">{EQUIPMENT_LABEL[exercise.equipment]}</span>
        <span className="tag">{TYPE_LABEL[exercise.type]}</span>
      </div>
      {exercise.short && <p>{exercise.short}</p>}
      {exercise.steps.length > 0 && (
        <>
          <h3 className="section-title">Ausführung</h3>
          <ol className="steps">{exercise.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </>
      )}
      {tech && (
        <>
          <h3 className="section-title">Worauf achten</h3>
          <ul className="cues">{tech.cues.map((s) => <li key={s}>{s}</li>)}</ul>
        </>
      )}
      {exercise.mistakes.length > 0 && (
        <>
          <h3 className="section-title">Typische Fehler</h3>
          <ul className="mistakes">{exercise.mistakes.map((s) => <li key={s}>{s}</li>)}</ul>
        </>
      )}
      {tech && (
        <div className="variants">
          <div className="variant"><span className="eyebrow">Zu schwer?</span><p>{tech.easier}</p></div>
          <div className="variant"><span className="eyebrow">Zu leicht?</span><p>{tech.harder}</p></div>
        </div>
      )}
      <a className="secondary" href={videoUrl} target="_blank" rel="noreferrer">Videos zur Übung suchen ↗</a>
    </div>
  )
}

export function ExerciseDetail({ id }: { id: string }) {
  const exercise = useExerciseMap().get(id)
  const sets = useLiveQuery(() => db.sets.where('exerciseId').equals(id).reverse().sortBy('createdAt'), [id])
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (!exercise) return <main className="screen"><p className="empty">Übung nicht gefunden.</p></main>

  const best = sets ? bestValue(sets, exercise.type) : undefined
  return (
    <main className="screen">
      <button className="link back" onClick={() => navigate('/exercises')}>‹ Übungen</button>
      <h1>{exercise.name}</h1>
      <ExerciseInfo exercise={exercise} />

      <h3 className="section-title">Deine Werte</h3>
      {sets?.length ? (
        <div className="card">
          {best !== undefined && (
            <p className="big-value">
              {best}{exercise.type === 'time' ? ' s' : ' Wdh.'} <small className="muted">Bestwert ohne Hilfe</small>
            </p>
          )}
          {(() => {
            const { points, withAssist } = dailyBest(sets, exercise)
            return points.length > 1 ? (
              <>
                <span className="muted small">Bester Satz pro Trainingstag{withAssist ? ' (mit Hilfe)' : ''}</span>
                <LineChart points={points} unit={exercise.type === 'time' ? 's' : 'Wdh.'} label={exercise.name} />
              </>
            ) : null
          })()}
          <ul className="mini-list">
            {sets.slice(0, 8).map((s) => (
              <li key={s.id}><span>{formatDay(s.createdAt)}</span><span>{formatSet(s, exercise)}</span></li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="muted">Noch keine Sätze geloggt.</p>
      )}

      {exercise.custom && (
        <button className="danger" onClick={() => setConfirmDelete(true)}>Eigene Übung löschen</button>
      )}
      {confirmDelete && (
        <Sheet title="Übung löschen?" onClose={() => setConfirmDelete(false)}>
          <p className="muted">Bereits geloggte Sätze bleiben im Verlauf, zeigen aber keinen Namen mehr.</p>
          <button className="danger" onClick={async () => { await db.customExercises.delete(id); navigate('/exercises', true) }}>
            Endgültig löschen
          </button>
        </Sheet>
      )}
    </main>
  )
}
