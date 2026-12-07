import type { ReactNode } from 'react'
import { ExerciseAnimation } from '../components/ExerciseAnimation'
import { navigate } from '../lib/router'

function ExLink({ id, children }: { id: string; children: ReactNode }) {
  return <button className="inline-link" onClick={() => navigate(`/exercises/${id}`)}>{children}</button>
}

export function Guide() {
  return (
    <main className="screen guide">
      <button className="link back" onClick={() => navigate('/exercises')}>‹ Übungen</button>
      <div className="eyebrow">Grundlagen</div>
      <h1>Der Muscle-Up erklärt</h1>
      <p className="lead">
        Ein Muscle-Up bringt dich aus dem Hang unter der Stange in den Stütz darüber. Er verbindet einen
        Klimmzug und einen Dip, und dazwischen liegt der Übergang. Genau der macht ihn schwer.
      </p>

      <ExerciseAnimation exerciseId="muscle-up-bar" />

      <h2>Die drei Phasen</h2>
      <ol className="phases">
        <li>
          <strong>Zug</strong>
          <p>
            Explosiv und höher als bei einem normalen Klimmzug: Die Stange soll Richtung Hüfte kommen, nicht nur zum Kinn.
            Starte leicht vor der Stange, damit dein Körper um sie herum ziehen kann. Trainiert mit{' '}
            <ExLink id="chest-to-bar">Chest-to-Bar</ExLink> und <ExLink id="explosive-pullup">explosiven Klimmzügen</ExLink>.
          </p>
        </li>
        <li>
          <strong>Übergang</strong>
          <p>
            Am höchsten Punkt drehen die Handgelenke über die Stange und die Brust kippt schnell nach vorn.
            Die Ellbogen bleiben eng am Körper. Das ist die technisch schwierigste Phase. Üben lässt sie sich mit{' '}
            <ExLink id="transition-drill">Übergangsdrills</ExLink> und <ExLink id="negative-muscle-up">negativen Muscle-Ups</ExLink>.
          </p>
        </li>
        <li>
          <strong>Drücken</strong>
          <p>
            Aus der tiefen Position über der Stange drückst du dich in den Stütz. Das ist ein Dip mit stark nach vorn
            geneigtem Oberkörper, genau wie bei <ExLink id="straight-bar-dip">Straight-Bar-Dips</ExLink>.
          </p>
        </li>
      </ol>

      <h2>Stange oder Ringe?</h2>
      <div className="variants">
        <div className="variant">
          <span className="eyebrow">Stange</span>
          <p>Fester Griffpunkt, dein Körper muss um die Stange herum. Meist der erste Muscle-Up, den man schafft.</p>
        </div>
        <div className="variant">
          <span className="eyebrow">Ringe</span>
          <p>Die Ringe kommen zum Körper, der Übergang ist flüssiger. Dafür brauchst du den False Grip und Stabilität.</p>
        </div>
      </div>

      <h2>Der False Grip</h2>
      <p>
        An den Ringen liegt der Ring nicht in den Fingern, sondern tief in der Handwurzel, das Handgelenk ist stark
        gebeugt. So musst du im Übergang nicht umgreifen. Fang mit dem <ExLink id="false-grip-hang">False-Grip-Hang</ExLink> und
        den Füßen am Boden an: Die Handgelenke brauchen ein paar Wochen Gewöhnung.
      </p>

      <ExerciseAnimation exerciseId="muscle-up-rings" />

      <h2>Warum nicht einfach mit Schwung?</h2>
      <p>
        Mit Schwung (Kipping) lässt sich ein Muscle-Up erzwingen, bevor die Kraft da ist. Das Ergebnis ist oft der
        <b> Chicken Wing</b>: Ein Arm kommt vor dem anderen über die Stange, Ellbogen und Schulter werden einseitig stark
        belastet. Bau deshalb erst die Kraft strikt auf (Stufen 1 bis 3 deiner Leiter). Später darf ein wenig Schwung helfen,
        dann aber mit sauberer Technik.
      </p>

      <h2>Wann bin ich bereit?</h2>
      <p>Grobe Richtwerte, die du in der Meilenstein-Leiter wiederfindest:</p>
      <ul className="cues">
        <li>etwa 10 strikte Klimmzüge</li>
        <li>3–5 Chest-to-Bar-Klimmzüge</li>
        <li>10–15 Dips und 5 Straight-Bar-Dips</li>
        <li>kontrollierte negative Muscle-Ups</li>
      </ul>
      <button className="secondary" onClick={() => navigate('/progress')}>Zu deiner Meilenstein-Leiter</button>

      <h2>Typische Fehler</h2>
      <ul className="mistakes">
        <li><b>Senkrecht ziehen:</b> Der Kopf stößt an die Stange. Zieh um die Stange herum, Richtung Hüfte.</li>
        <li><b>Zu früh nach vorn kippen,</b> bevor du hoch genug bist. Erst Höhe, dann Übergang.</li>
        <li><b>Chicken Wing:</b> beide Arme gleichzeitig über die Stange bringen.</li>
        <li><b>Ellbogen weit außen:</b> Eng geführte Ellbogen machen den Übergang leichter.</li>
        <li><b>False Grip verloren</b> (Ringe): Griff vor jeder Wiederholung neu setzen.</li>
      </ul>

      <h2>Gesund bleiben</h2>
      <ul className="cues">
        <li>Vor jedem Training 5 Minuten aufwärmen: Handgelenke, Schultern, ein paar leichte Sätze.</li>
        <li>Sehnen passen sich langsamer an als Muskeln: Steigere Umfang und Intensität schrittweise.</li>
        <li>Zwischen harten Zug-Tagen etwa 48 Stunden Pause einplanen.</li>
        <li>Schmerz in Ellbogen, Schulter oder Handgelenk heißt: Satz beenden, nicht durchziehen. Notiere es im Workout.</li>
      </ul>
      <p className="muted small">
        Diese Hinweise ersetzen keine medizinische Beratung. Bei anhaltenden Schmerzen lass das ärztlich oder
        physiotherapeutisch abklären.
      </p>
    </main>
  )
}
