import { useSyncExternalStore } from 'react'

export interface Toast {
  id: number
  title: string
  text?: string
}

let toasts: Toast[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function showToast(title: string, text?: string) {
  const t = { id: Date.now() + Math.random(), title, text }
  toasts = [...toasts, t]
  emit()
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id)
    emit()
  }, 4500)
}

export function useToasts() {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => toasts)
}
