import { db, getActiveWorkout, type Workout, type WorkoutSet } from '../db'
import type { Template } from '../data/templates'
import { navigate } from './router'
import { stopRest } from './restTimer'
import { clearWarmUp } from '../components/WarmUp'

/** Startet ein Workout (aus Vorlage oder leer). Läuft schon eins, geht es dorthin. */
export async function startWorkout(template?: Template) {
  const active = await getActiveWorkout()
  if (active) return navigate('/workout')
  const workout: Workout = {
    startedAt: Date.now(),
    templateId: template?.id,
    title: template?.name ?? 'Freies Training',
    exerciseIds: template?.items.map((i) => i.exerciseId) ?? [],
    targets: Object.fromEntries(template?.items.map((i) => [i.exerciseId, { sets: i.sets, target: i.target }]) ?? []),
    note: '',
    pain: false,
  }
  await db.workouts.add(workout)
  navigate('/workout')
}

export async function finishWorkout(id: number) {
  await db.workouts.update(id, { finishedAt: Date.now() })
  stopRest()
  clearWarmUp(id)
}

export async function discardWorkout(id: number) {
  await db.transaction('rw', db.workouts, db.sets, async () => {
    await db.sets.where('workoutId').equals(id).delete()
    await db.workouts.delete(id)
  })
  stopRest()
  clearWarmUp(id)
}

export async function deleteWorkout(id: number) {
  return discardWorkout(id)
}

/** Letzter geloggter Satz einer Übung (über alle Workouts) */
export async function lastSetFor(exerciseId: string): Promise<WorkoutSet | undefined> {
  return db.sets.where('exerciseId').equals(exerciseId).last()
}

/** Bester Wert einer Übung ohne Hilfe: max. Wdh. bzw. max. Sekunden */
export function bestValue(sets: WorkoutSet[], type: 'reps' | 'time' | 'negative') {
  const clean = sets.filter((s) => !s.assistance || s.assistance === 'none')
  if (!clean.length) return undefined
  return Math.max(...clean.map((s) => (type === 'time' ? s.seconds ?? 0 : s.reps ?? 0)))
}
