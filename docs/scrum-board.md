# 💻 Logic Circuit Web Scrum- & Kanban-Board

**Workflow:** Kontinuierlicher Flow (Feature-by-Feature ohne Sprint-Zeitdruck)  
**Fokus:** Portierung und Weiterentwicklung von Logic Circuit als performante, browserbasierte Webanwendung mit TypeScript, React, Vite und Emotion.

---

## 🚀 Aktive User Story

*(Aktuell keine User Story in Bearbeitung — zuletzt abgeschlossen: **[Release 1.2.0](history.md)**.)*

```mermaid
kanban
  Todo[To Do]
  Progress[Progress]
  Review[Review]
  Rejected[Rejected]
  Done[Done]
```

---

## ✅ Abgeschlossene User Stories & Releases

Sämtliche für **Version 1.0.0**, **Version 1.1.0** und **Version 1.2.0** abgeschlossenen User Stories (`US-001` bis `US-026`, `US-028` bis `US-032` sowie `US-034`), Tasks (`T-001` bis `T-108`) und behobenen Bugs (`B-001` bis `B-008`) sind in der Release-Chronik (`docs/history.md`) erfasst:

👉 **[📜 Was bisher geschah – Release-Chronik (`docs/history.md`)](history.md)**

---

## 📖 Backlog

### Release 1.3 – Integrierte Online-Hilfe & interaktives Benutzerhandbuch

| Story | Titel | Ziel-Release | Priorität | Geplante Tasks | Kurzbeschreibung |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **[US-027](user_stories/US-027-integrierte-dokumentation-und-interaktive-hilfe.md)** | Online-Hilfe-Plattform, Markdown-Renderer, Deep-Links & `F1`-Integration | `1.3.0` | Hoch | *(offen)* | Separater Vite-Entry-Point (`help.html`), statische DE/EN-Markdown-Dateien unter `public/help/` ohne Bundle-Bloat, Live-Sprachumschaltung, mehrstufige Sidebar, Hash-Deep-Links (GH-Pages-kompatibel), Volltextsuche, Bibliotheks-MD-Renderer mit Plugin-Registry sowie `F1`/`?`-Integration. |
| **[US-035](user_stories/US-035-markdown-plugins-svg-symbole-und-mini-schaltungen.md)** | Markdown-Plugins für Live-SVG-Symbole & interaktive Mini-Schaltungen (Sandbox) | `1.3.1` | Hoch | *(offen)* | `circuit-symbol`- und `circuit-sandbox`-Plugins (per externer `.lcweb`-Dateireferenz ohne Inline-JSON) auf Basis von `CircuitCanvas` + `SimulationWorker` mit floatender Play/Step/Stop-Steuerung, Reset, Markdown-Parametern und Maximieren-Button in die Haupt-App. |
| **[US-036](user_stories/US-036-handbuch-editor-bauteile-und-interaktive-tutorials.md)** | Handbuch: Editor-Workflows, Bauteil-Enzyklopädie & interaktive Tutorials | `1.3+ (fortlaufend)` | Mittel | *(offen)* | Zweisprachige Markdown-Kapitel für Bedienung, Leitungsführung/Rubberbanding/Schwebemodus, Dateiformate, vollständige Bauteil-Referenz (`circuit-symbol`) sowie aufbauende Tutorials mit `circuit-sandbox`. |
| **[US-037](user_stories/US-037-handbuch-analyse-simulation-export-und-filter-playground.md)** | Handbuch: Analyse, Simulation, Export & Wahrheitstabellen-Playground | `1.3+ (fortlaufend)` | Mittel | *(offen)* | `truth-table-playground`-Plugin (`ExpressionParser` + `CircuitTestSocket`) sowie Kapitel zu Wahrheitstabellen/`validators`, Simulation, Oszilloskop, Berichten, HDL-Export und Schaltungs-Bibliothek. |
| **[US-038](user_stories/US-038-handbuch-kollaboration-mcp-und-ki-workflows.md)** | Handbuch: WebRTC-Kollaboration, Streamable-HTTP-MCP & KI-Workflows | `1.3+ (fortlaufend)` | Mittel | *(offen)* | Zweisprachige Kapitel auf Stand `1.2.2` zu WebRTC-Kollaboration, Streamable HTTP (`/mcp`), BYO-Sidecar-Self-Hosting, Client-Snippets, Tool-Referenz und Prompt-Beispielen. |

### Post 1.3

| Story | Titel | Priorität | Geplante Tasks | Kurzbeschreibung |
| :--- | :--- | :--- | :--- | :--- |
| **[US-039](user_stories/US-039-interaktive-schaltungs-quests-und-uebungsaufgaben.md)** | Interaktive Schaltungs-Quests & automatische Lösungsprüfung | Niedrig | *(offen)* | Aufgaben-Modus in `circuit-sandbox` (z. B. *„Vervollständige den Volladdierer“*) mit fixierten Schnittstellen-Pins und clientseitigen Unit-Tests zur automatischen Lösungsprüfung. |
| **[US-033](user_stories/US-033-host-autoritative-live-simulation-fuer-gaeste.md)** | Host-autoritative Live-Simulation für Gäste | Niedrig | *(offen)* | Gemeinsame Live-Simulation auf dem Host mit Backpressure-gesteuertem Snapshot-/Delta-Streaming an Gäste, freier Sub-Schaltungs-Inspektion und Weiterleitung autorisierter Button-/Sensor-Eingaben. |

---

## 🐛 Gemeldete Bugs & Fehlertracking

*(Aktuell keine offenen Bugs.)*

> 📚 Alle bis Version 1.2.0 behobenen Bugs (`B-001` bis `B-008`) sind in **[`docs/history.md`](history.md)** dokumentiert.

---

> 💡 **Hinweis zur Pflege:**
> - **Coding Rules (verbindlich):** Bei jeder Implementierung und Review sind die **[Coding Rules (`docs/coding-rules.md`)](coding-rules.md)** automatisch einzuhalten (inkl. abschließender Prüfung mit `yarn errorcheck`, `yarn lint`, `yarn lint-docs`, `yarn test` und `yarn build`).
> - **Tasks:** Werden nach dem Schema `[T-XXX: Titel]` gepflegt (Vorlagen in [`docs/tasks/`](tasks/)).
> - **Bugs:** Größere Bugs werden dokumentiert (Vorlagen in [`docs/bugs/`](bugs/)); direkte Review-Fixes werden ohne Task-Overhead direkt behoben.
> - **Status-Spalten & Task-Icons:**
>   - 📋 `To Do` (Offen / Geplant)
>   - 🟡 `Progress` (In aktiver Bearbeitung)
>   - 🔍 `Review` (Implementiert, wartet auf Abnahme)
>   - ❌ `Rejected` (Abgelehnt / Nacharbeit erforderlich)
>   - ✅ `Done` (Erfolgreich abgenommen & abgeschlossen)
