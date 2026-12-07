import { useEffect, useMemo, useRef, useState } from 'react'
import { MOTIONS, type Frame, type Motion, type Pose, type V } from '../data/motions'
import { FigureBody, MUSCLES, type Body, type Look } from './figure'

// Körpermaße der Figur
const UPPER_ARM = 24
const FOREARM = 24
const TORSO = 46
const THIGH = 32
const SHIN = 32
const HEAD_OFFSET = 13
const HEAD_FORWARD = 3
const HEAD_R = 8.5
const RING_R = 8

/** Zwei-Gelenk-Kette: Mittelgelenk so, dass beide Längen stimmen. Unerreichbares Ziel → gestreckt in Richtung Ziel. */
function solve(root: V, target: V, l1: number, l2: number, bend: number): { mid: V; end: V } {
  const dx = target[0] - root[0]
  const dy = target[1] - root[1]
  const dist = Math.hypot(dx, dy) || 0.001
  const ux = dx / dist
  const uy = dy / dist
  const d = Math.min(dist, l1 + l2 - 0.01)
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a))
  return {
    mid: [root[0] + ux * a - uy * h * bend, root[1] + uy * a + ux * h * bend],
    end: [root[0] + ux * d, root[1] + uy * d],
  }
}

const lerp = (a: number, b: number, x: number) => a + (b - a) * x

function body(p: Pose): Body {
  const rad = (p.t * Math.PI) / 180
  const dir: V = [Math.sin(rad), Math.cos(rad)]
  const sh = p.sh ?? 0
  const top: V = [p.s[0] + dir[0] * sh, p.s[1] + dir[1] * sh]
  const hip: V = [top[0] + dir[0] * TORSO, top[1] + dir[1] * TORSO]
  // Kopf über dem Hals, leicht in Blickrichtung
  const head: V = [
    top[0] - dir[0] * HEAD_OFFSET + dir[1] * HEAD_FORWARD,
    top[1] - dir[1] * HEAD_OFFSET - dir[0] * HEAD_FORWARD,
  ]
  // Obergriff: Ellbogen zeigen zur Seite, in der Seitenansicht wirken die Arme kürzer
  const reach = Math.hypot(p.h[0] - p.s[0], p.h[1] - p.s[1])
  const projected = Math.sqrt((reach / 2) ** 2 + (0.35 * Math.max(0, UPPER_ARM + FOREARM - reach)) ** 2)
  const fs = p.fs ?? 0
  const arm = solve(p.s, p.h, lerp(UPPER_ARM, projected, fs), lerp(FOREARM, projected, fs), p.e ?? 1)
  const leg = solve(hip, p.f, THIGH, SHIN, p.k ?? -1)
  return { dir, shoulder: p.s, top, hip, head, elbow: arm.mid, hand: arm.end, knee: leg.mid, foot: leg.end }
}

const lerpV = (a: V, b: V, x: number): V => [lerp(a[0], b[0], x), lerp(a[1], b[1], x)]
const ease = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2

function mix(a: Pose, b: Pose, x: number): Pose {
  return {
    s: lerpV(a.s, b.s, x),
    t: lerp(a.t, b.t, x),
    h: lerpV(a.h, b.h, x),
    f: lerpV(a.f, b.f, x),
    sh: lerp(a.sh ?? 0, b.sh ?? 0, x),
    fs: lerp(a.fs ?? 0, b.fs ?? 0, x),
    e: b.e,
    k: b.k,
  }
}

/** Pose und Phase zum Zeitpunkt `time` im Loop */
function poseAt(frames: Frame[], time: number): { pose: Pose; label?: string } {
  const total = frames.reduce((sum, f) => sum + f.ms + (f.hold ?? 0), 0)
  let t = time % total
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i]
    const prev = frames[(i - 1 + frames.length) % frames.length]
    if (t < f.ms) return { pose: mix(prev.pose, f.pose, ease(t / f.ms)), label: f.label }
    t -= f.ms
    if (t < (f.hold ?? 0)) return { pose: f.pose, label: f.label }
    t -= f.hold ?? 0
  }
  return { pose: frames[0].pose, label: frames[0].label }
}

/** Ausschnitt, in den alle Posen passen */
function viewBox(m: Motion) {
  const xs: number[] = [0]
  const ys: number[] = [0]
  const total = m.frames.reduce((sum, f) => sum + f.ms + (f.hold ?? 0), 0)
  for (let t = 0; t < total; t += 50) {
    const b = body(poseAt(m.frames, t).pose)
    for (const [x, y] of [b.shoulder, b.hip, b.elbow, b.hand, b.knee, b.foot]) {
      xs.push(x)
      ys.push(y)
    }
    xs.push(b.head[0] - HEAD_R, b.head[0] + HEAD_R)
    ys.push(b.head[1] - HEAD_R, b.head[1] + HEAD_R)
  }
  if (m.floor !== undefined) ys.push(m.floor)
  const pad = 8
  const minX = Math.min(...xs) - pad
  const minY = Math.min(...ys) - pad
  let w = Math.max(...xs) - Math.min(...xs) + 2 * pad
  const h = Math.max(...ys) - Math.min(...ys) + 2 * pad
  // nicht zu schmal: Hochkant-Übungen bekommen etwas Luft zur Seite
  const minW = h * 0.75
  const x = w < minW ? minX - (minW - w) / 2 : minX
  w = Math.max(w, minW)
  return { x, y: minY, w, h }
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function ExerciseAnimation({ exerciseId }: { exerciseId: string }) {
  const motion = MOTIONS[exerciseId]
  const box = useMemo(() => (motion ? viewBox(motion) : undefined), [motion])
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [time, setTime] = useState(() => (motion ? motion.frames[0].ms + 200 : 0))
  const startRef = useRef<number | null>(null)
  const offsetRef = useRef(time)

  useEffect(() => {
    if (!motion || !playing) return
    let raf = 0
    startRef.current = null
    const tick = (now: number) => {
      if (startRef.current === null) startRef.current = now - offsetRef.current
      const t = now - startRef.current
      offsetRef.current = t
      setTime(t)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [motion, playing])

  if (!motion || !box) return null
  const { label } = poseAt(motion.frames, time)

  return (
    <figure className="anim" onClick={() => setPlaying(!playing)}>
      <Figure motion={motion} box={box} time={time} label={label} exerciseId={exerciseId} />
      <figcaption>
        <span>{label}</span>
        <span className="anim-state">{playing ? 'Tippen zum Pausieren' : '▶ Tippen zum Abspielen'}</span>
      </figcaption>
      {FIGURE_STYLE === 'muscles' && MUSCLES[exerciseId] && (
        <div className="anim-legend"><i /> arbeitende Muskeln</div>
      )}
    </figure>
  )
}

type Box = ReturnType<typeof viewBox>

export type FigureStyle = 'classic' | 'body' | 'muscles' | 'ghost'
/** Aktuell verwendeter Stil */
export const FIGURE_STYLE: FigureStyle = 'muscles'

/** Zeichnet die Figur samt Geräten zu einem Zeitpunkt */
function Figure({ motion, box, time, label, style = FIGURE_STYLE, exerciseId }: {
  motion: Motion; box: Box; time: number; label?: string; style?: FigureStyle; exerciseId?: string
}) {
  const { pose } = poseAt(motion.frames, time)
  const b = body(pose)
  const strapTop = box.y - 20
  const look: Look = {
    solid: style !== 'classic',
    muscles: style === 'muscles' && exerciseId ? MUSCLES[exerciseId] : undefined,
  }
  const ghost = style === 'ghost' ? body(motion.frames[0].pose) : undefined
  return (
    <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={`Animation: ${label ?? ''}`}>
      {motion.floor !== undefined && (
        <line className="anim-floor" x1={box.x} x2={box.x + box.w} y1={motion.floor} y2={motion.floor} />
      )}
      {motion.props.includes('parallel') && (
        <g className="anim-prop">
          <line x1={-42} x2={42} y1={2} y2={2} strokeWidth={5} />
          <line x1={-34} x2={-34} y1={2} y2={box.y + box.h} strokeWidth={4} />
          <line x1={34} x2={34} y1={2} y2={box.y + box.h} strokeWidth={4} />
        </g>
      )}
      {motion.props.includes('rings') && (
        <g className="anim-prop">
          <line x1={0} y1={strapTop} x2={b.hand[0]} y2={b.hand[1] - RING_R} strokeWidth={2} />
        </g>
      )}
      {ghost && (
        <g opacity={0.22}>
          <FigureBody b={ghost} look={{ solid: false }} headR={HEAD_R} />
        </g>
      )}
      {motion.props.includes('band') && <path className="anim-band" d={`M-3,0 L${b.knee[0]},${b.knee[1]} L3,0`} />}

      <FigureBody b={b} look={look} headR={HEAD_R} />

      {motion.props.includes('bar') && <circle className="anim-bar" cx={0} cy={0} r={4.5} />}
      {motion.props.includes('rings') && <circle className="anim-ring" cx={b.hand[0]} cy={b.hand[1]} r={RING_R} />}
    </svg>
  )
}

/** Nur Entwicklung: alle Übungen in ihren Schlüsselposen */
export function AnimationSheet() {
  return (
    <main className="screen" style={{ maxWidth: 'none' }}>
      {Object.entries(MOTIONS).map(([id, m]) => {
        const box = viewBox(m)
        let t = 0
        const times = m.frames.map((f) => (t += f.ms + (f.hold ?? 0)) - (f.hold ?? 0) - 1)
        return (
          <div key={id} className="anim-sheet-row">
            <strong>{id}</strong>
            <div className="anim-sheet-frames">
              {times.map((time, i) => (
                <div key={i} className="anim-sheet-frame">
                  <Figure motion={m} box={box} time={time} />
                  <small>{m.frames[i].label}</small>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </main>
  )
}

/** Gibt es eine Animation für diese Übung? */
export const hasAnimation = (id: string) => id in MOTIONS
