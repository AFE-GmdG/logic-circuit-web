# Analyse-, Diagnose- & Export-Werkzeuge

Logic Circuit Web bietet integrierte Werkzeuge zur Überprüfung, Messung und Weitergabe deiner Schaltungen.

## Wahrheitstabelle {#truth-table}

Öffne die Wahrheitstabelle über **`Strg + T`** oder *Schaltung → Wahrheitstabelle...*. Kombinatorische Schaltungen werden im WebWorker bis `4096` Zeilen ausgewertet und lassen sich über `validators`-Ausdrücke gezielt filtern.

## Oszilloskop {#oscilloscope}

Mit **`Strg + O`** öffnest du im Simulationsmodus das schwebende Timing-Diagramm für alle benannten Messsonden (`CircuitProbe`), inklusive Bus-Anzeige (`Hex`/`Dez`/`Bin`), Einzelbit-Aufklappung, Zoom und Mess-Cursor.

## Verwendungsnachweis {#usage-analysis}

Der Verwendungsnachweis zeigt hierarchisch alle übergeordneten Schaltungen, in denen die aktuelle Subschaltung eingebettet ist, und springt per Klick direkt zur Instanz.

## Schaltungsbericht {#circuit-report}

Der Schaltungsbericht fasst Projektstatistik, Bauteilanzahl, Pins und Subschaltungs-Hierarchie zusammen und unterstützt den direkten Markdown-Export.

## HDL-Export {#hdl-export}

Über *Datei → Nach HDL exportieren...* generierst du synthesiefähigen Code samt Testbenches für **Verilog / SystemVerilog**, **VHDL** und **Nand2Tetris HDL**.
