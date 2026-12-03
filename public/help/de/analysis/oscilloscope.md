# Oszilloskop & Sonden-Verlauf {#oscilloscope}

Das integrierte Oszilloskop zeichnet während der Simulation den zeitlichen Signalverlauf aller benannten Messsonden auf und stellt Einzelbit-Signale sowie Multi-Bit-Busse als interaktives Timing-Diagramm dar.

## Oszilloskop öffnen (`Strg + O`) {#open-oscilloscope}

Das Oszilloskop steht ausschließlich im **Simulationsmodus** zur Verfügung. Es öffnet sich als schwebendes, innerhalb des Viewports frei verschiebbares Werkzeugfenster – über das Hauptmenü (*Ansicht / Werkzeuge → Oszilloskop...*), die Schaltfläche in der Kopfzeile, per **Rechtsklick auf eine Messsonde** (`circuit-symbol:probe`) im Kontextmenü oder per **`Strg + O`**.

> **Hinweis zu `Strg + O` im Browser:** In regulären Browser-Tabs ist `Strg + O` („Datei öffnen“) vom Browser reserviert und wird unter Umständen vor der Anwendung abgefangen (im installierten PWA-Fenster funktioniert das Kürzel direkt). Über das Menü oder die Toolbar-Schaltfläche lässt sich das Oszilloskop jederzeit öffnen.

---

## Messsonden & Aufzeichnung {#recording}

- **Voraussetzung:** Platziere mindestens eine benannte Messsonde (`circuit-symbol:probe`) im aktiven Signalpfad.
- **Aufzeichnung steuern:** Über die Pause-/Aufnahme-Schaltfläche in der Oszilloskop-Symbolleiste pausierst du die Aufzeichnung oder setzt sie fort; mit **Zurücksetzen** leerst du den aufgezeichneten Ringpuffer.
- **Statusleiste:** Am unteren Rand siehst du die aktuelle Puffer-Auslastung (`Samples / Kapazität`) sowie die Gesamtzahl der bisherigen Simulationsschritte.

---

## Bus-Darstellung, Einzelbit-Aufklappung & Zoom {#display-and-zoom}

- **Einzelbit-Signale:** Werden als klassische Rechteckkurve mit den drei Pegeln **`1`**, **`0`** und **`Z`** (Tri-State / hochohmig) dargestellt.
- **Multi-Bit-Busse:** Schalte in der Symbolleiste zwischen **Bus-Blöcke** (zusammenhängende Werteblöcke) und **Einzelbits** um und wähle das Zahlenformat (**`Hex`**, **`Dez`** oder **`Bin`**).
- **Einzelbits aufklappen:** Über das Ausklapp-Symbol direkt an einer Bus-Spur blendest du die einzelnen Bit-Leitungen dieses Busses gezielt ein oder wieder aus.
- **Zeitachsen-Zoom & Mess-Cursor:** Mit den Zoom-Schaltflächen vergrößerst oder verkleinerst du die Zeitachse; ein Klick in das Timing-Diagramm setzt den Mess-Cursor (`Cursor #N`) und zeigt die exakten Kanalwerte genau an diesem Abtastpunkt in der Tabelle links daneben.

---

## Einzelsonden-Verlauf (`ProbeHistoryDialog`) {#probe-history}

Für einzelne Messsonden steht zusätzlich ein kompakter **Sonden-Verlauf** zur Verfügung:

- **Öffnen:** Während der laufenden Simulation per **Doppelklick** auf eine Messsonde auf dem Canvas oder über deren Kontextmenü.
- **Funktionen:** Zeigt den aufgezeichneten Werteverlauf im gewählten Format (`Hex`/`Dez`/`Bin`), erlaubt das Einfügen benutzerdefinierter **Trennmarkierungen** zur Übersicht sowie das Markieren und Kopieren des Verlaufs in die Zwischenablage.
