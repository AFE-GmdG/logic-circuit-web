# MCP-Tool-Referenz & KI-Workflows

Dieses Kapitel fasst alle über den [Streamable-HTTP-MCP-Server](./mcp-and-sidecar.md) bereitgestellten Werkzeuge zusammen und zeigt praxiserprobte Prompt-Workflows für den Alltag mit KI-Assistenten.

## Werkzeugkatalog (MCP Tools) {#tool-reference}

### Session-Zuordnung (Remote-Modus)

| Tool | Aufgabe & typische Parameter |
| :--- | :--- |
| `set_remote_session` | Bindet die aktuelle Streamable-HTTP-Verbindung einmalig an die flüchtige `sessionId` aus dem Browser-Popover (im lokalen `yarn dev`-Modus nicht nötig). |

### Analyse & Inspektion

| Tool | Aufgabe & typische Parameter |
| :--- | :--- |
| `get_component_catalog` | Liefert den Katalog aller Standard-Bausteine (`category`, `type`, `includeAliases`, `includeSubCircuits`) sowie per `preview` berechnete Abmessungen und Pin-Koordinaten vorab. |
| `get_circuit_summary` | Gibt Projektname, aktive Schaltung, alle Schaltungen (`LogicalCircuits`) inkl. Elementanzahl sowie die aktuelle Editor-Auswahl zurück. |
| `get_circuit_details` | Liefert den vollständigen Netzplan einer Schaltung (`circuitId`): Symbole mit Rasterkoordinaten (`1 Einheit = 18 px`), Rotation, Pins/Jams, Leitungssegmente und Textnotizen. |
| `get_circuit_image` | Erzeugt einen PNG-Screenshot: ganzer Viewport (`mode: "viewport"`), gesamte Schaltung (`mode: "circuit"`), Raster-Ausschnitt (`gridRect`) oder gezielter Bauteil-Ausschnitt (`symbolIds`, `margin`, `unrelatedSymbols: "show" \| "dim" \| "hide"`). |
| `validate_circuit` | Prüft die aktive Schaltung (inkl. Subschaltungen) auf Konstruktionsfehler: unbeschaltete Eingänge, Rekursionsschleifen, Bitbreiten-Konflikte und Kurzschlüsse durch mehrere Treiber auf einem Netz. |

### Modifikation & Konstruktion

| Tool | Aufgabe & typische Parameter |
| :--- | :--- |
| `add_elements` | Platziert Bausteine, Textnotizen und Leitungen atomar in einem Undo-Schritt. Neu angelegte Bauteile erhalten temporäre `ref`-Namen und lassen sich direkt im selben `wires`-Array verdrahten. |
| `connect_wire` | Verlegt eine Leitung zwischen Koordinaten oder Bauteil-Jams (`from`, `to` mit `symbolId`, `pinName`/`jamIndex`, `route`: `"direct"`, `"horizontal-first"` oder `"vertical-first"`). |
| `move_elements` | Verschiebt `symbolIds`, `textNoteIds` und `wireIds` gemeinsam um `(dx, dy)` in einem Undo-Schritt; zieht verbundene Leitungen optional mit (`withWires`). |
| `rotate_symbols` | Rotiert Symbole, Textnotizen und optional `wireIds` um 90° (`direction: "clockwise"` oder `"counterClockwise"`) um ihren gemeinsamen Schwerpunkt. |
| `delete_elements` | Entfernt gezielt `symbolIds`, `wireIds` oder `textNoteIds` aus der aktiven Schaltung inklusive sauberem Undo-Delta. |
| `update_element_properties` | Ändert Eigenschaften bestehender Bauteile und Textnotizen (z. B. Bitbreite, Beschriftung, Farbe, Speicherdaten, Sensor- oder Display-Parameter). |
| `set_current_circuit` | Wechselt die im Editor angezeigte Schaltung per `circuitId`. |
| `update_circuit_properties` | Passt Name, Kategorie und Beschreibung/Notiz einer Schaltung an. |
| `create_circuits` | Legt eine oder mehrere neue (Sub-)Schaltungen im Projekt in einem Aufruf an. |
| `delete_circuits` | Entfernt eine oder mehrere unreferenzierte Schaltungen aus dem Projekt. |

### Simulation & Frame-genaue Auswertung

| Tool | Aufgabe & typische Parameter |
| :--- | :--- |
| `set_input_signal` | Setzt oder schaltet einen oder mehrere Eingangs-Taster/Schalter (`CircuitButton`) deterministisch um. |
| `step_simulation` | Zentrales Simulationswerkzeug: Starten/Pausieren/Stoppen/Zurücksetzen (`action`), exakt `X` Takte fortschreiten (`steps`), zeitgesteuerte Eingabe-Events (`events` mit `atStep`), Statusauswertung (`includeState`, `symbolIds`), Subschaltungs-Inspektion (`instancePath`) und direkter Screenshot (`includeScreenshot`). |

## Praxiserprobte KI-Prompt-Workflows {#prompt-workflows}

> **Tipp:** Du musst in deinen Prompts **keine MCP-Toolnamen** angeben. Im Alltag reichen meist kurze, locker formulierte Anweisungen wie *„Prüfe die aktuelle Schaltung“* völlig aus – der KI-Assistent wählt die passenden Werkzeuge selbstständig aus. Die Toolnamen in den ausführlicheren Beispielen unten dienen vor allem dann als Leitplanke, wenn du einen bestimmten Ablauf gezielt erzwingen möchtest.

> **Warnung zu Tokenverbrauch & Kosten:** Je nach Komplexität einer Schaltung (umfangreiche Netzpläne, viele Subschaltungen, wiederholte Screenshots oder mehrstufige Simulationen) können **erhebliche Tokenmengen** verbraucht werden. Die Nutzung externer KI-Dienste führt je nach Tarif oder API-Abrechnung gegebenenfalls zu **Kosten bei deinem KI-Anbieter**, für die **Logic Circuit Web** keine Verantwortung und keine Haftung übernimmt.

### Kurze Alltags-Prompts (ohne Toolnamen)

- *„Prüfe die aktuelle Schaltung auf Fehler.“*
- *„Erkläre mir kurz, was diese Schaltung macht.“*
- *„Bau mir einen kleinen 2-Bit-Addierer und teste ihn kurz.“*
- *„Räum die Leitungen hier etwas übersichtlicher auf.“*

### Neue Schaltung atomar aufbauen

Die KI fragt zuerst die exakten Pin-Namen und Abmessungen über `get_component_catalog` (optional mit `preview`) ab und baut die komplette Schaltung mit `add_elements` samt `ref`-Verdrahtung in einem einzigen Undo-Schritt auf.

```text
Erstelle in einer neuen Subschaltung namens "2-Bit-Addierer" einen vollständigen 2-Bit-Ripple-Carry-Addierer mit beschrifteten Eingängen A0, A1, B0, B1, Cin sowie Ausgängen S0, S1 und Cout. Prüfe zuerst den Bauteilkatalog, platziere alle Bauteile sauber ohne Leitungsüberlappung mit add_elements und validiere das Ergebnis mit validate_circuit.
```

### Verdrahtungs- & Konstruktionsfehler finden und beheben

Über `validate_circuit` und gezielte Ausschnitts-Screenshots (`get_circuit_image` mit `symbolIds` und `unrelatedSymbols: "dim"`) erkennt die KI auch in großen Schaltungen fehlerhafte Netze präzise.

```text
Prüfe die aktuelle Schaltung mit validate_circuit auf offene Eingänge, Bitbreiten-Konflikte oder Treiber-Kollisionen. Erstelle von jeder betroffenen Stelle einen Ausschnitts-Screenshot mit abgedunkelten Umgebungsbauteilen, erkläre die Ursache und korrigiere die Verdrahtung erst nach meiner kurzen Bestätigung.
```

### Schaltung systematisch testen

Mit `step_simulation` und `events` (`atStep`) fährt die KI komplette Testsequenzen deterministisch ab und prüft Ausgangszustände sowie LED-/Display-Werte automatisch.

```text
Teste den aktuellen Zähler über 16 Takte mit step_simulation: Setze Reset in Takt 0 auf 1, nimm Reset ab Takt 2 zurück und protokolliere die Zustände aller Ausgangs-Probes nach jedem Takt. Mache am Ende einen Screenshot der Schaltung.
```

### Bestehende Schaltung analysieren & erklären

Ideal zum Einarbeiten in fremde `.CircuitProject`- oder `.lcweb`-Dateien.

```text
Verschaffe dir mit get_circuit_summary, get_circuit_details und get_circuit_image einen Überblick über das geöffnete Projekt. Erkläre verständlich die Rolle jeder Subschaltung, den Datenfluss und eventuelle Besonderheiten bei Taktsignalen oder Tri-State-Bussen.
```

### Layout aufräumen & Logik optimieren

Mit `move_elements` (`withWires: true`) und `rotate_symbols` ordnet die KI bestehende Schaltungen neu an, ohne dass Verbindungen abreißen.

```text
Analysiere die aktuelle Schaltung auf unnötig gekreuzte Leitungen und ungenutzte Gatter. Räume das Layout mit move_elements und rotate_symbols auf, sodass Eingänge links und Ausgänge rechts sauber ausgerichtet sind, und prüfe anschließend erneut mit validate_circuit.
```

## Best Practices (Mensch-in-the-Loop) {#best-practices}

- **Undo bleibt immer erhalten:** Jede KI-Änderung erzeugt reguläre Editor-Deltas – ein einzelnes `Strg+Z` macht selbst komplexe `add_elements`-Aufrufe vollständig rückgängig.
- **Erst lesen, dann bauen:** Gute Prompts lassen die KI zuerst `get_circuit_details` bzw. `get_component_catalog` ausführen, damit Pin-Koordinaten und Bitbreiten exakt passen.
- **Ausschnitte statt Riesenbilder:** Bei großen Projekten liefert `get_circuit_image` mit `symbolIds` und `unrelatedSymbols: "dim"` deutlich schärfere Details als ein Gesamt-Screenshot.
- **Kollaboration beachten:** In laufenden [WebRTC-Sessions](./webrtc-collaboration.md) hat ausschließlich der **Host** Zugriff auf MCP; aktive Fremd-Soft-Locks werden von KI-Tools automatisch respektiert.
