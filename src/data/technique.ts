/** Zusätzliche Technik-Inhalte pro Übung: Worauf achten, leichtere und schwerere Variante */
export interface Technique {
  cues: string[]
  easier: string
  harder: string
}

export const TECHNIQUE: Record<string, Technique> = {
  'dead-hang': {
    cues: ['Ganzer Griff, Daumen um die Stange', 'Ruhig weiteratmen', 'Lieber mehrere kurze Hangs als einen zu langen'],
    easier: 'Füße leicht am Boden oder auf einem Kasten abstützen.',
    harder: 'Länger halten oder abwechselnd eine Hand entlasten.',
  },
  'scap-pull': {
    cues: ['Arme bleiben die ganze Zeit gestreckt', 'Die Bewegung kommt nur aus den Schulterblättern', 'Oben kurz halten'],
    easier: 'An einer tieferen Stange mit Füßen am Boden.',
    harder: 'Oben 2–3 Sekunden halten.',
  },
  'active-hang': {
    cues: ['Schultern weg von den Ohren', 'Rippen unten, leichte Körperspannung', 'Brustbein leicht nach vorn'],
    easier: 'Kürzere Intervalle, z. B. 5 × 10 Sekunden.',
    harder: 'Länger halten, dann direkt in Scapula Pull-ups wechseln.',
  },
  australian: {
    cues: ['Körper bleibt ein Brett von Kopf bis Fuß', 'Brust zur Stange, nicht das Kinn', 'Ellbogen etwa 45° vom Körper'],
    easier: 'Stange höher stellen oder Knie beugen.',
    harder: 'Stange tiefer, Füße erhöht oder oben 2 Sekunden halten.',
  },
  'negative-pullup': {
    cues: ['Oben mit dem Kinn über der Stange starten', 'Gleichmäßig langsam absenken, nicht in Etappen', 'Die letzten Zentimeter bis zur Streckung kontrollieren'],
    easier: 'Kürzere Absenkzeit (3 Sekunden) oder Füße auf einem Kasten leicht mithelfen lassen.',
    harder: 'Absenkzeit auf 8–10 Sekunden steigern.',
  },
  pullup: {
    cues: ['Erst die Schulterblätter, dann die Arme', 'Ellbogen Richtung Hosentaschen ziehen', 'Beine ruhig und leicht vorn (Hollow Body)', 'Unten jede Wiederholung voll strecken'],
    easier: 'Mit Widerstandsband oder mehr negative Klimmzüge.',
    harder: 'Oben kurz halten, langsamer ablassen oder Chest-to-Bar.',
  },
  'chest-to-bar': {
    cues: ['Oberkörper leicht nach hinten lehnen', 'Ellbogen kräftig nach unten und hinten', 'Die Brust zur Stange führen, nicht den Kopf'],
    easier: 'Mit leichtem Band oder zunächst nur bis zum Schlüsselbein.',
    harder: 'Oben 1–2 Sekunden halten oder explosiv ziehen.',
  },
  'explosive-pullup': {
    cues: ['Jede Wiederholung frisch: lieber wenige, dafür maximal schnell', 'Die Stange gedanklich zur Hüfte ziehen', 'Leicht vor der Stange starten, ohne zu schwingen'],
    easier: 'Mit leichtem Band, Fokus auf Tempo.',
    harder: 'Höher ziehen, bis der Bauchnabel die Stange erreicht.',
  },
  pushup: {
    cues: ['Körperspannung: Po und Bauch fest', 'Hände unter den Schultern', 'Die Brust zuerst zum Boden, Kopf neutral'],
    easier: 'Hände erhöht auf einer Bank oder einem Tisch.',
    harder: 'Füße erhöht oder 3 Sekunden langsam ablassen.',
  },
  dip: {
    cues: ['Schultern tief und stabil, nicht zu den Ohren', 'Ellbogen nach hinten, nicht nach außen', 'Nur so tief, wie es schmerzfrei geht'],
    easier: 'Mit Band oder mit den Füßen am Boden als Hilfe.',
    harder: 'Langsamer ablassen, unten kurz pausieren oder Zusatzgewicht.',
  },
  'straight-bar-dip': {
    cues: ['Oberkörper deutlich nach vorn, Beine leicht nach vorn', 'Die Stange bleibt nah an der Hüfte', 'Ellbogen nach hinten'],
    easier: 'Nur die halbe Tiefe.',
    harder: 'Tiefer bis die Brust an der Stange ist, langsam ablassen.',
  },
  'support-hold': {
    cues: ['Arme komplett durchgestreckt', 'Schultern aktiv nach unten drücken', 'Blick nach vorn, Körper ruhig'],
    easier: 'Kurze Intervalle, z. B. 5 × 10 Sekunden.',
    harder: 'Auf der Stange oder an den Ringen halten.',
  },
  'ring-row': {
    cues: ['Ringe am Ende neben die Brust ziehen', 'Hände drehen dabei leicht nach außen', 'Körper gestreckt halten'],
    easier: 'Aufrechter stehen, Ringe höher hängen.',
    harder: 'Flacher liegen, Füße erhöht oder im False Grip.',
  },
  'false-grip-hang': {
    cues: ['Der Ring liegt tief in der Handwurzel, nicht in den Fingern', 'Handgelenk kräftig gebeugt halten', 'Anfangs mit den Füßen am Boden üben'],
    easier: 'Füße am Boden, nur ein Teil des Gewichts an den Ringen.',
    harder: 'Frei hängen, später mit leicht gebeugten Armen halten.',
  },
  'false-grip-pullup': {
    cues: ['Vor jeder Wiederholung den False Grip prüfen', 'Ellbogen eng am Körper', 'Ringe zur unteren Brust ziehen'],
    easier: 'Ring-Rows im False Grip oder mit Band.',
    harder: 'Höher ziehen, die Ringe bis zum Bauch.',
  },
  'ring-support': {
    cues: ['Ringe eng an die Hüfte drücken', 'Arme ganz gestreckt', 'Wackeln mit Spannung ausgleichen, nicht mit Schwung'],
    easier: 'Füße auf einem Kasten zur Entlastung.',
    harder: 'Ringe leicht nach außen drehen (für Fortgeschrittene).',
  },
  'ring-dip': {
    cues: ['Ringe während der ganzen Bewegung nah am Körper', 'Unten kurz kontrollieren, nicht abfedern', 'Oben voll durchstrecken'],
    easier: 'Dips am Barren oder mit Band an den Ringen.',
    harder: 'Tiefer und langsamer.',
  },
  'transition-drill': {
    cues: ['Ellbogen eng am Körper', 'Die Brust aktiv nach vorn über die Stange bringen', 'Handgelenke früh über die Stange drehen'],
    easier: 'Stange tiefer, die Beine helfen mehr.',
    harder: 'Stange höher, die Beine helfen weniger.',
  },
  'negative-muscle-up': {
    cues: ['Im Übergang bewusst langsam werden', 'Die Brust bleibt so lange wie möglich über der Stange', 'Bei Ellbogenschmerz sofort aufhören'],
    easier: 'Nur vom Stütz bis in den Übergang ablassen.',
    harder: 'Längere Absenkzeit, 5 Sekunden und mehr.',
  },
  'band-muscle-up': {
    cues: ['Gleiche Technik wie ohne Band: nicht nur hochziehen lassen', 'Erst explosiv ziehen, dann schnell nach vorn kippen', 'Das Band schrittweise leichter wählen'],
    easier: 'Stärkeres Band.',
    harder: 'Leichteres Band, bis du ohne auskommst.',
  },
  'jumping-muscle-up': {
    cues: ['Sprung und Zug gleichzeitig', 'Die Hüfte bleibt nah an der Stange', 'So wenig Sprung wie nötig'],
    easier: 'Höherer Kasten, mehr Sprung.',
    harder: 'Tieferer Kasten, weniger Sprung.',
  },
  'muscle-up-bar': {
    cues: ['Die Stange zur Hüfte ziehen, nicht zur Brust', 'Am höchsten Punkt die Brust schnell nach vorn bringen', 'Beide Arme gleichzeitig über die Stange'],
    easier: 'Muscle-Ups mit Band oder mit Sprung.',
    harder: 'Langsamer und mit weniger Schwung (strikt).',
  },
  'muscle-up-rings': {
    cues: ['Den False Grip halten, bis du im Übergang bist', 'Ringe eng am Körper', 'Die Brust schnell über die Ringe bringen'],
    easier: 'Den Ring-Übergang mit Füßen am Boden üben.',
    harder: 'Strikt ohne Schwung.',
  },
}
