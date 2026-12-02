# US-036: Handbuch – Editor-Workflows, Bauteil-Enzyklopädie & interaktive Tutorials

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Backlog  
**Ziel-Release:** 1.3+ (fortlaufend)  
**Priorität:** Mittel  

## Beschreibung
Als Anwender möchte ich eine verständliche, zweisprachige Dokumentation aller Editor-Workflows, Dateiformate und Bauteile sowie aufbauende Schritt-für-Schritt-Tutorials mit interaktiven Mini-Schaltungen nutzen können, um Logic Circuit Web von den Grundlagen bis zu komplexen Designs sicher zu beherrschen.

## Akzeptanzkriterien
- **Editor-Workflows & Dateiformate (DE/EN):**
  - Statische Markdown-Kapitel zu Benutzeroberfläche (Header, Palette, Canvas, StatusBar, Projekt-Suche `Strg+F`, CleanUp-Visualisierung), allen Editor-Interaktionen (Platzieren, Konfigurieren, Leitungen ziehen/auftrennen/bündeln, Auto-Routing, Rubberbanding, Schwebemodus mit `Shift`, Rotation `R`/`L`, Undo/Redo pro Schaltung) sowie `.lcweb` vs. `.CircuitProject`, Dual-Format-Zwischenablage und Projektverzeichnissen (File System Access API).
- **Illustrierte Bauteil-Enzyklopädie (DE/EN):**
  - Vollständige Referenz aller Bauteilgruppen (Ein-/Ausgabe, Logikgatter & Tri-State-Busgruppen, Bus-Splitter, Anzeigen inkl. 7-Segment, LED-Matrix und GraphicsArray-VRAM, Audio/Synthesizer, RAM/ROM inkl. Live-Speicherinspektor, bidirektionale Subschaltungs-Pins) mit live gerenderten SVG-Symbolen (`circuit-symbol`).
- **Interaktive Schritt-für-Schritt-Tutorials (DE/EN):**
  - Aufbauende Lernpfade (*LED-Schalter*, *Halbaddierer*, *1-Bit-Volladdierer*, *2-zu-4-Decoder*, modulare Subschaltungen mit `Display-Shape`, `Display-Margins` und Pin-Reihenfolge, sowie sequenzielle Schaltungen wie *RS-Latch*, *D-Flip-Flop* und *2-Bit-Zähler*) mit eingebetteten `circuit-sandbox`-Instanzen zum direkten Ausprobieren und Maximieren in die Haupt-App.

## Zugeordnete Tasks
- *(Werden bei Aufnahme in die aktive Bearbeitung geschnitten)*
