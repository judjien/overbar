import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Point } from '../lib/progress'

/** Breite eines Elements messen (Diagramme passen sich an) */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

/** Runde Achsenwerte: 0, 2, 4 … / 0, 5, 10 … / 0, 10, 20 … */
export function niceScale(max: number, ticks = 3) {
  if (max <= 0) return { max: ticks, step: 1 }
  const raw = max / ticks
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag
  return { max: Math.ceil(max / step) * step, step }
}

const dayFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'numeric' })
const longFmt = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'long' })

/* ───────── Linie: eine Reihe, Fadenkreuz beim Tippen ───────── */

export function LineChart({ points, unit, label }: { points: Point[]; unit: string; label: string }) {
  const [wrap, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)
  const H = 190
  const pad = { l: 30, r: 34, t: 14, b: 26 }
  const iw = Math.max(0, width - pad.l - pad.r)
  const ih = H - pad.t - pad.b
  const { max, step } = niceScale(Math.max(...points.map((p) => p.y), 1))
  const x0 = points[0]?.x ?? 0
  const x1 = points[points.length - 1]?.x ?? 0
  const sx = (x: number) => pad.l + (x1 === x0 ? iw / 2 : ((x - x0) / (x1 - x0)) * iw)
  const sy = (y: number) => pad.t + ih - (y / max) * ih
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x)},${sy(p.y)}`).join('')
  const area = points.length > 1 ? `${line}L${sx(x1)},${sy(0)}L${sx(x0)},${sy(0)}Z` : ''
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step)
  const last = points[points.length - 1]

  const pick = (e: PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - r.left + pad.l
    let best = 0
    points.forEach((p, i) => {
      if (Math.abs(sx(p.x) - px) < Math.abs(sx(points[best].x) - px)) best = i
    })
    setActive(best)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setActive((a) => Math.max(0, (a ?? points.length) - 1))
    if (e.key === 'ArrowRight') setActive((a) => Math.min(points.length - 1, (a ?? -1) + 1))
  }
  const ap = active !== null ? points[active] : undefined

  return (
    <div className="chart" ref={wrap} tabIndex={0} onKeyDown={onKey} onBlur={() => setActive(null)}
      aria-label={`${label}: ${points.length} Trainingstage, zuletzt ${last?.y ?? 0} ${unit}`}>
      {width > 0 && (
        <svg width={width} height={H} role="img" aria-hidden>
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid" x1={pad.l} x2={width - pad.r} y1={sy(t)} y2={sy(t)} />
              <text className="tick" x={pad.l - 8} y={sy(t)} dy="0.35em" textAnchor="end">{t}</text>
            </g>
          ))}
          {points.length > 0 && (
            <>
              <text className="tick" x={sx(x0)} y={H - 6} textAnchor={points.length > 1 ? 'start' : 'middle'}>{dayFmt.format(x0)}</text>
              {points.length > 1 && <text className="tick" x={sx(x1)} y={H - 6} textAnchor="end">{dayFmt.format(x1)}</text>}
            </>
          )}
          {area && <path className="area" d={area} />}
          <path className="line" d={line} />
          {ap && <line className="crosshair" x1={sx(ap.x)} x2={sx(ap.x)} y1={pad.t} y2={pad.t + ih} />}
          {points.map((p, i) =>
            i === points.length - 1 || i === active ? <circle key={p.x} className="dot" cx={sx(p.x)} cy={sy(p.y)} r={4.5} /> : null,
          )}
          {last && <text className="end-label" x={sx(last.x) + 9} y={sy(last.y)} dy="0.35em">{last.y}</text>}
          <rect className="hit" x={pad.l} y={0} width={iw} height={H}
            onPointerDown={pick} onPointerMove={(e) => e.buttons || e.pointerType === 'mouse' ? pick(e) : undefined}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)} />
        </svg>
      )}
      {ap && (
        <div className="tooltip" style={{ left: Math.min(Math.max(sx(ap.x), 60), width - 60) }}>
          <strong>{ap.y} {unit}</strong>
          <span>{longFmt.format(ap.x)}</span>
        </div>
      )}
    </div>
  )
}

/* ───────── Säulen: eine Reihe, Wert am Säulenkopf nur für Höchstwert und aktuelle Woche ───────── */

export interface Bar {
  key: number
  label: string
  tooltip: string
  value: number
}

export function BarChart({ bars, max, unit, label }: { bars: Bar[]; max: number; unit: string; label: string }) {
  const [wrap, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)
  const H = 130
  const pad = { l: 6, r: 6, t: 20, b: 22 }
  const iw = Math.max(0, width - pad.l - pad.r)
  const ih = H - pad.t - pad.b
  const band = iw / Math.max(1, bars.length)
  const bw = Math.min(24, band - 2)
  const top = Math.max(max, 1)
  const maxIdx = bars.reduce((m, b, i) => (b.value > bars[m].value ? i : m), 0)

  const barPath = (x: number, h: number) => {
    const r = Math.min(4, h, bw / 2)
    const y = pad.t + ih - h
    const base = pad.t + ih
    return `M${x},${base}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${base}Z`
  }

  return (
    <div className="chart" ref={wrap} aria-label={`${label}: ${bars.map((b) => `${b.label} ${b.value}`).join(', ')}`}>
      {width > 0 && (
        <svg width={width} height={H} role="img" aria-hidden>
          <line className="axis" x1={pad.l} x2={width - pad.r} y1={pad.t + ih} y2={pad.t + ih} />
          {bars.map((b, i) => {
            const x = pad.l + i * band + (band - bw) / 2
            const h = (b.value / top) * ih
            const showLabel = b.value > 0 && (i === maxIdx || i === bars.length - 1 || i === active)
            return (
              <g key={b.key} className={i === active ? 'bar-g on' : 'bar-g'}>
                {h > 0 && <path className="bar" d={barPath(x, h)} />}
                {showLabel && <text className="cap-label" x={x + bw / 2} y={pad.t + ih - h - 6} textAnchor="middle">{b.value}</text>}
                {(i % 2 === bars.length % 2 || i === bars.length - 1) && (
                  <text className="tick" x={x + bw / 2} y={H - 6} textAnchor="middle">{b.label}</text>
                )}
                <rect className="hit" x={pad.l + i * band} y={0} width={band} height={H}
                  onPointerDown={() => setActive(i === active ? null : i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)} />
              </g>
            )
          })}
        </svg>
      )}
      {active !== null && bars[active] && (
        <div className="tooltip" style={{ left: Math.min(Math.max(pad.l + active * band + band / 2, 60), width - 60) }}>
          <strong>{bars[active].value} {unit}</strong>
          <span>{bars[active].tooltip}</span>
        </div>
      )}
    </div>
  )
}
