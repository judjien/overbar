import { db } from '../db'
import { getSettings, setSettings } from './settings'

interface BackupFile {
  app: 'overbar'
  version: 1
  exportedAt: string
  workouts: unknown[]
  sets: unknown[]
  customExercises: unknown[]
  settings: unknown
}

export async function exportBackup() {
  const data: BackupFile = {
    app: 'overbar',
    version: 1,
    exportedAt: new Date().toISOString(),
    workouts: await db.workouts.toArray(),
    sets: await db.sets.toArray(),
    customExercises: await db.customExercises.toArray(),
    settings: getSettings(),
  }
  const name = `overbar-backup-${new Date().toISOString().slice(0, 10)}.json`
  const file = new File([JSON.stringify(data, null, 1)], name, { type: 'application/json' })

  // Auf dem iPhone: Teilen-Menü (In Dateien sichern, AirDrop, Mail …)
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'OVERBAR Backup' })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export async function importBackup(file: File) {
  const data = JSON.parse(await file.text()) as BackupFile
  if (data?.app !== 'overbar' || !Array.isArray(data.workouts) || !Array.isArray(data.sets))
    throw new Error('Das ist keine OVERBAR-Backup-Datei.')
  await db.transaction('rw', db.workouts, db.sets, db.customExercises, async () => {
    await Promise.all([db.workouts.clear(), db.sets.clear(), db.customExercises.clear()])
    await db.workouts.bulkAdd(data.workouts as never[])
    await db.sets.bulkAdd(data.sets as never[])
    await db.customExercises.bulkAdd((data.customExercises ?? []) as never[])
  })
  if (data.settings && typeof data.settings === 'object') setSettings(data.settings)
  return { workouts: data.workouts.length, sets: data.sets.length }
}

export async function deleteAllData() {
  await db.transaction('rw', db.workouts, db.sets, db.customExercises, async () => {
    await Promise.all([db.workouts.clear(), db.sets.clear(), db.customExercises.clear()])
  })
  localStorage.removeItem('overbar.rest')
}
