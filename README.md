# Walkwise

Walkwise ist ein Web-MVP fuer schoene Walking-Routen durch Staedte. Nutzer waehlen eine Stadt, bekommen beliebte Sehenswuerdigkeiten aus offenen Daten vorgeschlagen und planen daraus eine Tagesroute zu Fuss.

## Lokal starten

```bash
npm install
npm run dev:backend
npm run dev:frontend
```

Frontend: http://127.0.0.1:5173  
Backend: http://127.0.0.1:8010

## Immersive Guide lokal testen

Der immersive Guide kann ohne echte GPS-Bewegung im Mock-Modus getestet werden:

```bash
npm.cmd run dev:backend
npm.cmd run dev:frontend
```

Dann im Browser oeffnen:

```text
http://localhost:5173/?mockGuide=1
```

Im Mock-Modus erscheint in der Route-Ansicht ein Testbereich. Dort kannst du `Start mock navigation` klicken, die Geschwindigkeit auf `1x`, `2x` oder `5x` setzen, einzelne Positionen mit `Step` durchlaufen oder mit `Jump to next POI` direkt zum naechsten Demo-Ort springen. Der simulierte Standort bewegt sich entlang einer Berlin-Route, der normale Standortdialog des Browsers wird nicht benoetigt, und die Guide-Karten erscheinen, sobald die simulierte Position nahe genug an passenden POIs ist.

## Tests und Build

```bash
npm test
npm run build
```

## Deployment

Das Projekt ist fuer Vercel vorbereitet. `vercel.json` baut das React-Frontend aus `frontend/dist` und stellt das Express-Backend als Vercel Function unter `/api` bereit.

Optional kann in Vercel die Environment Variable `OPEN_DATA_USER_AGENT` gesetzt werden, z. B. mit Kontakt- oder Projekt-URL fuer OpenStreetMap/Nominatim/Wikidata-Requests.
