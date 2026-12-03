# Dateiformate, Zwischenablage & Projektverzeichnisse

**Logic Circuit Web** unterstützt sowohl ein natives Web-Format als auch den vollständigen Datenaustausch mit der klassischen Windows-Desktop-Version **LogicCircuit**.

## Projektformate im Vergleich: `.lcweb` vs. `.CircuitProject`

| Eigenschaft | `.lcweb` (Natives Web-Format) | `.CircuitProject` (Desktop-XML) |
| :--- | :--- | :--- |
| **Dateiformat** | Strukturiertes JSON (`logic-circuit-web-project`) | XML-Format von LogicCircuit (C#-Referenz) |
| **Einsatzbereich** | Empfohlenes Standardformat für Logic Circuit Web | Austausch mit LogicCircuit Desktop (`2.26.9.1`) |
| **Web-Erweiterungen** | Vollständig (z. B. Synthesizer, Display-Farben, Textnotiz-Styling) | Normalisierter Import & Export (rein web-spezifische Extras werden ggf. vereinfacht) |
| **Öffnen & Migration** | Direktes Laden ohne Konvertierung | Automatische Migration beim Öffnen in das interne Modell |

Für eigene Schaltungs-Bibliotheken steht zusätzlich das Bibliotheksformat **`.lclib`** zur Verfügung.

## Dual-Format-Zwischenablage (Web ↔ Desktop)

Beim Kopieren (`Strg + C`) oder Ausschneiden (`Strg + X`) schreibt Logic Circuit Web ein **Dual-Format** in die Zwischenablage:

- Einerseits **präfixloses Desktop-XML**, das sich direkt in die Windows-Anwendung *LogicCircuit* einfügen lässt.
- Andererseits **eingebettetes Base64-Web-JSON**, sodass beim Einfügen (`Strg + V`) in einem anderen Tab von Logic Circuit Web alle Web-spezifischen Details vollständig erhalten bleiben.

Beim Einfügen erkennt der Editor automatisch beide Formate – sowohl aus Logic Circuit Web als auch direkt aus LogicCircuit Desktop.

## Projektverzeichnisse & lokales Speichern

In unterstützten Browsern (z. B. Chromium-basierten Browsern) nutzt Logic Circuit Web die **File System Access API**:

- **Direktes Speichern:** Einmal geöffnete oder gespeicherte `.lcweb`- bzw. `.CircuitProject`-Dateien lassen sich mit **`Strg + S`** direkt wieder in dieselbe lokale Datei zurückschreiben.
- **Standard-Projektordner:** Im [Optionen-Dialog](./interface.md#options) kannst du ein lokales Projektverzeichnis festlegen, aus dem Öffnen- und Speichern-Dialoge starten (nach Bestätigung der Browser-Berechtigung).
- **Browser-Fallback:** In Browsern ohne File System Access API stehen jederzeit der klassische Datei-Upload und -Download zur Verfügung.
