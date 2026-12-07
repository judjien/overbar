/**
 * Bewegungsabläufe für die Übungs-Animationen (Strichfigur, Seitenansicht, Blick nach rechts).
 * Koordinaten: y nach unten. Stange bzw. Griffpunkt meist bei (0, 0).
 *
 * Eine Pose legt Schulter (s), Rumpfwinkel (t), Hand- und Fußziel (h, f) fest.
 * Ellbogen und Knie berechnet die Animation selbst (feste Gliedmaßenlängen).
 */

export type V = [number, number]

export interface Pose {
  /** Schultergelenk */
  s: V
  /** Rumpfwinkel in Grad: 0 = Hüfte senkrecht unter der Schulter, + = Hüfte vorn, − = Hüfte hinten */
  t: number
  /** Handziel */
  h: V
  /** Fußziel */
  f: V
  /** Schultern hochgezogen (passiver Hang): Rumpf hängt um diesen Wert tiefer */
  sh?: number
  /** Ellbogen-Seite (+1 / −1) */
  e?: 1 | -1
  /** Knie-Seite (+1 / −1) */
  k?: 1 | -1
  /** Ellbogen zeigen zur Seite (Obergriff): Arme wirken von der Seite verkürzt. 0–1 */
  fs?: number
}

export interface Frame {
  pose: Pose
  /** Dauer der Bewegung vom vorherigen Frame hierher (ms) */
  ms: number
  /** Danach halten (ms) */
  hold?: number
  /** Beschriftung der Phase */
  label?: string
}

export type Prop = 'bar' | 'rings' | 'parallel' | 'band'

export interface Motion {
  frames: Frame[]
  props: Prop[]
  /** Boden auf dieser Höhe zeichnen */
  floor?: number
}

/* ───────── Posen ───────── */

const hang = {
  passive: { s: [-1, 47], t: 3, sh: 7, h: [0, 0], f: [3, 164], fs: 1 } as Pose,
  active: { s: [-1, 47], t: 3, h: [0, 0], f: [3, 157], fs: 1 } as Pose,
  pullTop: { s: [-9, 12], t: 12, h: [0, 0], f: [5, 121], fs: 1 } as Pose,
  chestTop: { s: [-14, 4], t: 16, h: [0, 0], f: [4, 112], fs: 1 } as Pose,
  explosiveTop: { s: [-8, -8], t: 10, h: [0, 0], f: [6, 101], fs: 1 } as Pose,
}

const muBar = {
  pull: { s: [-16, 8], t: 20, h: [0, 0], f: [10, 114], fs: 0.7 } as Pose,
  transition: { s: [10, -6], t: -20, h: [0, 0], f: [2, 100] } as Pose,
  support: { s: [4, -47.7], t: -8, h: [0, 0], f: [14, 60] } as Pose,
}

const rings = {
  hang: hang.active,
  top: { s: [-8, -12], t: 4, h: [0, 0], f: [-1, 98] } as Pose,
  transition: { s: [6, -22], t: -20, h: [0, 0], f: [-3, 84] } as Pose,
  support: { s: [0, -47.9], t: 0, h: [2, 0], f: [3, 62] } as Pose,
  supportWobble: { s: [-1, -47.9], t: 1, h: [-1, 0], f: [1, 62] } as Pose,
  dipBottom: { s: [6, -18], t: -25, h: [1, 0], f: [-18, 86] } as Pose,
}

const dips = {
  top: { s: [-2, -47.9], t: -4, h: [0, 0], f: [-30, 49] } as Pose,
  topBreath: { s: [-2, -47.4], t: -3, h: [0, 0], f: [-29, 50] } as Pose,
  bottom: { s: [6, -20], t: -25, h: [0, 0], f: [-38, 72.6] } as Pose,
}

const straightBarDip = {
  top: { s: [4, -47.7], t: -8, h: [0, 0], f: [8, 61] } as Pose,
  bottom: { s: [14, -12], t: -35, h: [0, 0], f: [-4, 89] } as Pose,
}

const pushup = {
  top: { s: [0, -47.9], t: -64.3, h: [0, 0], f: [-99.4, 0] } as Pose,
  bottom: { s: [9.7, -14], t: -82.7, h: [0, 0], f: [-99.4, 0] } as Pose,
}

const row = {
  bottom: { s: [-6, 47], t: -76, h: [0, 0], f: [-112.7, 73.4] } as Pose,
  top: { s: [-20.4, 13.5], t: -57, h: [0, 0], f: [-112.7, 73.4] } as Pose,
}

const lowBar = {
  start: { s: [-22, 42], t: 62, h: [0, 0], f: [60, 64] } as Pose,
  pull: { s: [-10, 10], t: 45, h: [0, 0], f: [60, 64] } as Pose,
  transition: { s: [8, -8], t: -5, h: [0, 0], f: [60, 64] } as Pose,
  support: { s: [4, -47.7], t: 14, h: [0, 0], f: [60, 64] } as Pose,
}

const crouch: Pose = { s: [-3, 46], t: 6, h: [0, 0], f: [-2, 150] }

/* ───────── Abläufe ───────── */

const muscleUpBar: Frame[] = [
  { pose: hang.active, ms: 600, hold: 500, label: 'Aus dem Hang' },
  { pose: muBar.pull, ms: 850, label: 'Explosiv zur Hüfte ziehen' },
  { pose: muBar.transition, ms: 450, label: 'Übergang: Brust nach vorn' },
  { pose: muBar.support, ms: 700, hold: 700, label: 'In den Stütz drücken' },
  { pose: muBar.transition, ms: 1000, label: 'Kontrolliert zurück' },
  { pose: hang.active, ms: 1000, label: 'Kontrolliert zurück' },
]

export const MOTIONS: Record<string, Motion> = {
  'dead-hang': {
    props: ['bar'],
    frames: [
      { pose: hang.passive, ms: 1600, hold: 400, label: 'Locker hängen, ruhig atmen' },
      { pose: { ...hang.passive, f: [6, 164] }, ms: 1600, hold: 400, label: 'Locker hängen, ruhig atmen' },
    ],
  },
  'scap-pull': {
    props: ['bar'],
    frames: [
      { pose: hang.passive, ms: 700, hold: 300, label: 'Passiv hängen' },
      { pose: hang.active, ms: 700, hold: 400, label: 'Schulterblätter nach unten' },
    ],
  },
  'active-hang': {
    props: ['bar'],
    frames: [
      { pose: hang.passive, ms: 900, hold: 600, label: 'Passiv' },
      { pose: hang.active, ms: 900, hold: 1800, label: 'Aktiv halten' },
    ],
  },
  australian: {
    props: ['bar'],
    floor: 76,
    frames: [
      { pose: row.bottom, ms: 1100, hold: 400, label: 'Ablassen' },
      { pose: row.top, ms: 1000, hold: 300, label: 'Brust zur Stange' },
    ],
  },
  'negative-pullup': {
    props: ['bar'],
    frames: [
      { pose: hang.active, ms: 4500, hold: 600, label: 'Langsam absenken (5 s)' },
      { pose: hang.pullTop, ms: 600, hold: 400, label: 'Hochspringen' },
    ],
  },
  pullup: {
    props: ['bar'],
    frames: [
      { pose: hang.active, ms: 1400, hold: 500, label: 'Kontrolliert ablassen' },
      { pose: hang.pullTop, ms: 1100, hold: 300, label: 'Kinn über die Stange' },
    ],
  },
  'chest-to-bar': {
    props: ['bar'],
    frames: [
      { pose: hang.active, ms: 1400, hold: 500, label: 'Ablassen' },
      { pose: hang.chestTop, ms: 1200, hold: 300, label: 'Brust zur Stange' },
    ],
  },
  'explosive-pullup': {
    props: ['bar'],
    frames: [
      { pose: hang.active, ms: 1200, hold: 600, label: 'Ablassen, kurz sammeln' },
      { pose: hang.explosiveTop, ms: 450, hold: 150, label: 'Explosiv hoch!' },
    ],
  },
  pushup: {
    props: [],
    floor: 3,
    frames: [
      { pose: pushup.top, ms: 1000, hold: 300, label: 'Hochdrücken' },
      { pose: pushup.bottom, ms: 1300, hold: 200, label: 'Brust zum Boden' },
    ],
  },
  dip: {
    props: ['parallel'],
    frames: [
      { pose: dips.top, ms: 1000, hold: 400, label: 'Hochdrücken' },
      { pose: dips.bottom, ms: 1500, hold: 200, label: 'Absenken' },
    ],
  },
  'straight-bar-dip': {
    props: ['bar'],
    frames: [
      { pose: straightBarDip.top, ms: 1000, hold: 400, label: 'Hochdrücken' },
      { pose: straightBarDip.bottom, ms: 1500, hold: 200, label: 'Nach vorn absenken' },
    ],
  },
  'support-hold': {
    props: ['parallel'],
    frames: [
      { pose: dips.top, ms: 1400, hold: 300, label: 'Arme gestreckt halten' },
      { pose: dips.topBreath, ms: 1400, hold: 300, label: 'Arme gestreckt halten' },
    ],
  },
  'ring-row': {
    props: ['rings'],
    floor: 76,
    frames: [
      { pose: row.bottom, ms: 1100, hold: 400, label: 'Ablassen' },
      { pose: row.top, ms: 1000, hold: 300, label: 'Ringe zur Brust' },
    ],
  },
  'false-grip-hang': {
    props: ['rings'],
    frames: [
      { pose: rings.hang, ms: 1600, hold: 400, label: 'Im False Grip halten' },
      { pose: { ...rings.hang, f: [6, 157] }, ms: 1600, hold: 400, label: 'Im False Grip halten' },
    ],
  },
  'false-grip-pullup': {
    props: ['rings'],
    frames: [
      { pose: rings.hang, ms: 1500, hold: 500, label: 'Ablassen, Griff halten' },
      { pose: rings.top, ms: 1200, hold: 300, label: 'Ringe zur Brust' },
    ],
  },
  'ring-support': {
    props: ['rings'],
    frames: [
      { pose: rings.support, ms: 900, hold: 200, label: 'Ringe eng am Körper' },
      { pose: rings.supportWobble, ms: 900, hold: 200, label: 'Ringe eng am Körper' },
    ],
  },
  'ring-dip': {
    props: ['rings'],
    frames: [
      { pose: rings.support, ms: 1000, hold: 400, label: 'Hochdrücken' },
      { pose: rings.dipBottom, ms: 1500, hold: 200, label: 'Absenken' },
    ],
  },
  'transition-drill': {
    props: ['bar'],
    floor: 66,
    frames: [
      { pose: lowBar.start, ms: 1000, hold: 500, label: 'Start: Füße am Boden' },
      { pose: lowBar.pull, ms: 800, label: 'Ziehen' },
      { pose: lowBar.transition, ms: 600, label: 'Über die Stange drehen' },
      { pose: lowBar.support, ms: 700, hold: 600, label: 'In den Stütz' },
      { pose: lowBar.transition, ms: 900, label: 'Zurück' },
    ],
  },
  'negative-muscle-up': {
    props: ['bar'],
    frames: [
      { pose: muBar.support, ms: 700, hold: 600, label: 'Mit Sprung in den Stütz' },
      { pose: muBar.transition, ms: 2200, label: 'Langsam durch den Übergang' },
      { pose: hang.active, ms: 2200, hold: 500, label: 'Bis in den Hang' },
    ],
  },
  'band-muscle-up': { props: ['bar', 'band'], frames: muscleUpBar },
  'jumping-muscle-up': {
    props: ['bar'],
    floor: 153,
    frames: [
      { pose: crouch, ms: 900, hold: 500, label: 'Hände an die Stange' },
      { pose: muBar.pull, ms: 650, label: 'Absprung und ziehen' },
      { pose: muBar.transition, ms: 450, label: 'Übergang' },
      { pose: muBar.support, ms: 600, hold: 700, label: 'In den Stütz' },
      { pose: muBar.transition, ms: 900, label: 'Zurück' },
    ],
  },
  'muscle-up-bar': { props: ['bar'], frames: muscleUpBar },
  'muscle-up-rings': {
    props: ['rings'],
    frames: [
      { pose: rings.hang, ms: 600, hold: 500, label: 'Im False Grip hängen' },
      { pose: rings.top, ms: 850, label: 'Ringe zur Brust ziehen' },
      { pose: rings.transition, ms: 500, label: 'Übergang: nach vorn kippen' },
      { pose: rings.support, ms: 700, hold: 700, label: 'In den Stütz drücken' },
      { pose: rings.transition, ms: 1000, label: 'Kontrolliert zurück' },
      { pose: rings.hang, ms: 1000, label: 'Kontrolliert zurück' },
    ],
  },
}
