# Benutzeroberfläche & Dialoge

Dieses Kapitel gibt einen kompakten Überblick über die wichtigsten Dialoge und Einstellungen im Schaltungs-Editor.

## Eigenschaften-Dialog {#properties-dialog}

Über **Doppelklick** oder **`F2`** bearbeitest du die Eigenschaften des markierten Bauteils oder der aktiven Schaltung:

- **Schaltungen:** Name, Beschreibung, Kategorie, Symbolform (`Rechteck`, `Anzeige`, `MUX`, `DEMUX`, `ALU`, `Flip-Flop`) und Pin-Reihenfolge.
- **Bauteile:** Bitbreite (`1..32` Bit), Pin-Seite, Bezeichnungen (`Notation`), Taster-Kürzel, Sensor-Modi sowie RAM/ROM-Startbelegung.

## Optionen {#options}

Im **Optionen-Dialog** (*Ansicht → Optionen...*) konfigurierst du globale Anwendungseinstellungen:

- **Sprache:** Automatische Browser-Erkennung oder feste Auswahl (Deutsch / Englisch).
- **Projektstart & Verzeichnisse:** Standard-Projektordner über die File System Access API.
- **Kollaboration & MCP:** Anzeigename, Cursor-Ausblendung sowie Custom-Sidecar-URL.

## Speicherinspektor {#memory-inspector}

Während einer laufenden Simulation öffnet ein Doppelklick auf einen **RAM-**, **ROM-** oder **GraphicsArray**-Baustein den Live-Speicherinspektor zur Echtzeit-Analyse und Bearbeitung von Speicherzellen.
