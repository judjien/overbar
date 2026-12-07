import { useToasts } from '../lib/toast'

/** Erfolgsmeldungen oben (neuer Rekord, Meilenstein erreicht) */
export function Toasts() {
  const toasts = useToasts()
  if (!toasts.length) return null
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <strong>{t.title}</strong>
          {t.text && <span>{t.text}</span>}
        </div>
      ))}
    </div>
  )
}
