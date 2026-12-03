# HDL-Export (Verilog, VHDL & Nand2Tetris) {#hdl-export}

Über *Datei / Projekt → Nach HDL exportieren...* generierst du aus deinen grafischen Schaltungen synthesiefähigen Hardwarebeschreibungscode inklusive passender Testbenches und Testskripte.

## Zielformate {#formats}

| Zielformat | Dateiendungen | Besonderheiten |
| :--- | :--- | :--- |
| **Verilog / SystemVerilog** | `.sv`, `_TestBench.sv` | Generiert SystemVerilog-Module inklusive RAM-/ROM-Submodulen und Testbenches. |
| **VHDL** | `.vhd`, `_tb.vhd` | Generiert IEEE-`std_logic_1164`-/`numeric_std`-Entities, `rtl`-Architekturen (VHDL-93-kompatible Konkatenationssignale) und Testbenches. |
| **Nand2Tetris HDL** | `.hdl`, `.tst`, `.cmp` | Zerlegt Multi-Input-, `NOR`- und `XNOR`-Gatter automatisch in 2-Input-Gatter (`FixBigGates`), bildet Speicher auf `RAM8`–`RAM16K` bzw. `ROM32K` ab und erzeugt `.tst`- sowie `.cmp`-Vergleichsdateien. |

---

## Export-Umfang {#scope}

- **Aktive Schaltung:** Exportiert ausschließlich die aktuell geöffnete Schaltung.
- **Aktive Schaltung inkl. Subschaltungen:** Exportiert die aktive Schaltung zusammen mit allen rekursiv eingebetteten Subschaltungen.
- **Markierte Schaltungen (`exportToHDL`):** Exportiert alle Schaltungen im Projekt, bei denen in den Schaltungs-Eigenschaften die Option **In HDL exportieren** aktiviert ist.

---

## Export-Optionen, Validierung & Speichern {#options-and-saving}

- **Testbench / Testskript generieren:** Erzeugt Testvektoren (bei kombinatorischen Schaltungen bis `16` Eingangsbits automatisch aus der Wahrheitstabelle) als `_TestBench.sv`, `_tb.vhd` oder `.tst`/`.cmp`.
- **Bauteilkoordinaten kommentieren:** Fügt die Canvas-Koordinaten der Bauteile als Kommentare zur leichteren Rückverfolgung in den Code ein.
- **Bezeichner automatisch korrigieren:** Wandelt ungültige oder reservierte Schaltungs- und Pin-Namen automatisch in gültige HDL-Bezeichner um.
- **Netzlisten-Validierung & Live-Vorschau:** Vor der Ausgabe prüft der Export die topologisch sortierte Netzliste (inklusive `Splitter`-Bitbereichs-Propagation, Schleifen- und Jam-Kollisionserkennung) und zeigt eventuelle Hinweise im Diagnose-Log an. Die generierten Dateien lassen sich über die **`HDL`**-, **`Test`**- und **`CMP`**-Tabs direkt inspizieren, in die Zwischenablage kopieren, einzeln herunterladen oder per File System Access API komplett in einen lokalen Ordner schreiben.
