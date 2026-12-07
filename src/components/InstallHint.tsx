import { useState } from 'react'

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

/** Hinweis im Browser: App zum Home-Bildschirm hinzufügen (eigener Datenspeicher!) */
export function InstallHint({ always = false }: { always?: boolean }) {
  const [hidden, setHidden] = useState(() => localStorage.getItem('overbar.installHint') === 'hidden')
  if (isStandalone() || (hidden && !always)) return null
  return (
    <div className="card install">
      <strong>Als App installieren</strong>
      <p>
        In Safari unten auf <b>Teilen</b> tippen, dann <b>Zum Home-Bildschirm</b>. Trainiere danach
        nur noch über das App-Icon: Die installierte App hat ihren eigenen Speicher.
      </p>
      {!always && (
        <button className="link" onClick={() => { localStorage.setItem('overbar.installHint', 'hidden'); setHidden(true) }}>
          Ausblenden
        </button>
      )}
    </div>
  )
}
