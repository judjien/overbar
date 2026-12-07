import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { EXERCISES, type Exercise } from '../data/exercises'

/** Eingebaute plus eigene Übungen */
export function useExercises(): Exercise[] {
  const custom = useLiveQuery(() => db.customExercises.toArray(), []) ?? []
  return [...EXERCISES, ...custom]
}

export function useExerciseMap() {
  const list = useExercises()
  return new Map(list.map((e) => [e.id, e]))
}
