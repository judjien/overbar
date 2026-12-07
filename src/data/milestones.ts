export type MilestonePath = 'basis' | 'stange' | 'ringe'

export interface Milestone {
  id: string
  stage: 1 | 2 | 3 | 4 | 5
  path: MilestonePath
  /** Sätze dieser Übungen zählen */
  exerciseIds: string[]
  /** Was gemessen wird: Wiederholungen oder Sekunden (Halten) */
  measure: 'reps' | 'seconds'
  /** Standard-Zielwert (in den Einstellungen anpassbar) */
  target: number
  /** Zusätzlich nötig bei Negativen: Sekunden pro Wiederholung */
  minSeconds?: number
  /** Hilfe (Band/Sprung) zählt mit */
  assistOk?: boolean
  title: (target: number) => string
}

export const STAGES: { stage: Milestone['stage']; name: string; text: string }[] = [
  { stage: 1, name: 'Grundkraft', text: 'Griff, Schultern und die ersten sauberen Klimmzüge.' },
  { stage: 2, name: 'Kraftbasis', text: 'Genug Zug- und Druckkraft als Fundament.' },
  { stage: 3, name: 'Zug nach oben', text: 'Hoch und explosiv ziehen, False Grip an den Ringen.' },
  { stage: 4, name: 'Übergang', text: 'Die Schlüsselphase: über die Stange kommen.' },
  { stage: 5, name: 'Muscle-Up', text: 'Das Ziel: der erste saubere Muscle-Up.' },
]

export const MILESTONES: Milestone[] = [
  // Stufe 1
  { id: 'm1-hang', stage: 1, path: 'basis', exerciseIds: ['dead-hang'], measure: 'seconds', target: 30, title: (t) => `${t} s Dead Hang` },
  { id: 'm1-scap', stage: 1, path: 'basis', exerciseIds: ['scap-pull'], measure: 'reps', target: 10, title: (t) => `${t} Scapula Pull-ups` },
  { id: 'm1-pull', stage: 1, path: 'basis', exerciseIds: ['pullup'], measure: 'reps', target: 5, title: (t) => `${t} strikte Klimmzüge` },
  { id: 'm1-dip', stage: 1, path: 'basis', exerciseIds: ['dip'], measure: 'reps', target: 10, title: (t) => `${t} Dips am Barren` },
  // Stufe 2
  { id: 'm2-pull', stage: 2, path: 'basis', exerciseIds: ['pullup'], measure: 'reps', target: 10, title: (t) => `${t} strikte Klimmzüge` },
  { id: 'm2-dip', stage: 2, path: 'basis', exerciseIds: ['dip'], measure: 'reps', target: 15, title: (t) => `${t} Dips am Barren` },
  { id: 'm2-sbd', stage: 2, path: 'basis', exerciseIds: ['straight-bar-dip'], measure: 'reps', target: 5, title: (t) => `${t} Straight-Bar-Dips` },
  { id: 'm2-neg', stage: 2, path: 'basis', exerciseIds: ['negative-pullup'], measure: 'reps', target: 3, minSeconds: 5, title: (t) => `${t} negative Klimmzüge à 5 s` },
  // Stufe 3
  { id: 'm3-c2b', stage: 3, path: 'stange', exerciseIds: ['chest-to-bar'], measure: 'reps', target: 5, title: (t) => `${t} Chest-to-Bar-Klimmzüge` },
  { id: 'm3-expl', stage: 3, path: 'stange', exerciseIds: ['explosive-pullup'], measure: 'reps', target: 3, title: (t) => `${t} explosive Klimmzüge` },
  { id: 'm3-fgh', stage: 3, path: 'ringe', exerciseIds: ['false-grip-hang'], measure: 'seconds', target: 20, title: (t) => `${t} s False-Grip-Hang` },
  { id: 'm3-fgp', stage: 3, path: 'ringe', exerciseIds: ['false-grip-pullup'], measure: 'reps', target: 5, title: (t) => `${t} False-Grip-Klimmzüge` },
  { id: 'm3-rdip', stage: 3, path: 'ringe', exerciseIds: ['ring-dip'], measure: 'reps', target: 10, title: (t) => `${t} Ring-Dips` },
  // Stufe 4
  { id: 'm4-neg', stage: 4, path: 'stange', exerciseIds: ['negative-muscle-up'], measure: 'reps', target: 5, minSeconds: 3, title: (t) => `${t} negative Muscle-Ups, kontrolliert` },
  { id: 'm4-assist', stage: 4, path: 'stange', exerciseIds: ['band-muscle-up', 'jumping-muscle-up'], measure: 'reps', target: 5, assistOk: true, title: (t) => `${t} Muscle-Ups mit Band oder Sprung` },
  { id: 'm4-drill', stage: 4, path: 'stange', exerciseIds: ['transition-drill'], measure: 'reps', target: 5, title: (t) => `${t} Übergangsdrills` },
  // Stufe 5
  { id: 'm5-bar', stage: 5, path: 'stange', exerciseIds: ['muscle-up-bar'], measure: 'reps', target: 1, title: (t) => (t === 1 ? '1 sauberer Muscle-Up (Stange)' : `${t} saubere Muscle-Ups (Stange)`) },
  { id: 'm5-rings', stage: 5, path: 'ringe', exerciseIds: ['muscle-up-rings'], measure: 'reps', target: 1, title: (t) => (t === 1 ? '1 sauberer Muscle-Up (Ringe)' : `${t} saubere Muscle-Ups (Ringe)`) },
]
