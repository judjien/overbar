import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { TEMPLATES } from '../data/templates'
import { EXERCISES } from '../data/exercises'
import { suggestNext, workoutsThisWeek } from '../lib/suggest'
import { startWorkout, bestValue } from '../lib/workout'
import { currentStage, milestoneStatus, nextGoal } from '../lib/progress'
import { STAGES } from '../data/milestones'
import { useSettings } from '../lib/settings'
import { navigate } from '../lib/router'
import { relativeDay, formatDuration } from '../lib/format'
import { Sheet } from '../components/Sheet'
import { InstallHint } from '../components/InstallHint'

const exName = (id: string) => EXERCISES.find((e) => e.id === id)?.name ?? id

export function Home() {
  const workouts = useLiveQuery(() => db.workouts.orderBy('startedAt').reverse().toArray(), [])
  const allSets = useLiveQuery(() => db.sets.toArray(), [])
  const { milestoneTargets } = useSettings()
  const [picking, setPicking] = useState(false)
  if (!workouts || !allSets) return null

  const active = workouts.find((w) => !w.finishedAt)
  const finished = workouts.filter((w) => w.finishedAt)
  const last = finished[0]
  const status = milestoneStatus(allSets, milestoneTargets)
  const stage = currentStage(status)
  const goal = nextGoal(status, stage)
  const stageInfo = STAGES.find((s) => s.stage === stage)
  const stageMain = status.filter((s) => s.milestone.stage === stage && s.milestone.path !== 'ringe')
  const stageDone = stageMain.filter((s) => s.achievedAt).length
  const pullGoal = status.find((s) => s.milestone.exerciseIds.includes('pullup') && !s.achievedAt)
  const suggestion = suggestNext(finished, stage)
  const week = workoutsThisWeek(finished)
  const bestPullups = bestValue(allSets.filter((s) => s.exerciseId === 'pullup'), 'reps')

  return (
    <main className="screen">
      <header className="brand">
        <h1>OVER<span>BAR</span></h1>
        <p>Dein Weg zum ersten Muscle-Up</p>
      </header>

      <InstallHint />

      <button className="card stage-card" onClick={() => navigate('/progress')}>
        {stageInfo ? (
          <>
            <div className="stage-card-head">
              <span className="eyebrow">Stufe {stage} von 5</span>
              <span className="muted small">{stageDone} / {stageMain.length} Ziele</span>
            </div>
            <h2>{stageInfo.name}</h2>
            {goal && (
              <>
                <div className="stage-goal">
                  <span>Nächstes Ziel: <b>{goal.milestone.title(goal.target)}</b></span>
                  <span className="muted">{goal.best} / {goal.target}{goal.milestone.measure === 'seconds' ? ' s' : ''}</span>
                </div>
                <div className="meter"><div style={{ width: `${Math.min(1, goal.best / goal.target) * 100}%` }} /></div>
              </>
            )}
          </>
        ) : (
          <>
            <span className="eyebrow">Alle Stufen geschafft</span>
            <h2>Muscle-Up erreicht 🎉</h2>
          </>
        )}
      </button>

      {active ? (
        <section className="card hero">
          <div className="eyebrow">Workout läuft</div>
          <h2>{active.title}</h2>
          <p className="muted">Gestartet {formatDuration(Date.now() - active.startedAt)} zuvor</p>
          <button className="primary big" onClick={() => navigate('/workout')}>Fortsetzen</button>
        </section>
      ) : (
        <section className="card hero">
          <div className="eyebrow">Nächstes Training</div>
          <h2>{suggestion.template?.name}</h2>
          <p className="muted">{suggestion.reason}</p>
          {suggestion.restHint && <p className="hint">{suggestion.restHint}</p>}
          <ul className="mini-list">
            {suggestion.template?.items.map((i) => (
              <li key={i.exerciseId}><span>{exName(i.exerciseId)}</span><span className="muted">{i.sets} × {i.target}</span></li>
            ))}
          </ul>
          <button className="primary big" onClick={() => startWorkout(suggestion.template)}>Training starten</button>
          <button className="secondary" onClick={() => setPicking(true)}>Andere Vorlage wählen</button>
        </section>
      )}

      <section className="stats">
        <div className="stat">
          <div className="stat-value">{week}<small> / 3–4</small></div>
          <div className="stat-label">Diese Woche</div>
        </div>
        <div className="stat">
          <div className="stat-value">{bestPullups ?? '–'}{pullGoal && <small> / {pullGoal.target}</small>}</div>
          <div className="stat-label">Klimmzüge Bestwert</div>
        </div>
        <div className="stat">
          <div className="stat-value">{finished.length}</div>
          <div className="stat-label">Workouts gesamt</div>
        </div>
      </section>

      {last && (
        <section>
          <h3 className="section-title">Zuletzt</h3>
          <button className="row card" onClick={() => navigate(`/history/${last.id}`)}>
            <div>
              <div className="row-title">{last.title}</div>
              <div className="muted">{relativeDay(last.startedAt)} · {formatDuration((last.finishedAt ?? last.startedAt) - last.startedAt)}</div>
            </div>
            <span className="chev">›</span>
          </button>
        </section>
      )}

      {picking && (
        <Sheet title="Training wählen" onClose={() => setPicking(false)}>
          {TEMPLATES.map((t) => (
            <button key={t.id} className="row card" onClick={() => { setPicking(false); void startWorkout(t) }}>
              <div>
                <div className="row-title">{t.name}</div>
                <div className="muted">{t.description}</div>
              </div>
              <span className="chev">›</span>
            </button>
          ))}
          <button className="row card" onClick={() => { setPicking(false); void startWorkout() }}>
            <div>
              <div className="row-title">Freies Training</div>
              <div className="muted">Leer starten und Übungen selbst hinzufügen.</div>
            </div>
            <span className="chev">›</span>
          </button>
        </Sheet>
      )}
    </main>
  )
}
