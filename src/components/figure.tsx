import type { V } from '../data/motions'

/** Gelenkpositionen einer Pose (berechnet in ExerciseAnimation) */
export interface Body {
  /** Einheitsvektor Hals → Hüfte */
  dir: V
  shoulder: V
  top: V
  hip: V
  head: V
  elbow: V
  hand: V
  knee: V
  foot: V
}

export type Muscle = 'lats' | 'chest' | 'core' | 'arms' | 'grip' | 'shoulder'

export interface Look {
  /** Volumen, Kleidung, Hände/Füße und hintere Gliedmaßen */
  solid: boolean
  /** arbeitende Muskeln einfärben */
  muscles?: Muscle[]
}

const COLOR = {
  skin: '#e2e2e7',
  shirt: '#9d9da8',
  shorts: '#62626d',
  far: '#585862',
  muscle: '#d08a6e',
  halo: 'var(--surface-2)',
}

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k]
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]]
const unit = (v: V): V => {
  const l = Math.hypot(v[0], v[1]) || 1
  return [v[0] / l, v[1] / l]
}
const pt = (p: V) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`
const seg = (a: V, b: V, from = 0, to = 1): [V, V] => [add(a, sub(b, a), from), add(a, sub(b, a), to)]

/** Rumpfprofil: Abstand zur Mittellinie vorn (Brust) und hinten (Rücken) entlang des Rumpfs */
const PROFILE = { u: [0, 0.3, 0.65, 1], front: [7, 10, 6.5, 7.5], back: [8, 9, 7.5, 8.5] }
function profile(side: 'front' | 'back', u: number) {
  const vals = PROFILE[side]
  for (let i = 1; i < PROFILE.u.length; i++) {
    if (u <= PROFILE.u[i]) {
      const t = (u - PROFILE.u[i - 1]) / (PROFILE.u[i] - PROFILE.u[i - 1])
      return vals[i - 1] + (vals[i] - vals[i - 1]) * t
    }
  }
  return vals[vals.length - 1]
}

/** Umriss eines Rumpfabschnitts (u0–u1), ganz oder nur Vorder-/Rückseite */
function torsoPath(b: Body, u0: number, u1: number, part: 'all' | 'front' | 'back') {
  const len = Math.hypot(b.hip[0] - b.top[0], b.hip[1] - b.top[1])
  const fwd: V = [b.dir[1], -b.dir[0]]
  const steps = 8
  const us = Array.from({ length: steps + 1 }, (_, i) => u0 + ((u1 - u0) * i) / steps)
  const center = (u: number) => add(b.top, b.dir, u * len)
  const front = us.map((u) => add(center(u), fwd, profile('front', u)))
  const back = us.map((u) => add(center(u), fwd, -profile('back', u)))
  const mid = us.map((u) => add(center(u), fwd, part === 'front' ? -1 : 1))
  const pts =
    part === 'all' ? [...front, ...back.reverse()] : part === 'front' ? [...front, ...mid.reverse()] : [...back, ...mid.reverse()]
  return `M${pts.map(pt).join('L')}Z`
}

function Limb({ a, b, c, w1, w2, color, halo }: { a: V; b: V; c: V; w1: number; w2: number; color: string; halo?: boolean }) {
  return (
    <>
      {halo && <path d={`M${pt(a)}L${pt(b)}L${pt(c)}`} stroke={COLOR.halo} strokeWidth={w1 + 4} />}
      <path d={`M${pt(a)}L${pt(b)}`} stroke={color} strokeWidth={w1} />
      <path d={`M${pt(b)}L${pt(c)}`} stroke={color} strokeWidth={w2} />
    </>
  )
}

/** Fuß: kurzes Stück quer zum Unterschenkel, nach vorn */
function footTip(b: Body): V {
  const sd = unit(sub(b.foot, b.knee))
  return add(b.foot, [sd[1], -sd[0]], 7)
}

export function FigureBody({ b, look, headR }: { b: Body; look: Look; headR: number }) {
  if (!look.solid) {
    // klassische Strichfigur
    const line = (pts: V[]) => `M${pts.map(pt).join('L')}`
    return (
      <g className="anim-body">
        <path d={line([b.hip, b.knee, b.foot])} strokeWidth={7} />
        <path d={line([b.top, b.hip])} strokeWidth={10} />
        <path d={line([b.top, b.head])} strokeWidth={5} />
        <circle cx={b.head[0]} cy={b.head[1]} r={headR} />
        <path className="anim-halo" d={line([b.shoulder, b.elbow, b.hand])} strokeWidth={10.5} />
        <path d={line([b.shoulder, b.elbow, b.hand])} strokeWidth={6.5} />
      </g>
    )
  }

  const m = new Set(look.muscles ?? [])
  // hintere Gliedmaßen leicht versetzt: gibt Tiefe
  const off: V = [-2.5, -1.5]
  const far = (p: V) => add(p, off)
  const [thighA, thighB] = seg(b.hip, b.knee, 0, 0.5)
  const [uaA, uaB] = seg(b.shoulder, b.elbow, 0.12, 0.85)
  const [faA, faB] = seg(b.elbow, b.hand, 0.15, 0.85)

  return (
    <g className="anim-solid" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* hinteres Bein und hinterer Arm */}
      <Limb a={far(b.hip)} b={far(b.knee)} c={far(b.foot)} w1={11} w2={8.5} color={COLOR.far} />
      <path d={`M${pt(far(b.foot))}L${pt(far(footTip(b)))}`} stroke={COLOR.far} strokeWidth={6} />
      <Limb a={far(b.shoulder)} b={far(b.elbow)} c={far(b.hand)} w1={8} w2={6.5} color={COLOR.far} />

      {/* vorderes Bein mit Hose */}
      <Limb a={b.hip} b={b.knee} c={b.foot} w1={12} w2={9} color={COLOR.skin} />
      <path d={`M${pt(b.foot)}L${pt(footTip(b))}`} stroke={COLOR.skin} strokeWidth={6.5} />
      <path d={`M${pt(thighA)}L${pt(thighB)}`} stroke={COLOR.shorts} strokeWidth={14} />

      {/* Rumpf: Shirt und Hosenbund */}
      <path d={torsoPath(b, 0, 0.8, 'all')} fill={COLOR.shirt} stroke={COLOR.shirt} strokeWidth={3} />
      <path d={torsoPath(b, 0.78, 1, 'all')} fill={COLOR.shorts} stroke={COLOR.shorts} strokeWidth={3} />
      {m.has('lats') && <path d={torsoPath(b, 0.1, 0.62, 'back')} fill={COLOR.muscle} />}
      {m.has('chest') && <path d={torsoPath(b, 0.06, 0.38, 'front')} fill={COLOR.muscle} />}
      {m.has('core') && <path d={torsoPath(b, 0.42, 0.74, 'front')} fill={COLOR.muscle} />}

      {/* Hals und Kopf */}
      <path d={`M${pt(add(b.top, b.dir, 2))}L${pt(b.head)}`} stroke={COLOR.skin} strokeWidth={6.5} />
      <Head b={b} r={headR} />

      {/* vorderer Arm mit Kontur */}
      <Limb a={b.shoulder} b={b.elbow} c={b.hand} w1={8.5} w2={7} color={COLOR.skin} halo />
      <path d={`M${pt(b.shoulder)}L${pt(add(b.shoulder, sub(b.elbow, b.shoulder), 0.28))}`} stroke={COLOR.shirt} strokeWidth={10} />
      {m.has('shoulder') && <circle cx={b.shoulder[0]} cy={b.shoulder[1]} r={5.2} fill={COLOR.muscle} />}
      {m.has('arms') && <path d={`M${pt(uaA)}L${pt(uaB)}`} stroke={COLOR.muscle} strokeWidth={5} />}
      {m.has('grip') && <path d={`M${pt(faA)}L${pt(faB)}`} stroke={COLOR.muscle} strokeWidth={4} />}
      <circle cx={b.hand[0]} cy={b.hand[1]} r={4} fill={COLOR.skin} />
    </g>
  )
}

/** Kopf mit kleiner Nase in Blickrichtung */
function Head({ b, r }: { b: Body; r: number }) {
  const fwd: V = [b.dir[1], -b.dir[0]]
  const up: V = [-b.dir[0], -b.dir[1]]
  const h = b.head
  const nose = [add(add(h, fwd, r - 1.2), up, 1.2), add(add(h, fwd, r + 1.8), b.dir, 1.6), add(add(h, fwd, r - 1.2), b.dir, 3.4)]
  return (
    <>
      <circle cx={h[0]} cy={h[1]} r={r} fill={COLOR.skin} />
      <path d={`M${nose.map(pt).join('L')}Z`} fill={COLOR.skin} stroke={COLOR.skin} strokeWidth={1} />
    </>
  )
}

/** Welche Muskeln arbeiten bei welcher Übung (vereinfacht) */
export const MUSCLES: Record<string, Muscle[]> = {
  'dead-hang': ['grip', 'shoulder'],
  'scap-pull': ['lats', 'shoulder'],
  'active-hang': ['shoulder', 'grip'],
  australian: ['lats', 'arms'],
  'negative-pullup': ['lats', 'arms'],
  pullup: ['lats', 'arms'],
  'chest-to-bar': ['lats', 'arms'],
  'explosive-pullup': ['lats', 'arms'],
  pushup: ['chest', 'arms', 'core'],
  dip: ['chest', 'arms', 'shoulder'],
  'straight-bar-dip': ['chest', 'arms'],
  'support-hold': ['arms', 'shoulder'],
  'ring-row': ['lats', 'arms'],
  'false-grip-hang': ['grip'],
  'false-grip-pullup': ['lats', 'arms', 'grip'],
  'ring-support': ['arms', 'shoulder', 'core'],
  'ring-dip': ['chest', 'arms'],
  'transition-drill': ['lats', 'arms', 'chest'],
  'negative-muscle-up': ['lats', 'arms', 'chest'],
  'band-muscle-up': ['lats', 'arms', 'chest'],
  'jumping-muscle-up': ['lats', 'arms', 'chest'],
  'muscle-up-bar': ['lats', 'arms', 'chest'],
  'muscle-up-rings': ['lats', 'arms', 'chest'],
}
