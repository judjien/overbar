import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Workout, type WorkoutSet } from '../db'
import { STAGES } from '../data/milestones'
import { templateById } from '../data/templates'
import type { Exercise } from '../data/exercises'
import { useExerciseMap } from '../lib/exercises'
import { useSettings } from '../lib/settings'
import { navigate } from '../lib/router'
import { formatDay } from '../lib/format'
import {
  bestInWorkout, currentStage, dailyBest, milestoneStatus, personalRecords, startOfWeek, weekStreak, weeklyVolume,
  type MilestoneStatus,
} from '../lib/progress'
import { BarChart, LineChart } from '../components/charts'

const shortDay = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'numeric' })

export function Progress() {
  const sets = useLiveQuery(() => db.sets.toArray(), [])
  const workouts = useLiveQuery(() => db.workouts.toArray(), [])
  const exercises = useExerciseMap()
  const { milestoneTargets } = useSettings()

  if (!sets || !workouts) return null
  const finished = workouts.filter((w) => w.finishedAt)
  const status = milestoneStatus(sets, milestoneTargets)
  const stage = currentStage(status)

  return (
    <main className="screen">
      <h1>Fortschritt</h1>
      <Ladder status={status} stage={stage} />
      <TrendSection sets={sets} exercises={exercises} />
      <RecordsSection sets={sets} exercises={exercises} />
      <WeekSection sets={sets} workouts={finished} exercises={exercises} />
      <TestSection sets={sets} workouts={finished} exercises={exercises} />
    </main>
  )
}

/* ───────── Meilenstein-Leiter ───────── */

function Ladder({ status, stage }: { status: MilestoneStatus[]; stage: number }) {
  const [open, setOpen] = useState<number>(Math.min(stage, 5))
  return (
    <section>
      <h3 className="section-title">Meilenstein-Leiter</h3>
      <div className="ladder">
        {STAGES.map((s) => {
          const items = status.filter((x) => x.milestone.stage === s.stage)
          const main = items.filter((x) => x.milestone.path !== 'ringe')
          const done = main.filter((x) => x.achievedAt).length
          const complete = done === main.length
          const isCurrent = s.stage === stage
          const isOpen = open === s.stage
          const state = complete ? 'done' : isCurrent ? 'current' : s.stage < stage ? 'done' : 'locked'
          return (
            <div key={s.stage} className={`stage ${state}`}>
              <button className="stage-head" onClick={() => setOpen(isOpen ? 0 : s.stage)} aria-expanded={isOpen}>
                <span className="stage-num">{complete ? '✓' : s.stage}</span>
                <span className="stage-name">
                  <strong>{s.name}</strong>
                  <small>{isCurrent ? 'Aktuelle Stufe' : complete ? 'Geschafft' : `${done} / ${main.length} Ziele`}</small>
                </span>
                {isCurrent && <span className="stage-count">{done} / {main.length}</span>}
                <span className="chev">{isOpen ? '⌃' : '⌄'}</span>
              </button>
              {isOpen && (
                <div className="stage-body">
                  <p className="muted small">{s.text}</p>
                  {items.map((x) => <MilestoneRow key={x.milestone.id} s={x} />)}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <p className="muted small">
        Ziele zählen, sobald du sie in einem Satz ohne Hilfe schaffst. Ringe-Ziele laufen parallel und
        blockieren die nächste Stufe nicht. Zielwerte änderst du unter „Mehr“.
      </p>
      <button className="secondary" onClick={() => navigate('/guide')}>Der Muscle-Up erklärt</button>
    </section>
  )
}

function MilestoneRow({ s }: { s: MilestoneStatus }) {
  const pct = Math.min(1, s.best / s.target)
  const unit = s.milestone.measure === 'seconds' ? ' s' : ''
  return (
    <div className={s.achievedAt ? 'milestone done' : 'milestone'}>
      <span className="ms-check" aria-hidden>{s.achievedAt ? '✓' : ''}</span>
      <div className="ms-main">
        <div className="ms-title">
          {s.milestone.title(s.target)}
          {s.milestone.path === 'ringe' && <span className="tag">Ringe</span>}
        </div>
        {s.achievedAt ? (
          <div className="muted small">Geschafft am {formatDay(s.achievedAt)}</div>
        ) : (
          <div className="ms-progress">
            <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={s.target} aria-valuenow={s.best}>
              <div style={{ width: `${pct * 100}%` }} />
            </div>
            <span className="small">{s.best}{unit} / {s.target}{unit}</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* ───────── Verlauf pro Übung ───────── */

type Sets = WorkoutSet[]
type ExMap = ReturnType<typeof useExerciseMap>

function TrendSection({ sets, exercises }: { sets: Sets; exercises: ExMap }) {
  const withData = useMemo(() => {
    // Häufigste Übungen zuerst
    const count = new Map<string, number>()
    for (const s of sets) count.set(s.exerciseId, (count.get(s.exerciseId) ?? 0) + 1)
    return [...exercises.values()].filter((e) => count.has(e.id)).sort((a, b) => count.get(b.id)! - count.get(a.id)!)
  }, [sets, exercises])
  const [picked, setPicked] = useState<string>()
  const [table, setTable] = useState(false)
  const ex = exercises.get(picked ?? '') ?? withData.find((e) => e.id === 'pullup') ?? withData[0]

  return (
    <section>
      <h3 className="section-title">Verlauf</h3>
      {!ex ? (
        <p className="muted card">Sobald du Sätze loggst, siehst du hier deine Entwicklung pro Übung.</p>
      ) : (
        <div className="card">
          <div className="chips scroll">
            {withData.map((e) => (
              <button key={e.id} className={e.id === ex.id ? 'chip on' : 'chip'} onClick={() => setPicked(e.id)}>{e.name}</button>
            ))}
          </div>
          <Trend ex={ex} sets={sets} table={table} />
          <button className="link" onClick={() => setTable(!table)}>{table ? 'Als Diagramm' : 'Als Tabelle'}</button>
        </div>
      )}
    </section>
  )
}

function Trend({ ex, sets, table }: { ex: Exercise; sets: Sets; table: boolean }) {
  const { points, withAssist } = dailyBest(sets, ex)
  const unit = ex.type === 'time' ? 's' : 'Wdh.'
  return (
    <>
      <div className="chart-title">
        <strong>{ex.name}</strong>
        <span className="muted small">Bester Satz pro Trainingstag{withAssist ? ' (mit Hilfe)' : ', ohne Hilfe'}</span>
      </div>
      {table ? (
        <table className="data">
          <thead><tr><th>Datum</th><th>{unit}</th></tr></thead>
          <tbody>{[...points].reverse().map((p) => <tr key={p.x}><td>{formatDay(p.x)}</td><td>{p.y}</td></tr>)}</tbody>
        </table>
      ) : (
        <LineChart points={points} unit={unit} label={ex.name} />
      )}
    </>
  )
}

/* ───────── Rekorde ───────── */

function RecordsSection({ sets, exercises }: { sets: Sets; exercises: ExMap }) {
  const records = personalRecords(sets, exercises)
  if (!records.length) return null
  return (
    <section>
      <h3 className="section-title">Rekorde</h3>
      <div className="records">
        {records.map((r) => (
          <button key={r.exercise.id} className="record" onClick={() => navigate(`/exercises/${r.exercise.id}`)}>
            <span className="record-value">{r.value}<small>{r.exercise.type === 'time' ? ' s' : ''}</small></span>
            <span className="record-name">{r.exercise.name}</span>
            <span className="muted small">{formatDay(r.at)}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

/* ───────── Woche: Serie, Volumen, Kalender ───────── */

function WeekSection({ sets, workouts, exercises }: { sets: Sets; workouts: Workout[]; exercises: ExMap }) {
  const volume = weeklyVolume(sets, exercises, 8)
  const max = Math.max(...volume.map((v) => Math.max(v.zug, v.druck)))
  const streak = weekStreak(workouts)
  const thisWeek = workouts.filter((w) => w.startedAt >= startOfWeek(Date.now())).length
  const toBars = (key: 'zug' | 'druck') =>
    volume.map((v) => ({
      key: v.week,
      label: shortDay.format(v.week),
      tooltip: `Woche ab ${shortDay.format(v.week)}`,
      value: v[key],
    }))

  return (
    <section>
      <h3 className="section-title">Training</h3>
      <div className="stats two">
        <div className="stat">
          <div className="stat-value">{thisWeek}<small> / 3–4</small></div>
          <div className="stat-label">Einheiten diese Woche</div>
        </div>
        <div className="stat">
          <div className="stat-value">{streak}<small> {streak === 1 ? 'Woche' : 'Wochen'}</small></div>
          <div className="stat-label">Serie mit ≥ 3 Einheiten</div>
        </div>
      </div>
      <div className="card">
        <div className="chart-title">
          <strong>Zug-Wiederholungen pro Woche</strong>
          <span className="muted small">Klimmzüge, Rows, Übergang …</span>
        </div>
        <BarChart bars={toBars('zug')} max={max} unit="Wdh." label="Zug-Wiederholungen pro Woche" />
        <div className="chart-title">
          <strong>Druck-Wiederholungen pro Woche</strong>
          <span className="muted small">Dips, Liegestütze …</span>
        </div>
        <BarChart bars={toBars('druck')} max={max} unit="Wdh." label="Druck-Wiederholungen pro Woche" />
      </div>
      <Calendar workouts={workouts} />
    </section>
  )
}

const monthFmt = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' })

function Calendar({ workouts }: { workouts: Workout[] }) {
  const [offset, setOffset] = useState(0)
  const now = new Date()
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const byDay = new Map<number, number>()
  for (const w of workouts) {
    const d = new Date(w.startedAt).setHours(0, 0, 0, 0)
    if (!byDay.has(d)) byDay.set(d, w.id!)
  }
  const today = new Date().setHours(0, 0, 0, 0)
  const count = [...byDay.keys()].filter((d) => new Date(d).getMonth() === first.getMonth() && new Date(d).getFullYear() === first.getFullYear()).length

  return (
    <div className="card calendar">
      <div className="cal-head">
        <button className="icon-btn plain" aria-label="Vorheriger Monat" onClick={() => setOffset(offset - 1)}>‹</button>
        <div>
          <strong>{monthFmt.format(first)}</strong>
          <div className="muted small">{count} Trainingstage</div>
        </div>
        <button className="icon-btn plain" aria-label="Nächster Monat" onClick={() => setOffset(offset + 1)} disabled={offset >= 0}>›</button>
      </div>
      <div className="cal-grid">
        {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => <span key={d} className="cal-dow">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const d = new Date(first.getFullYear(), first.getMonth(), i + 1).getTime()
          const wid = byDay.get(d)
          return (
            <button key={d} className={`cal-day${wid ? ' trained' : ''}${d === today ? ' today' : ''}`}
              disabled={!wid} onClick={() => wid && navigate(`/history/${wid}`)}
              aria-label={`${i + 1}.${wid ? ', trainiert' : ''}`}>
              {i + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ───────── Einstiegstests im Vergleich ───────── */

function TestSection({ sets, workouts, exercises }: { sets: Sets; workouts: Workout[]; exercises: ExMap }) {
  const tests = workouts.filter((w) => w.templateId === 'test').sort((a, b) => a.startedAt - b.startedAt).slice(-4)
  const template = templateById('test')!
  return (
    <section>
      <h3 className="section-title">Einstiegstests</h3>
      {!tests.length ? (
        <p className="muted card">Mach den Einstiegstest alle 4 Wochen. Hier siehst du dann, wie sich deine Maximalwerte entwickeln.</p>
      ) : (
        <div className="card table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th />
                {tests.map((t) => <th key={t.id}>{shortDay.format(t.startedAt)}</th>)}
              </tr>
            </thead>
            <tbody>
              {template.items.map((item) => {
                const ex = exercises.get(item.exerciseId)!
                const vals = tests.map((t) => bestInWorkout(sets, t.id!, ex))
                return (
                  <tr key={item.exerciseId}>
                    <td className="row-head">{ex.name}</td>
                    {vals.map((v, i) => {
                      const prev = vals[i - 1]
                      const delta = v !== undefined && prev !== undefined ? v - prev : undefined
                      return (
                        <td key={tests[i].id}>
                          {v ?? '–'}{v !== undefined && ex.type === 'time' ? ' s' : ''}
                          {delta ? <small className={delta > 0 ? 'up' : 'down'}> {delta > 0 ? '+' : ''}{delta}</small> : null}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
