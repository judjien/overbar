export type ExerciseType = 'reps' | 'time' | 'negative'
export type Category = 'haengen' | 'ziehen' | 'druecken' | 'ringe' | 'uebergang' | 'ziel'
export type Equipment = 'stange' | 'ringe' | 'barren' | 'boden'

export interface Exercise {
  id: string
  name: string
  category: Category
  /** reps = Wiederholungen, time = Sekunden halten, negative = Wiederholungen × Sekunden Absenkzeit */
  type: ExerciseType
  equipment: Equipment
  /** Hilfe (Band/Sprung) beim Satz auswählbar */
  assistable?: boolean
  short: string
  steps: string[]
  mistakes: string[]
  custom?: boolean
}

/** Bewegungsmuster fürs Wochenvolumen: Zug oder Druck (Halteübungen zählen nicht) */
export function patternOf(ex: Exercise): 'zug' | 'druck' | undefined {
  if (ex.type === 'time') return undefined
  if (['ring-dip'].includes(ex.id)) return 'druck'
  if (['ziehen', 'uebergang', 'ziel', 'haengen'].includes(ex.category)) return 'zug'
  if (ex.category === 'ringe') return 'zug'
  if (ex.category === 'druecken') return 'druck'
  return undefined
}

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'haengen', label: 'Hängen & Schulter' },
  { id: 'ziehen', label: 'Ziehen' },
  { id: 'druecken', label: 'Drücken' },
  { id: 'ringe', label: 'Ringe' },
  { id: 'uebergang', label: 'Übergang' },
  { id: 'ziel', label: 'Ziel' },
]

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  stange: 'Stange',
  ringe: 'Ringe',
  barren: 'Barren',
  boden: 'Boden',
}

export const TYPE_LABEL: Record<ExerciseType, string> = {
  reps: 'Wiederholungen',
  time: 'Zeit halten',
  negative: 'Negativ (Wdh. × Sek.)',
}

export const EXERCISES: Exercise[] = [
  // Hängen & Schulter
  {
    id: 'dead-hang', name: 'Dead Hang', category: 'haengen', type: 'time', equipment: 'stange',
    short: 'Passives Hängen. Baut Griffkraft auf und gewöhnt Schultern und Hände an die Stange.',
    steps: ['Schulterbreit im Obergriff an die Stange greifen', 'Arme ganz gestreckt, Füße vom Boden lösen', 'Ruhig atmen, Körper still halten', 'Kontrolliert absteigen, bevor der Griff aufgibt'],
    mistakes: ['Schwingen oder Beine anziehen', 'Daumen nicht um die Stange gelegt'],
  },
  {
    id: 'scap-pull', name: 'Scapula Pull-ups', category: 'haengen', type: 'reps', equipment: 'stange',
    short: 'Schulterblätter im Hang nach unten ziehen. Die Grundlage für jeden sauberen Klimmzug.',
    steps: ['Aus dem Dead Hang starten, Arme bleiben gestreckt', 'Schulterblätter nach unten und leicht zusammenziehen', 'Körper hebt sich wenige Zentimeter', 'Kontrolliert zurück in den passiven Hang'],
    mistakes: ['Ellbogen beugen statt nur die Schultern zu bewegen', 'Ruckartig statt kontrolliert'],
  },
  {
    id: 'active-hang', name: 'Active Hang', category: 'haengen', type: 'time', equipment: 'stange',
    short: 'Hängen mit aktiv nach unten gezogenen Schulterblättern. Stabilisiert die Schulter.',
    steps: ['Hängen mit gestreckten Armen', 'Schulterblätter nach unten ziehen und halten', 'Brust leicht nach vorn, Körper gespannt', 'Position über die ganze Zeit halten'],
    mistakes: ['Schultern rutschen Richtung Ohren', 'Hohlkreuz'],
  },
  // Ziehen
  {
    id: 'australian', name: 'Australian Pull-ups', category: 'ziehen', type: 'reps', equipment: 'stange',
    short: 'Rudern an tiefer Stange. Leichtere Zugübung, um Volumen zu sammeln.',
    steps: ['Unter eine hüfthohe Stange legen, Hände schulterbreit', 'Körper gestreckt wie ein Brett, Fersen am Boden', 'Brust zur Stange ziehen, Schulterblätter zusammen', 'Langsam ablassen bis die Arme gestreckt sind'],
    mistakes: ['Hüfte hängt durch', 'Nur halbe Bewegung'],
  },
  {
    id: 'negative-pullup', name: 'Negative Klimmzüge', category: 'ziehen', type: 'negative', equipment: 'stange',
    short: 'Nur die Absenkphase. Der schnellste Weg zu mehr Klimmzügen, wenn du noch wenige schaffst.',
    steps: ['Mit Sprung oder Kasten in die obere Position (Kinn über der Stange)', 'So langsam wie möglich absenken, Ziel 5 Sekunden', 'Ganz unten in den gestreckten Hang', 'Absteigen, neu ansetzen'],
    mistakes: ['Unten einfach fallen lassen', 'Zu viele Wiederholungen, wenn die Absenkzeit schon einbricht'],
  },
  {
    id: 'pullup', name: 'Klimmzüge', category: 'ziehen', type: 'reps', equipment: 'stange', assistable: true,
    short: 'Strikter Klimmzug im Obergriff. Die wichtigste Kraftbasis für den Muscle-Up.',
    steps: ['Aus dem Dead Hang, Griff etwas breiter als schulterbreit', 'Schulterblätter nach unten ziehen, dann Ellbogen Richtung Hüfte', 'Ziehen, bis das Kinn über der Stange ist', 'Kontrolliert bis zur vollen Streckung ablassen'],
    mistakes: ['Schwung aus Beinen oder Hüfte (Kipping)', 'Nicht ganz unten starten', 'Kinn reckt sich nach oben statt der Körper'],
  },
  {
    id: 'chest-to-bar', name: 'Chest-to-Bar-Klimmzüge', category: 'ziehen', type: 'reps', equipment: 'stange', assistable: true,
    short: 'Klimmzug bis die Brust die Stange berührt. Trainiert den hohen Zug, den der Muscle-Up braucht.',
    steps: ['Wie ein Klimmzug starten', 'Ellbogen kräftig nach unten und hinten ziehen', 'Brust zur Stange, Oberkörper leicht nach hinten lehnen', 'Kontrolliert ablassen'],
    mistakes: ['Nur das Kinn kommt über die Stange', 'Hohlkreuz statt Körperspannung'],
  },
  {
    id: 'explosive-pullup', name: 'Explosive Klimmzüge', category: 'ziehen', type: 'reps', equipment: 'stange', assistable: true,
    short: 'So schnell und hoch wie möglich ziehen. Ziel: Bauchnabel Richtung Stange.',
    steps: ['Aus dem gestreckten Hang, Körper leicht vor der Stange', 'Mit maximaler Geschwindigkeit nach oben ziehen', 'Stange in Richtung Hüfte drücken', 'Kontrolliert ablassen, kurze Pause, nächste Wiederholung'],
    mistakes: ['Langsam ziehen: hier zählt Tempo', 'Zu viele Wiederholungen mit nachlassender Höhe'],
  },
  // Drücken
  {
    id: 'pushup', name: 'Liegestütze', category: 'druecken', type: 'reps', equipment: 'boden',
    short: 'Grundübung für Brust, Schultern und Trizeps.',
    steps: ['Hände unter den Schultern, Körper gestreckt', 'Ellbogen etwa 45° zum Körper beugen', 'Brust fast bis zum Boden', 'Vollständig hochdrücken'],
    mistakes: ['Hüfte hängt durch oder ragt nach oben', 'Ellbogen weit nach außen'],
  },
  {
    id: 'dip', name: 'Dips am Barren', category: 'druecken', type: 'reps', equipment: 'barren', assistable: true,
    short: 'Die Drückphase des Muscle-Ups. Wichtig für den Weg aus dem Übergang nach oben.',
    steps: ['Im Stütz auf dem Barren, Arme gestreckt, Schultern tief', 'Oberkörper leicht nach vorn, Ellbogen nach hinten beugen', 'Absenken, bis die Oberarme etwa waagerecht sind', 'Kraftvoll hochdrücken bis zur Streckung'],
    mistakes: ['Schultern sacken zu den Ohren', 'Zu tief bei Schulterschmerzen'],
  },
  {
    id: 'straight-bar-dip', name: 'Straight-Bar-Dips', category: 'druecken', type: 'reps', equipment: 'stange', assistable: true,
    short: 'Dips auf einer einzelnen Stange. Genau die Position am Ende eines Muscle-Ups.',
    steps: ['Im Stütz über der Stange, Stange vor der Hüfte', 'Oberkörper nach vorn lehnen, Beine leicht nach vorn', 'Absenken, bis die Brust nahe an der Stange ist', 'Hochdrücken bis die Arme gestreckt sind'],
    mistakes: ['Oberkörper zu aufrecht: dann kippst du nach hinten', 'Zu wenig Tiefe'],
  },
  {
    id: 'support-hold', name: 'Stütz halten', category: 'druecken', type: 'time', equipment: 'barren',
    short: 'Statischer Stütz mit gestreckten Armen. Stabilität für das Ende des Muscle-Ups.',
    steps: ['In den Stütz springen, Arme ganz gestreckt', 'Schultern aktiv nach unten drücken', 'Körper gespannt, Beine geschlossen', 'Position halten'],
    mistakes: ['Ellbogen leicht gebeugt', 'Schultern sinken ein'],
  },
  // Ringe
  {
    id: 'ring-row', name: 'Ring-Rows', category: 'ringe', type: 'reps', equipment: 'ringe',
    short: 'Rudern an den Ringen. Gewöhnt dich an die instabilen Ringe.',
    steps: ['Ringe auf Hüfthöhe, Körper schräg nach hinten', 'Körper gestreckt, Fersen am Boden', 'Brust zwischen die Ringe ziehen', 'Kontrolliert ablassen'],
    mistakes: ['Hüfte hängt durch', 'Ringe wackeln: langsamer werden'],
  },
  {
    id: 'false-grip-hang', name: 'False-Grip-Hang', category: 'ringe', type: 'time', equipment: 'ringe',
    short: 'Hängen im False Grip. Ohne diesen Griff klappt der Ring-Muscle-Up kaum.',
    steps: ['Handgelenk über den Ring legen, Ring liegt in der Handwurzel', 'Handgelenk stark gebeugt halten', 'Zunächst mit Füßen am Boden, später frei hängen', 'Griff über die ganze Zeit halten'],
    mistakes: ['Griff rutscht in den normalen Griff zurück', 'Zu schnell zu viel: Handgelenke brauchen Gewöhnung'],
  },
  {
    id: 'false-grip-pullup', name: 'False-Grip-Klimmzüge', category: 'ringe', type: 'reps', equipment: 'ringe', assistable: true,
    short: 'Klimmzüge an den Ringen im False Grip. Die direkte Vorstufe zum Ring-Muscle-Up.',
    steps: ['Im False Grip hängen', 'Ringe zur unteren Brust ziehen, Ellbogen eng', 'Ringe dabei leicht nach außen drehen', 'Kontrolliert ablassen, Griff halten'],
    mistakes: ['False Grip geht beim Ziehen verloren', 'Ellbogen gehen weit nach außen'],
  },
  {
    id: 'ring-support', name: 'Ring-Stütz', category: 'ringe', type: 'time', equipment: 'ringe',
    short: 'Stütz an den Ringen. Baut die Stabilität für die Drückphase auf.',
    steps: ['In den Stütz springen, Arme gestreckt', 'Ringe eng am Körper', 'Schultern nach unten, Körper gespannt', 'Wackeln mit kleinen Korrekturen ausgleichen'],
    mistakes: ['Ringe weit vom Körper weg', 'Ellbogen gebeugt'],
  },
  {
    id: 'ring-dip', name: 'Ring-Dips', category: 'ringe', type: 'reps', equipment: 'ringe', assistable: true,
    short: 'Dips an den Ringen. Schwerer als am Barren wegen der Instabilität.',
    steps: ['Aus dem Ring-Stütz starten', 'Absenken, Ringe nah am Körper', 'Bis die Oberarme etwa waagerecht sind', 'Hochdrücken bis zur vollen Streckung'],
    mistakes: ['Ringe driften nach außen', 'Zu tief bei Schulterschmerzen'],
  },
  // Übergang
  {
    id: 'transition-drill', name: 'Übergangsdrill (tiefe Stange)', category: 'uebergang', type: 'reps', equipment: 'stange',
    short: 'Den Übergang an einer tiefen Stange üben, Füße bleiben am Boden.',
    steps: ['Stange auf Brust- bis Hüfthöhe, Füße vorn am Boden', 'Hochziehen, Stange Richtung Brust', 'Handgelenke über die Stange drehen, Brust nach vorn bringen', 'In den Stütz drücken, Beine helfen nur so viel wie nötig'],
    mistakes: ['Ellbogen gehen nach außen statt eng am Körper', 'Brust bleibt hinter der Stange'],
  },
  {
    id: 'negative-muscle-up', name: 'Negative Muscle-Ups', category: 'uebergang', type: 'negative', equipment: 'stange',
    short: 'Vom Stütz über den Übergang langsam in den Hang ablassen.',
    steps: ['Mit Sprung in den Stütz über der Stange', 'Langsam absenken, Brust bleibt über der Stange', 'Durch den Übergang zurück in die Klimmzug-Position', 'Bis in den gestreckten Hang kontrollieren'],
    mistakes: ['Im Übergang einfach durchfallen', 'Zu müde weitermachen: Ellbogen schützen'],
  },
  {
    id: 'band-muscle-up', name: 'Muscle-Up mit Band', category: 'uebergang', type: 'reps', equipment: 'stange',
    short: 'Voller Muscle-Up mit Widerstandsband als Hilfe.',
    steps: ['Band an der Stange befestigen, Knie oder Fuß ins Band', 'Leicht vor der Stange starten, explosiv ziehen', 'Hoch ziehen und schnell über die Stange kommen', 'In den Stütz drücken, kontrolliert zurück'],
    mistakes: ['Band zu stark: Bewegung wird unrealistisch', 'Chicken Wing: ein Arm kommt vor dem anderen hoch'],
  },
  {
    id: 'jumping-muscle-up', name: 'Jumping Muscle-Up', category: 'uebergang', type: 'reps', equipment: 'stange',
    short: 'Muscle-Up mit Absprung vom Boden oder Kasten.',
    steps: ['Stange etwa auf Stirnhöhe im Stand', 'Absprung und gleichzeitig kräftig ziehen', 'Über die Stange kommen, Brust nach vorn', 'In den Stütz drücken'],
    mistakes: ['Nur aus den Beinen statt mitzuziehen', 'Absprung zu weit unter der Stange'],
  },
  // Ziel
  {
    id: 'muscle-up-bar', name: 'Muscle-Up (Stange)', category: 'ziel', type: 'reps', equipment: 'stange',
    short: 'Das Ziel: aus dem Hang über die Stange in den Stütz.',
    steps: ['Aus dem Hang, leicht vor der Stange starten', 'Explosiv ziehen, Stange Richtung Hüfte', 'Oberkörper schnell nach vorn über die Stange bringen', 'In den Stütz drücken bis die Arme gestreckt sind'],
    mistakes: ['Senkrecht nach oben ziehen statt um die Stange herum', 'Ellbogen gehen nach außen', 'Ein Arm kommt zuerst (Chicken Wing)'],
  },
  {
    id: 'muscle-up-rings', name: 'Muscle-Up (Ringe)', category: 'ziel', type: 'reps', equipment: 'ringe',
    short: 'Das Ziel an den Ringen: mit False Grip in den Stütz.',
    steps: ['Im False Grip hängen', 'Ringe zur unteren Brust ziehen, Ellbogen eng', 'Schnell nach vorn über die Ringe kippen', 'In den Ring-Stütz drücken'],
    mistakes: ['False Grip geht verloren', 'Ringe weit vom Körper'],
  },
]

export const ASSISTANCE: { id: string; label: string }[] = [
  { id: 'none', label: 'Ohne' },
  { id: 'band-light', label: 'Band leicht' },
  { id: 'band-medium', label: 'Band mittel' },
  { id: 'band-heavy', label: 'Band stark' },
  { id: 'jump', label: 'Sprung' },
]

export const assistanceLabel = (id?: string) =>
  ASSISTANCE.find((a) => a.id === id && id !== 'none')?.label
