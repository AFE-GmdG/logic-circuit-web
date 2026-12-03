# US-037: Handbuch – Analyse, Simulation, Export & Wahrheitstabellen-Playground

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Abgeschlossen  
**Ziel-Release:** 1.3.3  
**Priorität:** Mittel  

## Beschreibung
Als Anwender möchte ich die Analyse-, Simulations-, Diagnose- und Export-Werkzeuge von Logic Circuit Web fundiert nachschlagen sowie `validators`-Filterausdrücke für Wahrheitstabellen direkt in der Hilfe interaktiv testen können.

## Akzeptanzkriterien
- **`truth-table-playground`-Plugin:**
  - Eingebetteter interaktiver Filter-Playground im Markdown auf Basis des echten `ExpressionParser` und `CircuitTestSocket`, in dem Nutzer Beispielschaltungen (z. B. *2-zu-4-Decoder*, *Volladdierer*, *4-Bit-Addierer*) mit vorbereiteten oder eigenen `validators`-Ausdrücken live testen können.
- **Wahrheitstabellen & `validators`-Referenz (DE/EN):**
  - Erklärung der Wahrheitstabellen-Generierung, Kombinatorik-Warnung, Umkehrlogik von *Filter invertieren* sowie vollständige Syntax- und Präzedenz-Referenz (Pin-Variablen inkl. Anführungszeichen, Zahlenliterale `0b`/`0x`/`0`/Dezimal, Operator-Präzedenz, benutzerdefinierte Hilfsfunktionen).
- **Simulation, Diagnose & Berichte (DE/EN):**
  - Kapitel zu Echtzeit-Simulation, Pause/Resume, Einzelschritt (`F10`), Max-Speed-Modus, Oszillations-Diagnose inkl. Bauteil-Sprung, `RunningCircuitTree`, Oszilloskop (`Strg+O`) & Sonden-Verlauf (`ProbeHistoryDialog`), Verwendungsnachweis (`UsageDialog`) und Schaltungsbericht (`ReportDialog` + Markdown-Export).
- **HDL-Export & Schaltungs-Bibliothek (DE/EN):**
  - Dokumentation des HDL-Exports (Verilog/SystemVerilog, VHDL, Nand2Tetris HDL inkl. Testbenches und Export-Umfängen) sowie der Schaltungs-Bibliothek (`*.lclib`, Standard-ICs, Seitenleisten-Umschaltung und Bibliotheks-Bearbeitungsmodus).

## Zugeordnete Tasks
- ✅ T-121: `truth-table-playground`-Plugin & Parser-/Socket-Integration
- ✅ T-122: Handbuchkapitel – Wahrheitstabellen & `validators`-Referenz (DE/EN)
- ✅ T-123: Handbuchkapitel – Simulation, Diagnose, Oszilloskop & Berichte (DE/EN)
- ✅ T-124: Handbuchkapitel – HDL-Export, Schaltungs-Bibliothek & Integritätstests (DE/EN)
