# US-035: Markdown-Plugins für Live-SVG-Symbole & interaktive Mini-Schaltungen (Sandbox)

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Abgeschlossen  
**Ziel-Release:** 1.3.1  
**Priorität:** Hoch  

## Beschreibung
Als Anwender möchte ich in den Hilfekapiteln echte Bauteilsymbole sehen und eingebettete Mini-Schaltungen direkt im Artikel ausprobieren, verdrahten, simulieren sowie bei Bedarf in den vollwertigen Editor maximieren können.

## Akzeptanzkriterien
- **`circuit-symbol`-Plugin:**
  - Rendert echte SVG-Bauteilsymbole (Gatter, Pins, Displays, Splitter, RAM/ROM etc.) direkt über die bestehenden SVG-Renderer der Hauptanwendung, sodass Symbole in der Hilfe nicht von der App auseinanderdriften.
- **`circuit-sandbox`-Plugin (Wiederverwendung von `CircuitCanvas` & `SimulationWorker`):**
  - Eingebettete, interaktive Mini-Schaltungen direkt im Markdown-Artikel auf Basis des bestehenden `CircuitCanvas` und `SimulationWorker` in einem schlanken Sandbox-Wrapper (per Code-Splitting / Lazy-Loading exklusiv im `help`-Bundle).
- **Interaktion, Steuerung & Reset ohne Speichern:**
  - Nutzer können in der Sandbox Grundbausteine aus einer konfigurierbaren Mini-Palette einfügen, verschieben, löschen, Leitungen ziehen/trennen sowie Taster/Sensoren betätigen.
  - Speichern ist bewusst deaktiviert; stattdessen gibt es einen *Zurücksetzen*-Button für den Ausgangszustand. Die *Play*-/*Step*-/*Stop*-Steuerung floatet kompakt unten links in der Sandbox.
- **Maximieren in die Hauptanwendung:**
  - Ein *Maximieren*-Button öffnet bei Bedarf einen neuen Browser-Tab mit der Hauptanwendung (`./index.html`) und lädt die aktuelle Sandbox-Schaltung automatisch in den vollwertigen Editor (rein clientseitig / statisch über Same-Origin-Übergabe, kompatibel mit GitHub Pages).
- **Konfigurierbarkeit über Markdown-Parameter & externe Schaltungsdateien:**
  - Mini-Schaltungen werden über statische Dateiverweise (z. B. `.lcweb`-Dateien unter `public/help/...` per `fetch`) geladen und **nicht** als eingebettetes Inline-JSON im Markdown abgelegt, sodass Dokumentation und Schaltungen getrennt voneinander editiert werden können.
  - Größe/Höhe, Start-Subschaltung, erlaubte Mini-Palette, Auto-Start der Simulation sowie dedizierte Visualisierungs-Flags (z. B. CleanUp-Visualisierung, Leitungszustände) lassen sich direkt im Markdown-Plugin-Block parametrisieren.
- **Erweiterbarkeit für zukünftige Quests:**
  - Die Sandbox-Props und State-Grenzen werden so gestaltet, dass spätere Erweiterungen wie fixierte Pins und automatische Lösungsprüfungen (`US-039`) ohne Umbau der Plugin-Basis ergänzt werden können.

## Zugeordnete Tasks
- ✅ T-113: Markdown-Plugin `circuit-symbol` für Live-SVG-Bauteilsymbole
- ✅ T-114: Markdown-Plugin `circuit-sandbox` – `.lcweb`-Loader & Lazy-Canvas-Wrapper
- ✅ T-115: Sandbox-Steuerung (StatusBar-Buttons), adaptive Mini-Palette, Reset & Maximieren-Handoff
- ✅ T-116: Beispiel-Einbindung in Starter-Hilfe, Verifikation & Abschluss Release 1.3.1
