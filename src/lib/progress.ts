import type { Workout, WorkoutSet } from '../db'
import { MILESTONES, type Milestone } from '../data/milestones'
import { patternOf, type Exercise } from '../data/exercises'

const DAY = 86400000
const isClean = (s: WorkoutSet) => !s.assistance || s.assistance === 'none'

export const targetOf = (m: Milestone, overrides: Record<string, number>) => overrides[m.id] ?? m.target

/** Zählt ein Satz für den Meilenstein, und welchen Wert liefert er? */
function valueFor(m: Milestone, s: WorkoutSet): number | undefined {
  if (!m.exerciseIds.includes(s.exerciseId)) return undefined
  if (!m.assistOk && !isClean(s)) return undefined
  if (m.minSeconds && (s.seconds ?? 0) < m.minSeconds) return undefined
  return m.measure === 'seconds' ? s.seconds ?? 0 : s.reps ?? 0
}

export interface MilestoneStatus {
  milestone: Milestone
  target: number
  best: number
  achievedAt?: number
}

export function milestoneStatus(sets: WorkoutSet[], overrides: Record<string, number>): MilestoneStatus[] {
  const sorted = [...sets].sort((a, b) => a.createdAt - b.createdAt)
  return MILESTONES.map((m) => {
    const target = targetOf(m, overrides)
    let best = 0
    let achievedAt: number | undefined
    for (const s of sorted) {
      const v = valueFor(m, s)
      if (v === undefined) continue
      best = Math.max(best, v)
      if (achievedAt === undefined && v >= target) achievedAt = s.createdAt
    }
    return { milestone: m, target, best, achievedAt }
  })
}

/** Aktuelle Stufe = erste Stufe mit offenem Ziel auf dem Hauptweg (Basis + Stange). Ringe laufen parallel. */
export function currentStage(status: MilestoneStatus[]): number {
  for (let stage = 1; stage <= 5; stage++) {
    const open = status.some((s) => s.milestone.stage === stage && s.milestone.path !== 'ringe' && !s.achievedAt)
    if (open) return stage
  }
  return 6 // alles geschafft
}

/** Das offene Ziel der Stufe, dem du am nächsten bist */
export function nextGoal(status: MilestoneStatus[], stage: number) {
  const open = status.filter((s) => s.milestone.stage === stage && s.milestone.path !== 'ringe' && !s.achievedAt)
  return open.sort((a, b) => b.best / b.target - a.best / a.target)[0]
}

export interface Record_ {
  exercise: Exercise
  value: number
  at: number
}

/** Bestwert ohne Hilfe pro Übung (Wdh. bzw. Sekunden bei Halteübungen), mit Datum des ersten Erreichens */
export function personalRecords(sets: WorkoutSet[], exercises: Map<string, Exercise>): Record_[] {
  const best = new Map<string, Record_>()
  for (const s of [...sets].sort((a, b) => a.createdAt - b.createdAt)) {
    const ex = exercises.get(s.exerciseId)
    if (!ex || !isClean(s)) continue
    const value = ex.type === 'time' ? s.seconds ?? 0 : s.reps ?? 0
    const cur = best.get(ex.id)
    if (!cur || value > cur.value) best.set(ex.id, { exercise: ex, value, at: s.createdAt })
  }
  return [...best.values()].sort((a, b) => b.at - a.at)
}

export interface Point {
  x: number
  y: number
}

/** Bester Satz pro Workout-Tag für eine Übung. Ohne saubere Sätze: inkl. Hilfe. */
export function dailyBest(sets: WorkoutSet[], ex: Exercise): { points: Point[]; withAssist: boolean } {
  const own = sets.filter((s) => s.exerciseId === ex.id)
  const clean = own.filter(isClean)
  const use = clean.length ? clean : own
  const byDay = new Map<number, number>()
  for (const s of use) {
    const day = new Date(s.createdAt).setHours(0, 0, 0, 0)
    const v = ex.type === 'time' ? s.seconds ?? 0 : s.reps ?? 0
    byDay.set(day, Math.max(byDay.get(day) ?? 0, v))
  }
  const points = [...byDay.entries()].map(([x, y]) => ({ x, y })).sort((a, b) => a.x - b.x)
  return { points, withAssist: !clean.length && own.length > 0 }
}

export const startOfWeek = (ts: number) => {
  const d = new Date(ts)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime()
}

export interface WeekVolume {
  week: number
  zug: number
  druck: number
}

/** Wiederholungen pro Woche (Mo–So) für Zug- und Druckübungen, letzte n Wochen */
export function weeklyVolume(sets: WorkoutSet[], exercises: Map<string, Exercise>, weeks = 8): WeekVolume[] {
  const thisWeek = startOfWeek(Date.now())
  const result: WeekVolume[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const d = new Date(thisWeek)
    d.setDate(d.getDate() - 7 * i)
    result.push({ week: d.getTime(), zug: 0, druck: 0 })
  }
  for (const s of sets) {
    const ex = exercises.get(s.exerciseId)
    const pattern = ex && patternOf(ex)
    if (!pattern) continue
    const row = result.find((r) => r.week === startOfWeek(s.createdAt))
    if (row) row[pattern] += s.reps ?? 0
  }
  return result
}

/** Wochen in Folge mit mindestens `min` Workouts. Die laufende Woche zählt nur, wenn sie das Ziel schon erreicht. */
export function weekStreak(workouts: Workout[], min = 3) {
  const counts = new Map<number, number>()
  for (const w of workouts) counts.set(startOfWeek(w.startedAt), (counts.get(startOfWeek(w.startedAt)) ?? 0) + 1)
  let week = startOfWeek(Date.now())
  if ((counts.get(week) ?? 0) < min) week = startOfWeek(week - DAY)
  let streak = 0
  while ((counts.get(week) ?? 0) >= min) {
    streak++
    week = startOfWeek(week - DAY)
  }
  return streak
}

/** Bester sauberer Wert einer Übung in einem Workout */
export function bestInWorkout(sets: WorkoutSet[], workoutId: number, ex: Exercise) {
  const vals = sets
    .filter((s) => s.workoutId === workoutId && s.exerciseId === ex.id && isClean(s))
    .map((s) => (ex.type === 'time' ? s.seconds ?? 0 : s.reps ?? 0))
  return vals.length ? Math.max(...vals) : undefined
}
