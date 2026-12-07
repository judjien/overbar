# OVERBAR

Persönliche Web-App (PWA) fürs iPhone auf dem Weg zum ersten Muscle-Up: Workouts loggen, Pausen-Timer, Übungsbibliothek mit Technik, Verlauf.

Die Trainingsdaten bleiben ausschließlich lokal auf dem Gerät (IndexedDB). Dieses Repo enthält nur den App-Code.

```bash
npm install
npm run dev      # Entwicklung
npm run build    # Produktions-Build nach dist/
npm run deploy   # Build + Veröffentlichen auf GitHub Pages
```

`npm run deploy` baut die App und veröffentlicht sie auf GitHub Pages (Branch `gh-pages`).
