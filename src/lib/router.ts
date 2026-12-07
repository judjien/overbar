import { useSyncExternalStore } from 'react'

const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}

/** Aktueller Pfad aus dem Hash, z. B. "/history/3" */
export function useRoute() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1) || '/')
}

export function navigate(path: string, replace = false) {
  if (replace) window.location.replace('#' + path)
  else window.location.hash = path
  window.scrollTo(0, 0)
}
