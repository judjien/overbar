import { useEffect, useRef, useState } from 'react'
import { setSettings, useSettings } from '../lib/settings'
import { exportBackup, importBackup, deleteAllData } from '../lib/backup'
import { beep, unlockAudio } from '../lib/sound'
import { formatClock } from '../lib/format'
import { Sheet } from '../components/Sheet'
import { InstallHint } from '../components/InstallHint'
import { Stepper } from '../components/Stepper'
import { MILESTONES, STAGES } from '../data/milestones'

const REST_OPTIONS = [60, 90, 120, 150, 180, 240]

export function Settings() {
  const settings = useSettings()
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string>()
  const [confirm, setConfirm] = useState<'import' | 'delete' | 'targets' | null>(null)
  const [pending, setPending] = useState<File>()
  const [persisted, setPersisted] = useState<boolean>()

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted)
  }, [])

  return (
    <main className="screen">
      <h1>Einstellungen</h1>

      <h3 className="section-title">Pause zwischen Sätzen</h3>
      <div className="chips">
        {REST_OPTIONS.map((s) => (
          <button key={s} className={settings.restSeconds === s ? 'chip on' : 'chip'} onClick={() => setSettings({ restSeconds: s })}>
            {formatClock(s)}
          </button>
        ))}
      </div>
      <p className="muted small">Für Kraft am Muscle-Up sind 2–3 Minuten ein guter Standard.</p>

      <h3 className="section-title">Ton am Pausenende</h3>
      <div className="card">
        <label className="toggle">
          <input type="checkbox" checked={settings.sound} onChange={(e) => setSettings({ sound: e.target.checked })} />
          <span>Ton abspielen</span>
        </label>
        <button className="secondary" onClick={() => { unlockAudio(); setTimeout(() => beep(), 50) }}>Ton testen</button>
        <p className="muted small">Auf dem iPhone ist der Ton stumm, wenn der Stummschalter aktiv ist.</p>
      </div>

      <h3 className="section-title">Meilensteine</h3>
      <div className="card">
        <p className="muted small">Die Zielwerte der Leiter sind Richtwerte. Passe sie an, wenn sie für dich nicht stimmen.</p>
        <button className="secondary" onClick={() => setConfirm('targets')}>Zielwerte anpassen</button>
      </div>

      <h3 className="section-title">Daten & Backup</h3>
      <div className="card">
        <p className="muted small">
          Deine Daten liegen nur auf diesem Gerät{persisted ? ' (dauerhaft gespeichert)' : ''}. Mach ab und zu ein Backup,
          z. B. in „Dateien“ oder per AirDrop auf den Mac.
        </p>
        <button className="primary" onClick={() => exportBackup().catch((e) => setMessage(String(e)))}>Backup exportieren</button>
        <button className="secondary" onClick={() => fileRef.current?.click()}>Backup importieren</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) { setPending(f); setConfirm('import') }
          }}
        />
        {message && <p className="hint">{message}</p>}
      </div>

      <InstallHint always />

      <button className="danger" onClick={() => setConfirm('delete')}>Alle Daten löschen</button>
      <p className="muted small center">OVERBAR {__APP_VERSION__}</p>

      {confirm === 'import' && pending && (
        <Sheet title="Backup importieren?" onClose={() => setConfirm(null)}>
          <p className="muted">Alle aktuellen Daten werden durch „{pending.name}“ ersetzt.</p>
          <button
            className="primary big"
            onClick={async () => {
              setConfirm(null)
              try {
                const r = await importBackup(pending)
                setMessage(`Importiert: ${r.workouts} Workouts, ${r.sets} Sätze.`)
              } catch (e) {
                setMessage((e as Error).message)
              }
            }}
          >
            Ersetzen & importieren
          </button>
        </Sheet>
      )}
      {confirm === 'targets' && (
        <Sheet title="Zielwerte" onClose={() => setConfirm(null)}>
          {STAGES.map((st) => (
            <div key={st.stage} className="targets-stage">
              <h3 className="section-title">Stufe {st.stage} · {st.name}</h3>
              {MILESTONES.filter((m) => m.stage === st.stage).map((m) => {
                const value = settings.milestoneTargets[m.id] ?? m.target
                return (
                  <div key={m.id} className="target-row">
                    <span>{m.title(value)}</span>
                    <Stepper
                      label={m.measure === 'seconds' ? 'Sekunden' : 'Wiederholungen'}
                      value={value}
                      min={1}
                      step={m.measure === 'seconds' ? 5 : 1}
                      unit={m.measure === 'seconds' ? 's' : undefined}
                      onChange={(v) => setSettings({ milestoneTargets: { ...settings.milestoneTargets, [m.id]: Math.max(1, v) } })}
                    />
                  </div>
                )
              })}
            </div>
          ))}
          <button className="secondary" onClick={() => setSettings({ milestoneTargets: {} })}>Auf Standardwerte zurücksetzen</button>
        </Sheet>
      )}
      {confirm === 'delete' && (
        <Sheet title="Alle Daten löschen?" onClose={() => setConfirm(null)}>
          <p className="muted">Alle Workouts, Sätze und eigenen Übungen werden gelöscht. Das lässt sich nicht rückgängig machen.</p>
          <button className="danger" onClick={async () => { await deleteAllData(); setConfirm(null); setMessage('Alle Daten gelöscht.') }}>
            Endgültig löschen
          </button>
        </Sheet>
      )}
    </main>
  )
}
