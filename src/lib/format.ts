import type { WorkoutSet } from '../db'
import { assistanceLabel, type Exercise } from '../data/exercises'

export function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.round(totalSeconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function formatDuration(ms: number) {
  const min = Math.round(ms / 60000)
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)} h ${min % 60} min`
}

const dayFmt = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })
const longFmt = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
export const formatDay = (ts: number) => dayFmt.format(ts)
export const formatLongDay = (ts: number) => longFmt.format(ts)

export function relativeDay(ts: number) {
  const startOfDay = (d: number) => new Date(d).setHours(0, 0, 0, 0)
  const diff = Math.round((startOfDay(Date.now()) - startOfDay(ts)) / 86400000)
  if (diff === 0) return 'heute'
  if (diff === 1) return 'gestern'
  if (diff < 7) return `vor ${diff} Tagen`
  return formatDay(ts)
}

/** "8", "30 s", "3 × 5 s" plus Hilfe */
export function formatSet(set: WorkoutSet, ex?: Exercise) {
  let main: string
  if (ex?.type === 'time') main = `${set.seconds ?? 0} s`
  else if (ex?.type === 'negative') main = `${set.reps ?? 0} × ${set.seconds ?? 0} s`
  else main = `${set.reps ?? 0}`
  const help = assistanceLabel(set.assistance)
  return help ? `${main} · ${help}` : main
}
