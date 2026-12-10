# US-039: Interaktive Schaltungs-Quests & automatische Lösungsprüfung

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Abgeschlossen  
**Ziel-Release:** 1.4.0  
**Priorität:** Niedrig  

## Beschreibung
Als Lehrender oder Lernender möchte ich in der Hilfe lösbare Schaltungs-Quests auf jeweils einer eigenen Hilfeseite (z. B. *„Vervollständige den Volladdierer“* bis hin zur *4-Bit-ALU*) mit fest vorgegebenen, direkt bedienbaren Schnittstellen-Bauteilen bearbeiten und per clientseitigem Unit-Test automatisch auf Korrektheit prüfen lassen können.

## Akzeptanzkriterien
- **Eigene Quest-Seiten, höhere Sandbox & Fokus-Modus:**
  - Neue zweisprachige Kategorie *Schaltungs-Quests / Circuit Quests* mit Übersichtsseite (`X / 12 gelöst`) sowie je einer eigenen Seite pro Quest (Aufgabenstellung → Quest-Sandbox & TestRunner → aufklappbare Stufen-Hinweise ohne Musterlösung).
  - Größere Standard-Canvas-Höhe für Quests sowie Fokus-/Vollbild-Modus-Button in der `SandboxStatusBar` (Overlay in der Hilfe-Seite mit `Esc`-Abbruch, ohne Wechsel in den Haupteditor).
- **Fixierte Schnittstellen-Bauteile per `@quest:`-Marker im `note`-Feld:**
  - Im Entwurfsmodus (Haupteditor) werden normale Standard-Bauteile (`Button`/`Switch`, `LED`, `Probe`, `Splitter`, …) verwendet und über ihr `note`-Feld markiert (`@quest:in:<name>`, `@quest:out:<name>[:<bitWidth>]`, `@quest:lock`).
  - In der Quest-Sandbox sind alle so markierten Bauteile gegen Verschieben, Löschen, Ausschneiden, Drehen und Umbenennen gesperrt und tragen einen farbigen Fixierungs-Rahmen samt Schloss-Indikator; Leitungen bleiben frei anschließbar und löschbar, und die Bauteile bleiben im Live-Betrieb normal bedienbar bzw. ablesbar.
  - Beim Testlauf ersetzt der Evaluator auf einem In-Memory-Klon alle `@quest:in:*`- und `@quest:out:*`-Bauteile exakt an ihrer Anschlusskoordinate durch virtuelle Eingangs-/Ausgangs-Pins – konfliktfrei und ohne doppelte Bauteile pro Schnittstelle.
- **Automatisierte Unit-Tests, Sequenzielle Quests & Gamification:**
  - Deklarative Testfälle (kombinatorische Wahrheitstabellen/Testvektoren/`validators` sowie sequenzielle Takt-Sequenzen) prüfen die gebaute Schaltung rein clientseitig (statisch, GitHub-Pages-kompatibel) inklusive konkreter Gegenbeispiele (*Erwartet vs. Ist*).
  - Clientseitige Fortschrittsspeicherung in `localStorage` (Gelöst-Badge, optionale Constraints & Par-Gatterlimit mit Effizienz-Stern).
- **12 Quests in 4 Schwierigkeitsstufen:**
  - *Einsteiger:* Sicherheits-Verriegelung, XOR aus Grundgattern, 2-zu-1-Multiplexer.
  - *Fortgeschritten:* Halbaddierer, Volladdierer, Mehrheitsentscheid (3-Bit Majority), 2-Bit-Vergleicher (`A == B`).
  - *Profi:* NAND-Only-Challenge (XOR aus max. 4 NANDs), 2-zu-4-Decoder mit Enable, Flankendetektor (Rising Edge, sequenziell).
  - *Meister:* 4-Bit-ALU (mit 4 einzelnen Eingangs-Switches je Operand + fixierten 4-Bit-Splittern), Modulo-3-Zähler mit Reset (sequenziell).
- **Eigene Quests erstellen, teilen & extern öffnen:**
  - Zweisprachige Authoring-Anleitung (DE/EN) mit vollständiger `@quest:`-Spezifikation, `.quest.json`-Schema, Template-Markdown und Anleitung zum Weitergeben.
  - Menüeintrag *„Externes Quest öffnen…“* im Haupteditor zum lokalen Laden von Ordnern, Einzelfiles oder ZIP-Archiven (auch mit mehreren Quests in einer ZIP-Datei als Übungsblatt).
- **Arbeitsstände im `localStorage` & Lösungs-ZIP-Export/-Import (`T-134`):**
  - Automatisches Speichern und Wiederherstellen bearbeiteter Quest-Schaltungen im `localStorage` pro deterministischem `questHash` (für eingebaute und externe Quests).
  - Export und Re-Import von Lösungs-ZIP-Archiven (ohne erneutes Einpacken der Aufgabenstellung, mit `packageHash`-/`questHash`-Verifikation zur Manipulationserkennung) für die Weiterarbeit am anderen PC und zur Kontrolle durch Lehrpersonen.

## Zugeordnete Tasks
- ✅ T-128: Quest-Datenmodell, Evaluator-Engine & Fortschritts-Speicher
- ✅ T-129: Gesperrte Schnittstellen-Pins im Sandbox-Editor
- ✅ T-130: Quest-UI, Fokus-Modus & Gamification in `circuit-sandbox`
- ✅ T-131: Quest-Katalog (`.lcweb` + `.quest.json`) & Hilfeseiten (DE/EN)
- ✅ T-132: Quest-Integritäts- & Lösbarkeitstests
- ✅ T-133: Externe Quests (Ordner/ZIP) & Authoring-Anleitung (DE/EN)
- ✅ T-134: Quest-Arbeitsstände (`localStorage`) & Lösungs-ZIP-Export/-Import
