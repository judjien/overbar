import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, getActiveWorkout, type Feel, type Workout as WorkoutT, type WorkoutSet } from '../db'
import { ASSISTANCE, CATEGORIES, type Exercise } from '../data/exercises'
import { useExerciseMap, useExercises } from '../lib/exercises'
import { discardWorkout, finishWorkout, lastSetFor } from '../lib/workout'
import { navigate } from '../lib/router'
import { startRest } from '../lib/restTimer'
import { unlockAudio } from '../lib/sound'
import { getSettings } from '../lib/settings'
import { formatClock, formatSet } from '../lib/format'
import { useWakeLock } from '../lib/wakeLock'
import { Stepper } from '../components/Stepper'
import { Sheet } from '../components/Sheet'
import { ExerciseInfo } from './ExerciseDetail'
import { WarmUp } from '../components/WarmUp'
import { currentStage, milestoneStatus } from '../lib/progress'
import { STAGES } from '../data/milestones'
import { showToast } from '../lib/toast'
import { bestValue } from '../lib/workout'

const FEELS: { id: Feel; label: string }[] = [
  { id: 'easy', label: 'Leicht' },
  { id: 'ok', label: 'Okay' },
  { id: 'hard', label: 'Hart' },
]

export function Workout() {
  // undefined = lädt, null = kein aktives Workout
  const workout = useLiveQuery(async () => (await getActiveWorkout()) ?? null, [])
  const sets = useLiveQuery(
    () => (workout?.id ? db.sets.where('workoutId').equals(workout.id).sortBy('createdAt') : []),
    [workout?.id],
  )
  const exercises = useExerciseMap()
  const [activeIdx, setActiveIdx] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [info, setInfo] = useState<Exercise | null>(null)
  const [editSet, setEditSet] = useState<WorkoutSet | null>(null)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [now, setNow] = useState(Date.now())

  useWakeLock(!!workout)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (workout === null) navigate('/', true)
  }, [workout])

  const setsByExercise = useMemo(() => {
    const m = new Map<string, WorkoutSet[]>()
    for (const s of sets ?? []) m.set(s.exerciseId, [...(m.get(s.exerciseId) ?? []), s])
    return m
  }, [sets])

  if (!workout || !sets) return null

  // Standard: erste Übung, deren Soll-Sätze noch nicht erreicht sind
  const firstOpen = workout.exerciseIds.findIndex(
    (id) => (setsByExercise.get(id)?.length ?? 0) < (workout.targets[id]?.sets ?? 1),
  )
  const current = activeIdx ?? (firstOpen === -1 ? workout.exerciseIds.length - 1 : firstOpen)

  const onSaved = (exerciseId: string, countAfter: number) => {
    const target = workout.targets[exerciseId]?.sets
    if (target && countAfter >= target) {
      const next = workout.exerciseIds.findIndex(
        (id, i) => i > current && (setsByExercise.get(id)?.length ?? 0) < (workout.targets[id]?.sets ?? 1),
      )
      setActiveIdx(next === -1 ? null : next)
    }
  }

  const addExercise = async (id: string) => {
    setAdding(false)
    if (!workout.exerciseIds.includes(id)) {
      await db.workouts.update(workout.id!, { exerciseIds: [...workout.exerciseIds, id] })
      setActiveIdx(workout.exerciseIds.length)
    } else setActiveIdx(workout.exerciseIds.indexOf(id))
  }

  const removeExercise = async (id: string) => {
    await db.workouts.update(workout.id!, { exerciseIds: workout.exerciseIds.filter((e) => e !== id) })
    setActiveIdx(null)
  }

  const finish = async () => {
    if (!sets.length) {
      await discardWorkout(workout.id!)
      navigate('/', true)
      return
    }
    await finishWorkout(workout.id!)
    navigate(`/history/${workout.id}`, true)
  }

  return (
    <main className="screen workout">
      <button className="link back" onClick={() => navigate('/')}>‹ Start (Workout läuft weiter)</button>
      <header className="workout-head">
        <div>
          <div className="eyebrow">{formatClock((now - workout.startedAt) / 1000)}</div>
          <h1>{workout.title}</h1>
        </div>
        <button className="primary small" onClick={() => setConfirmFinish(true)}>Beenden</button>
      </header>

      <WarmUp workoutId={workout.id!} />

      {workout.exerciseIds.length === 0 && (
        <p className="empty">Noch keine Übung. Füge unten deine erste hinzu.</p>
      )}

      {workout.exerciseIds.map((id, idx) => {
        const ex = exercises.get(id)
        if (!ex) return null
        const exSets = setsByExercise.get(id) ?? []
        const target = workout.targets[id]
        const isActive = idx === current
        const complete = !!target && exSets.length >= target.sets
        return (
          <section key={id} className={`card ex-card${isActive ? ' active' : ''}${complete ? ' complete' : ''}`}>
            <div className="ex-head" onClick={() => setActiveIdx(idx)}>
              <div>
                <h2>{ex.name}</h2>
                <div className="muted">
                  {target ? `${exSets.length} / ${target.sets} Sätze · ${target.target}` : `${exSets.length} Sätze`}
                </div>
              </div>
              <button className="icon-btn" aria-label="Technik" onClick={(e) => { e.stopPropagation(); setInfo(ex) }}>i</button>
            </div>
            {exSets.length > 0 && (
              <div className="set-chips">
                {exSets.map((s, i) => (
                  <button key={s.id} className={`set-chip feel-${s.feel ?? 'none'}`} onClick={() => setEditSet(s)}>
                    <small>{i + 1}</small> {formatSet(s, ex)}
                  </button>
                ))}
              </div>
            )}
            {isActive && (
              <SetInput
                key={id}
                exercise={ex}
                workout={workout}
                lastInWorkout={exSets[exSets.length - 1]}
                onSaved={() => onSaved(id, exSets.length + 1)}
                onRemove={exSets.length === 0 ? () => removeExercise(id) : undefined}
              />
            )}
          </section>
        )
      })}

      <button className="secondary dashed" onClick={() => setAdding(true)}>+ Übung hinzufügen</button>

      <section className="card">
        <label className="field">
          <span>Notiz</span>
          <textarea
            rows={2}
            placeholder="z. B. Ellbogen zwickt, guter Tag …"
            defaultValue={workout.note}
            onChange={(e) => db.workouts.update(workout.id!, { note: e.target.value })}
          />
        </label>
        <label className="toggle">
          <input type="checkbox" checked={workout.pain} onChange={(e) => db.workouts.update(workout.id!, { pain: e.target.checked })} />
          <span>Schmerzen oder Zwicken (Ellbogen, Schulter, Handgelenk)</span>
        </label>
      </section>

      {adding && (
        <Sheet title="Übung hinzufügen" onClose={() => setAdding(false)}>
          <ExercisePicker onPick={addExercise} exclude={workout.exerciseIds} />
        </Sheet>
      )}
      {info && (
        <Sheet title={info.name} onClose={() => setInfo(null)}>
          <ExerciseInfo exercise={info} />
        </Sheet>
      )}
      {editSet && (
        <Sheet title="Satz" onClose={() => setEditSet(null)}>
          <p className="big-value">{formatSet(editSet, exercises.get(editSet.exerciseId))}</p>
          <button className="danger" onClick={async () => { await db.sets.delete(editSet.id!); setEditSet(null) }}>
            Satz löschen
          </button>
        </Sheet>
      )}
      {confirmFinish && (
        <Sheet title="Workout beenden?" onClose={() => setConfirmFinish(false)}>
          <p className="muted">
            {sets.length
              ? `${sets.length} Sätze in ${formatClock((now - workout.startedAt) / 1000)} min.`
              : 'Noch kein Satz geloggt. Das Workout wird verworfen.'}
          </p>
          <button className="primary big" onClick={finish}>{sets.length ? 'Speichern & beenden' : 'Verwerfen'}</button>
          {sets.length > 0 && (
            <button className="danger" onClick={async () => { await discardWorkout(workout.id!); navigate('/', true) }}>
              Workout verwerfen (alle Sätze löschen)
            </button>
          )}
        </Sheet>
      )}
    </main>
  )
}

function SetInput({
  exercise, workout, lastInWorkout, onSaved, onRemove,
}: {
  exercise: Exercise
  workout: WorkoutT
  lastInWorkout?: WorkoutSet
  onSaved: () => void
  onRemove?: () => void
}) {
  const defaults = { reps: exercise.type === 'negative' ? 3 : 5, seconds: exercise.type === 'negative' ? 5 : 20 }
  const [reps, setReps] = useState(lastInWorkout?.reps ?? defaults.reps)
  const [seconds, setSeconds] = useState(lastInWorkout?.seconds ?? defaults.seconds)
  const [assistance, setAssistance] = useState(lastInWorkout?.assistance ?? 'none')
  const [feel, setFeel] = useState<Feel | undefined>()
  const [prefilled, setPrefilled] = useState(!!lastInWorkout)
  // Hat der Nutzer schon selbst eingegeben, darf das Vorausfüllen nichts mehr überschreiben
  const touched = useRef(false)
  const byUser = <T,>(fn: (v: T) => void) => (v: T) => { touched.current = true; fn(v) }

  // Ohne Satz in diesem Workout: Werte vom letzten Mal übernehmen
  useEffect(() => {
    if (prefilled) return
    let cancelled = false
    void lastSetFor(exercise.id).then((s) => {
      if (cancelled || !s || touched.current) return
      if (s.reps != null) setReps(s.reps)
      if (s.seconds != null) setSeconds(s.seconds)
      if (s.assistance) setAssistance(s.assistance)
      setPrefilled(true)
    })
    return () => { cancelled = true }
  }, [exercise.id, prefilled])

  const save = async () => {
    unlockAudio()
    const set: WorkoutSet = {
      workoutId: workout.id!,
      exerciseId: exercise.id,
      createdAt: Date.now(),
      reps: exercise.type !== 'time' ? reps : undefined,
      seconds: exercise.type !== 'reps' ? seconds : undefined,
      assistance: exercise.assistable ? assistance : undefined,
      feel,
    }
    const before = await db.sets.toArray()
    await db.sets.add(set)
    celebrate(before, set, exercise)
    setFeel(undefined)
    startRest(getSettings().restSeconds)
    onSaved()
  }

  return (
    <div className="set-input">
      <div className="steppers">
        {exercise.type !== 'time' && <Stepper label="Wiederholungen" value={reps} onChange={byUser(setReps)} />}
        {exercise.type !== 'reps' && (
          <Stepper
            label={exercise.type === 'negative' ? 'Sek. pro Wdh.' : 'Sekunden'}
            value={seconds}
            onChange={byUser(setSeconds)}
            step={exercise.type === 'negative' ? 1 : 5}
            unit="s"
          />
        )}
      </div>
      {exercise.assistable && <span className="stepper-label">Hilfe</span>}
      {exercise.assistable && (
        <div className="chips" role="group" aria-label="Hilfe">
          {ASSISTANCE.map((a) => (
            <button key={a.id} className={assistance === a.id ? 'chip on' : 'chip'} onClick={() => byUser(setAssistance)(a.id)}>{a.label}</button>
          ))}
        </div>
      )}
      <span className="stepper-label">Wie hat es sich angefühlt? (optional)</span>
      <div className="chips" role="group" aria-label="Gefühl">
        {FEELS.map((f) => (
          <button key={f.id} className={feel === f.id ? `chip on feel-${f.id}` : 'chip'} onClick={() => setFeel(feel === f.id ? undefined : f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <button className="primary big" onClick={save}>Satz speichern</button>
      {onRemove && <button className="link center" onClick={onRemove}>Übung entfernen</button>}
    </div>
  )
}

export function ExercisePicker({ onPick, exclude = [] }: { onPick: (id: string) => void; exclude?: string[] }) {
  const all = useExercises()
  const [q, setQ] = useState('')
  const list = all.filter((e) => e.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <input className="search" placeholder="Suchen …" value={q} onChange={(e) => setQ(e.target.value)} />
      {CATEGORIES.map((c) => {
        const items = list.filter((e) => e.category === c.id)
        if (!items.length) return null
        return (
          <div key={c.id}>
            <h3 className="section-title">{c.label}</h3>
            {items.map((e) => (
              <button key={e.id} className="row card" onClick={() => onPick(e.id)} disabled={exclude.includes(e.id)}>
                <div className="row-title">{e.name}</div>
                <span className="muted">{exclude.includes(e.id) ? 'im Workout' : '+'}</span>
              </button>
            ))}
          </div>
        )
      })}
    </>
  )
}

/** Meldung bei neuem Meilenstein, neuer Stufe oder neuem Rekord */
function celebrate(before: WorkoutSet[], set: WorkoutSet, exercise: Exercise) {
  const targets = getSettings().milestoneTargets
  const was = milestoneStatus(before, targets)
  const now = milestoneStatus([...before, set], targets)
  const fresh = now.filter((m, i) => m.achievedAt && !was[i].achievedAt)
  const stageBefore = currentStage(was)
  const stageNow = currentStage(now)
  if (stageNow > stageBefore) {
    const next = STAGES.find((s) => s.stage === stageNow)
    showToast(`Stufe ${stageBefore} geschafft!`, next ? `Weiter mit Stufe ${stageNow}: ${next.name}` : 'Alle Stufen erreicht. Muscle-Up!')
  }
  for (const m of fresh) showToast('Meilenstein erreicht', m.milestone.title(m.target))
  if (fresh.length || stageNow > stageBefore) return

  const clean = !set.assistance || set.assistance === 'none'
  const prev = bestValue(before.filter((s) => s.exerciseId === exercise.id), exercise.type)
  const value = exercise.type === 'time' ? set.seconds ?? 0 : set.reps ?? 0
  if (clean && prev !== undefined && value > prev)
    showToast('Neuer Rekord', `${exercise.name}: ${value} ${exercise.type === 'time' ? 's' : 'Wdh.'} (vorher ${prev})`)
}
