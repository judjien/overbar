export interface TemplateItem {
  exerciseId: string
  sets: number
  /** Vorgabe als Text, z. B. "3–5 Wdh." oder "max" */
  target: string
}

export interface Template {
  id: string
  name: string
  description: string
  items: TemplateItem[]
}

export const TEMPLATES: Template[] = [
  {
    id: 'pull', name: 'Zug-Tag',
    description: 'Klimmzugkraft aufbauen. Die wichtigste Einheit auf dem Weg zum Muscle-Up.',
    items: [
      { exerciseId: 'scap-pull', sets: 2, target: '8–10 Wdh.' },
      { exerciseId: 'pullup', sets: 4, target: 'bis 1–2 vor Versagen' },
      { exerciseId: 'negative-pullup', sets: 3, target: '3 Wdh. à 5 Sek.' },
      { exerciseId: 'australian', sets: 3, target: '8–12 Wdh.' },
      { exerciseId: 'dead-hang', sets: 2, target: 'max. halten' },
    ],
  },
  {
    id: 'push', name: 'Druck-Tag',
    description: 'Dips und Stütz für die Drückphase nach dem Übergang.',
    items: [
      { exerciseId: 'support-hold', sets: 2, target: '20–30 Sek.' },
      { exerciseId: 'dip', sets: 4, target: 'bis 1–2 vor Versagen' },
      { exerciseId: 'straight-bar-dip', sets: 3, target: '3–8 Wdh.' },
      { exerciseId: 'pushup', sets: 3, target: '10–20 Wdh.' },
    ],
  },
  {
    id: 'explosive', name: 'Explosiv & Übergang',
    description: 'Hoch und schnell ziehen, Übergang üben. Sinnvoll ab ca. 8–10 Klimmzügen.',
    items: [
      { exerciseId: 'explosive-pullup', sets: 4, target: '3 Wdh., max. Höhe' },
      { exerciseId: 'chest-to-bar', sets: 3, target: '2–5 Wdh.' },
      { exerciseId: 'transition-drill', sets: 3, target: '5 Wdh.' },
      { exerciseId: 'negative-muscle-up', sets: 3, target: '2 Wdh. à 5 Sek.' },
    ],
  },
  {
    id: 'rings', name: 'Ring-Tag',
    description: 'False Grip und Stabilität an den Ringen.',
    items: [
      { exerciseId: 'false-grip-hang', sets: 3, target: '10–20 Sek.' },
      { exerciseId: 'ring-row', sets: 3, target: '8–12 Wdh.' },
      { exerciseId: 'false-grip-pullup', sets: 3, target: '2–5 Wdh.' },
      { exerciseId: 'ring-support', sets: 3, target: '15–30 Sek.' },
      { exerciseId: 'ring-dip', sets: 3, target: '3–8 Wdh.' },
    ],
  },
  {
    id: 'test', name: 'Einstiegstest',
    description: 'Je ein Maximalsatz, ausgeruht. Alle 4 Wochen wiederholen, um den Fortschritt zu sehen.',
    items: [
      { exerciseId: 'dead-hang', sets: 1, target: 'max. halten' },
      { exerciseId: 'pullup', sets: 1, target: 'max. Wdh., strikt' },
      { exerciseId: 'chest-to-bar', sets: 1, target: 'max. Wdh.' },
      { exerciseId: 'dip', sets: 1, target: 'max. Wdh.' },
    ],
  },
]

export const templateById = (id?: string) => TEMPLATES.find((t) => t.id === id)
