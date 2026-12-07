import { useSyncExternalStore } from 'react'

export interface Settings {
  restSeconds: number
  sound: boolean
}

const KEY = 'overbar.settings'
const DEFAULTS: Settings = { restSeconds: 150, sound: true }
const listeners = new Set<() => void>()
let cache: Settings = load()

function load(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return DEFAULTS
  }
}

export function getSettings() {
  return cache
}

export function setSettings(patch: Partial<Settings>) {
  cache = { ...cache, ...patch }
  localStorage.setItem(KEY, JSON.stringify(cache))
  listeners.forEach((l) => l())
}

export function useSettings() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => cache,
  )
}
