# Logic Circuit Web

## Vision

**Logic Circuit Web** bringt den bewährten, freien Windows-Schaltungssimulator [Logic Circuit](https://www.logiccircuit.org/) als moderne, plattformunabhängige Webanwendung in den Browser. Ziel ist es, ein reaktionsschnelles CAD- und Simulationswerkzeug für digitale Schaltungen bereitzustellen – von einfachen Logikgattern bis hin zu komplexen hierarchischen CPU-Designs mit Takterzeugung, Multi-Bit-Bussen und Speicherbausteinen.

### Kernaspekte
- **Interaktiver Schematics-Editor:**
  Zeichnen, Platzieren, Verbinden und Verschieben von Komponenten auf einem zoom- und panbaren Schaltungsgitter mit intuitiver Leitungsführung.
- **Hierarchische Schaltungen (Sub-Circuits):**
  Eigene Schaltungen können als wiederverwendbare Bausteine mit Pins in übergeordnete Schaltungen eingebettet werden.
- **Echtzeit-Logiksimulation:**
  Deterministische oder eventbasierte Simulation digitaler Signale (Low, High, Undefined/Tri-State) mit Visualisierung von Signalzuständen entlang der Leitungen.
- **Kompatibilität zur C#-Desktop-Version & natives Web-Format:**
  Das Original-Projekt von Eugene Lepekhin dient als Referenz (`reference/LogicCircuit`). Neben dem nativen JSON-Projektformat (`*.lcweb`) unterstützt die Anwendung den vollständigen Import und normalisierten Export des XML-Projektformats (`*.CircuitProject`).
- **Schaltungs-Bibliothek & Standard-ICs:**
  Persistente Benutzer-Bibliothek (`*.lclib`) via File System Access API, integrierte Standard-ICs, umschaltbare Seitenleiste (`Projekt` ↔ `Bibliothek`) und isolierter Bibliotheks-Bearbeitungsmodus.
- **Analyse, Oszilloskop & HDL-Export:**
  Wahrheitstabelle im WebWorker (`Strg+T`), Verwendungsnachweis, Schaltungsbericht, interaktives Oszilloskop (`Strg+O`) sowie Export nach Verilog/SystemVerilog, VHDL und Nand2Tetris HDL.
- **Model Context Protocol (MCP):**
  Bidirektionale Streamable-HTTP-Bridge (`/mcp`) für KI-Assistenten – lokal über den Vite-Dev-Server oder remote über einen zustandslosen Node-22-Sidecar (`BYO SideCar`).
- **WebRTC-Echtzeit-Kollaboration:**
  Peer-to-Peer-Sessions mit 5-Minuten-Einladungslinks (*Host*, *Kollaborateur*, *Gast*), host-autoritativer Synchronisation, Soft-Locks, benutzerbezogenem Undo/Redo, Live-Präsenz und seiteneffektfreier lokaler Snapshot-Simulation mit Delta-Nachzug.
- **Integrierte Online-Hilfe (`F1`):**
  Eigenständiger Multi-Page-Entry-Point (`help.html`) mit statischen DE/EN-Markdown-Inhalten unter `public/help/`, erweiterbarem GFM-/Mermaid-Renderer, Hash-Deep-Links, Volltextsuche und kontextsensitiver Dialog-Hilfe (`?` / `F1`).

---

## Projekt- und Dokumentationsstruktur

Logic Circuit Web folgt einer strikt User-Story- und Task-getriebenen Dokumentationsmethodik:

```text
docs/
├── coding-rules.md               # Verbindliche Entwicklungs- und Formatierungsrichtlinien
├── data-model.md                 # Tiefgehende Spezifikation des Referenz-Datenmodells (C#-Vorlage -> TS)
├── history.md                    # Chronik „Was bisher geschah“ (alle abgeschlossenen Releases)
├── intro.md                      # Dieses Dokument (Vision, Systemkonzept, Roadmap)
├── mcp.md                        # Spezifikation & Architektur der Model Context Protocol (MCP) Integration
├── scrum-board.md                # Kanban-Board
├── user_stories/                 # Fachliche Anforderungen und Akzeptanzkriterien (US-xxx)
│   └── README.md
├── tasks/                        # Technische Arbeitspakete zur Implementierung (T-xxx)
│   └── README.md
└── bugs/                         # Fehlerberichte und Incident-Tracking (B-XXX)
    └── README.md
```

### Namens- und Referenzkonventionen
- **User Stories:** `US-XXX-<titel>.md` (fachlicher Mehrwert, Akzeptanzkriterien).
- **Tasks:** `T-XXX-<titel>.md` (konkrete technische Aufgaben, betroffene Dateien, Testkriterien, verlinkte User Story).
- **Bugs:** `B-XXX-<titel>.md` (Fehlerbeschreibung, Reproduktionsschritte, Ursache, Fix-Kriterien).

---

## Scrum- & Kanban-Workflow

Die Steuerung des Entwicklungsfortschritts erfolgt über das zentrale Kanban-Board:
**[💻 Entwickler-Board](scrum-board.md)**

### Lebenszyklus eines Tasks
- **`To Do`:**
  Der Task ist definiert, aber die Arbeit daran wurde noch nicht aufgenommen.
- **`Progress`:**
  Der Task ist aktuell in aktiver Bearbeitung durch den Entwickler bzw. die KI.
- **`Review` (Wichtig – Pflicht-Zwischenschritt):**
  Sobald die technische Implementierung abgeschlossen ist und alle automatisierten Checks (`yarn errorcheck`, `yarn lint`, `yarn lint-docs`, `yarn test`, `yarn build`, `yarn build:pages`) erfolgreich durchlaufen wurden, wechselt der Task **immer zuerst in den Status `Review` (niemals direkt in `Done`)**.
  Die KI meldet die Fertigstellung und übergibt die Kontrolle zur Abnahme.
- **`Done` / `Rejected`:**
  **Ausschließlich der leitende Entwickler (Nutzer)** entscheidet nach Prüfung, ob ein Task als fertig (`Done`) abgenommen wird oder Nacharbeiten (`Rejected`) erforderlich sind.

### Abschluss von User Stories
Eine User Story wechselt erst dann in den Status **Abgeschlossen**, wenn alle ihr zugeordneten Tasks auf `Done` stehen und der Nutzer explizit bestätigt, dass die Akzeptanzkriterien vollständig erfüllt sind.

---

## Git-Branching & Release-Workflow

- **Dauerhafte Branches & Tags:**
  Das Repository führt genau zwei dauerhafte Branches (`develop` für Entwicklung, `stable` für den produktiven Live-Stand) sowie annotierte Release-Tags (`vX.Y.Z`) auf `stable`.
- **Feature-Branch je User Story:**
  Für jede User Story wird ein eigener Branch von `develop` abgezweigt (Schema `us-XXX`, z. B. `us-035`).
- **Freies Committen auf dem US-Branch:**
  Während der Bearbeitung darf auf dem jeweiligen US-Branch beliebig oft eingecheckt werden.
- **Abschluss-Commit mit Version-Bump:**
  Der letzte Commit auf dem US-Branch beinhaltet den Version-Bump (`package.json` inklusive zugehöriger Test-Anpassungen), die Aktualisierung von `docs/history.md`, das Entfernen abgeschlossener, nicht mehr benötigter Task-Dateien unter `docs/tasks/` (damit die Dateiliste kompakt bleibt) sowie eventuelle finale Fixes.
- **Squash nach `develop` & Endtest:**
  Nach Abnahme wird der US-Branch per Squash-Merge in `develop` zusammengeführt und dort nochmals vollständig verifiziert (`yarn errorcheck`, `yarn lint`, `yarn lint-docs`, `yarn test`, `yarn build`, `yarn build:pages`, manuelle Tests im Browser).
- **Fast-Forward nach `stable` & Rollout:**
  Anschließend erfolgt ein einzelner Fast-Forward-Merge (`--ff-only`) von `develop` nach `stable`, das Setzen und Pushen des Release-Tags (`vX.Y.Z`) sowie der Rollout (GitHub Pages automatisch über `stable`-Push und paralleler Server-Rollout). Der US-Branch wird dabei gelöscht.
