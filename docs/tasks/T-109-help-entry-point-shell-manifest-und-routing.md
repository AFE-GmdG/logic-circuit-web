# T-109: Multi-Page Vite-Entry-Point, Help-Shell, Manifest-Loader & Hash-Deep-Linking

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Done  
**Typ:** Setup  
**Zugehörige User Story:** [US-027](../user_stories/US-027-integrierte-dokumentation-und-interaktive-hilfe.md)  

## Ziel
Zweiten Vite-Entry-Point (`help.html` + `src/help/main.tsx`) inklusive `react-markdown`, `remark-gfm`, `rehype-slug` und `mermaid` (ohne Import Maps, exklusiv im `help`-Bundle, 0 KB Mehrgewicht im Haupt-Bundle) aufsetzen; schlanke Help-Shell mit eigener DE/EN-UI-Lokalisierung (getrennt von `src/locales/*.json`), statischem Manifest-/Markdown-Loader (`fetch("./help/...")`) und GH-Pages-kompatiblem Hash-Deep-Linking implementieren.

## Betroffene Dateien
- `package.json` (Abhängigkeiten `react-markdown`, `remark-gfm`, `rehype-slug`, `mermaid`)
- `vite.config.ts` (`build.rollupOptions.input` für `index.html` und `help.html`)
- `help.html` (Neue Datei: Statische HTML-Shell im Dark-Theme analog `index.html`)
- `src/help/main.tsx` (Neue Datei: React-Einstiegspunkt für `help.html`)
- `src/help/helpApp.tsx` (Neue Datei: Grundlayout mit Header, Sprachumschalter, Lade-/Fehlerzustand)
- `src/help/types.ts` (Neue Datei: Manifest-, Knoten-, Sprach- und Route-Typen)
- `src/help/helpLocales.ts` (Neue Datei: Schlanke UI-Übersetzungen DE/EN der Hilfe-Shell getrennt von `src/locales/*.json`)
- `src/help/helpRouter.ts` (Neue Datei: Hash-Router für Artikel-Pfad, Abschnitts-Anker und Sprach-Initialisierung aus `localStorage` `logicCircuit.app.settings` / URL)
- `src/help/helpLoader.ts` (Neue Datei: Statisches Laden von `./help/manifest.json` und `./help/<lang>/<pfad>.md` inkl. Fallback-Hinweis bei fehlender Übersetzung)
- `src/test/helpRouter.test.ts` (Neue Datei: Unit-Tests für Hash-Parsing, Deep-Links und Sprachauflösung)

## Aufgaben
- `react-markdown`, `remark-gfm`, `rehype-slug` und `mermaid` als Dependencies installieren (keine Import Maps, 100 % offline-fähig und DSGVO-neutral) und in `vite.config.ts` über `build.rollupOptions.input` den zweiten Entry-Point `help.html` konfigurieren.
- Sicherstellen, dass `index.html` keine Help-Module importiert und die Haupt-Bundle-Größe unverändert bleibt (`yarn build` & `yarn build:pages` prüfen).
- `help.html`, `src/help/main.tsx` und `src/help/helpApp.tsx` im konsistenten Dark-Theme der Hauptanwendung anlegen.
- Eigenständige DE/EN-UI-Lokalisierung (`src/help/helpLocales.ts`) und Live-Sprachumschaltung umsetzen (Initialisierung aus `logicCircuit.app.settings` oder URL-Parameter; Sprachwechsel behält aktuellen Deep-Link bei).
- Statischen Manifest- und Markdown-Loader (`fetch("./help/...")`) inklusive Fallback-Meldung bei fehlender Zielsprache und GH-Pages-kompatiblem Hash-Router (`helpRouter.ts`) implementieren und per Vitest absichern.

## Testkriterien
- Typecheck (`yarn errorcheck`), Linter (`yarn lint`) und Dokumentations-Linter (`yarn lint-docs`) laufen fehlerfrei durch.
- Automatisierte Unit-Tests (`yarn test`) sowie Production Builds (`yarn build` und `yarn build:pages`) laufen fehlerfrei durch; `dist/help.html` und separate `help`-Chunks werden erzeugt, ohne das Haupt-JS zu vergrößern.
