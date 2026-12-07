import type { Workout } from '../db'
import { templateById, type Template } from '../data/templates'

export interface Suggestion {
  template?: Template
  reason: string
  restHint?: string
}

const DAY = 86400000
const TEST_INTERVAL_DAYS = 28

/**
 * Schlägt die nächste Vorlage vor (Phase 1, ohne Stufen-Erkennung):
 * - noch nie getestet oder letzter Test > 4 Wochen her → Einstiegstest
 * - Stufe 1–2: Wechsel Zug ↔ Druck
 * - ab Stufe 3: Zug → Druck → Explosiv & Übergang → Ring-Tag
 * Ruhetag-Hinweis, wenn an den letzten beiden Tagen trainiert wurde.
 */
export function suggestNext(finished: Workout[], stage = 1): Suggestion {
  const sorted = [...finished].sort((a, b) => b.startedAt - a.startedAt)
  const lastTest = sorted.find((w) => w.templateId === 'test')
  const now = Date.now()

  let restHint: string | undefined
  const day = (ts: number) => new Date(ts).setHours(0, 0, 0, 0)
  const today = day(now)
  const trainedOn = new Set(sorted.map((w) => day(w.startedAt)))
  if (trainedOn.has(today)) restHint = 'Heute schon trainiert. Erholung ist Teil des Trainings.'
  else if (trainedOn.has(today - DAY) && trainedOn.has(today - 2 * DAY))
    restHint = 'Zwei Tage in Folge trainiert. Ein Ruhetag heute bringt dich weiter.'

  if (!lastTest)
    return { template: templateById('test'), reason: 'Starte mit dem Einstiegstest, damit du deinen Ausgangswert kennst.', restHint }
  const daysSinceTest = Math.floor((now - lastTest.startedAt) / DAY)
  if (daysSinceTest >= TEST_INTERVAL_DAYS)
    return { template: templateById('test'), reason: `Letzter Test vor ${daysSinceTest} Tagen. Zeit für einen neuen.`, restHint }

  const cycle = stage >= 3 ? ['pull', 'push', 'explosive', 'rings'] : ['pull', 'push']
  const lastRegular = sorted.find((w) => w.templateId && cycle.includes(w.templateId))
  const next = lastRegular ? cycle[(cycle.indexOf(lastRegular.templateId!) + 1) % cycle.length] : 'pull'
  const reason = lastRegular
    ? `Im Wechsel: Zuletzt war ${templateById(lastRegular.templateId)?.name}.`
    : stage >= 3
      ? 'Neue Stufe: Jetzt kommen Explosivkraft und Übergang dazu.'
      : 'Klimmzugkraft ist jetzt deine wichtigste Baustelle.'
  return { template: templateById(next), reason, restHint }
}

export function workoutsThisWeek(finished: Workout[]) {
  const d = new Date()
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime()
  return finished.filter((w) => w.startedAt >= monday).length
}
