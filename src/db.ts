import Dexie, { type EntityTable } from 'dexie'
import type { Exercise } from './data/exercises'

export type Feel = 'easy' | 'ok' | 'hard'

export interface Workout {
  id?: number
  startedAt: number
  /** fehlt, solange das Workout läuft */
  finishedAt?: number
  templateId?: string
  title: string
  exerciseIds: string[]
  /** Vorgabe pro Übung aus der Vorlage */
  targets: Record<string, { sets: number; target: string }>
  note: string
  pain: boolean
}

export interface WorkoutSet {
  id?: number
  workoutId: number
  exerciseId: string
  createdAt: number
  reps?: number
  seconds?: number
  assistance?: string
  feel?: Feel
}

export const db = new Dexie('overbar') as Dexie & {
  workouts: EntityTable<Workout, 'id'>
  sets: EntityTable<WorkoutSet, 'id'>
  customExercises: EntityTable<Exercise, 'id'>
}

db.version(1).stores({
  workouts: '++id, startedAt, finishedAt',
  sets: '++id, workoutId, exerciseId, createdAt',
  customExercises: 'id, category',
})

export async function getActiveWorkout() {
  const all = await db.workouts.orderBy('startedAt').reverse().toArray()
  return all.find((w) => !w.finishedAt)
}
