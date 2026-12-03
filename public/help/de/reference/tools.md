# Analyse-, Diagnose- & Export-Werkzeuge

Logic Circuit Web bietet integrierte Werkzeuge zur Überprüfung, Messung und Weitergabe deiner Schaltungen. Alle Detailanleitungen findest du in den jeweiligen Fachkapiteln:

## Wahrheitstabelle {#truth-table}

Öffne die Wahrheitstabelle über **`Strg + T`** oder *Schaltung → Wahrheitstabelle...*. Kombinatorische Schaltungen werden im WebWorker bis `4096` Zeilen ausgewertet und lassen sich über `validators`-Ausdrücke gezielt filtern.  
→ [Zum Kapitel: Wahrheitstabellen & `validators`-Filter](../analysis/truth-table.md)

## Oszilloskop {#oscilloscope}

Mit **`Strg + O`** (oder per Rechtsklick auf eine Messsonde) öffnest du im Simulationsmodus das schwebende Timing-Diagramm für alle benannten Messsonden (`CircuitProbe`), inklusive Bus-Anzeige (`Hex`/`Dez`/`Bin`), Einzelbit-Aufklappung, Zoom und Mess-Cursor.  
→ [Zum Kapitel: Oszilloskop & Sonden-Verlauf](../analysis/oscilloscope.md)

## Verwendungsnachweis {#usage-analysis}

Der Verwendungsnachweis zeigt hierarchisch alle übergeordneten Schaltungen, in denen die aktuelle Subschaltung eingebettet ist, und springt per Klick direkt zur Instanz.  
→ [Zum Kapitel: Verwendungsnachweis & Schaltungsbericht](../analysis/reports-and-usage.md#usage-analysis)

## Schaltungsbericht {#circuit-report}

Der Schaltungsbericht fasst Projektstatistik, Bauteilanzahl, Pins und Subschaltungs-Hierarchie zusammen und unterstützt den direkten Markdown-Export.  
→ [Zum Kapitel: Verwendungsnachweis & Schaltungsbericht](../analysis/reports-and-usage.md#circuit-report)

## HDL-Export {#hdl-export}

Über *Datei / Projekt → Nach HDL exportieren...* generierst du synthesiefähigen Code samt Testbenches für **Verilog / SystemVerilog**, **VHDL** und **Nand2Tetris HDL**.  
→ [Zum Kapitel: HDL-Export](../analysis/hdl-export.md)

## Weitere Werkzeuge {#more-tools}

- [Simulation & Diagnose](../analysis/simulation-and-diagnostics.md) (`F5`, `Shift+F5`, `F10`, Oszillations-Diagnose, laufende Subschaltungen)
- [Schaltungs-Bibliothek & Standard-ICs](../editor/library.md) (`*.lclib`, File System Access API, Bibliotheks-Bearbeitungsmodus)
- [WebRTC-Echtzeit-Kollaboration](../collaboration/webrtc-collaboration.md) (5-Minuten-Einladungslinks, Rollenmodell, Soft-Locks, Snapshot-Simulation)
- [Streamable-HTTP-MCP & BYO SideCar](../collaboration/mcp-and-sidecar.md) (lokaler Dev-Modus, Sidecar-ZIP, Client-Konfigurationen)
- [MCP-Tool-Referenz & KI-Workflows](../collaboration/mcp-tools-and-prompts.md) (vollständiger Werkzeugkatalog & Prompt-Beispiele)
