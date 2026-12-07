import { useSyncExternalStore } from 'react'

export interface RestState {
  endAt: number
  total: number
}

const KEY = 'overbar.rest'
const listeners = new Set<() => void>()
let state: RestState | null = read()

function read(): RestState | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}
function write(next: RestState | null) {
  state = next
  if (next) localStorage.setItem(KEY, JSON.stringify(next))
  else localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export const startRest = (seconds: number) => write({ endAt: Date.now() + seconds * 1000, total: seconds })
export const addRest = (seconds: number) =>
  state && write({ endAt: Math.max(Date.now(), state.endAt) + seconds * 1000, total: state.total + seconds })
export const stopRest = () => write(null)

export function useRest() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  )
}
