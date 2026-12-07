import { useEffect, useRef, useState } from 'react'
import { addRest, stopRest, useRest } from '../lib/restTimer'
import { beep } from '../lib/sound'
import { formatClock } from '../lib/format'
import { getSettings } from '../lib/settings'

/** Pausenleiste über der Tab-Leiste, sichtbar solange eine Pause läuft. */
export function RestTimer() {
  const rest = useRest()
  const [now, setNow] = useState(Date.now())
  const beeped = useRef<number | null>(null)

  useEffect(() => {
    if (!rest) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [rest])

  const remaining = rest ? (rest.endAt - now) / 1000 : 0
  const done = !!rest && remaining <= 0

  useEffect(() => {
    if (!rest || !done || beeped.current === rest.endAt) return
    beeped.current = rest.endAt
    // Nur piepen, wenn die Pause gerade erst vorbei ist (nicht nach Rückkehr aus dem Hintergrund)
    if (getSettings().sound && now - rest.endAt < 3000) beep()
    const t = setTimeout(stopRest, 15000)
    return () => clearTimeout(t)
  }, [done, rest, now])

  if (!rest) return null
  const progress = done ? 1 : 1 - remaining / rest.total

  return (
    <div className={done ? 'rest done' : 'rest'} role="timer">
      <div className="rest-bar" style={{ transform: `scaleX(${progress})` }} />
      <div className="rest-content">
        <div>
          <div className="rest-label">{done ? 'Pause vorbei' : 'Pause'}</div>
          <div className="rest-time">{done ? 'Los geht’s!' : formatClock(remaining)}</div>
        </div>
        <div className="rest-actions">
          {!done && <button onClick={() => addRest(30)}>+30 s</button>}
          <button onClick={stopRest}>{done ? 'OK' : 'Überspringen'}</button>
        </div>
      </div>
    </div>
  )
}
