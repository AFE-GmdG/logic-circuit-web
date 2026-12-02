# Schnellstart

In wenigen Schritten zur ersten funktionierenden Logikschaltung in **Logic Circuit Web**.

## Bauteile platzieren

Ziehe im Editor aus der linken Komponentenpalette – oder in der interaktiven Live-Demo unten direkt aus der oberen Titelzeile (nachdem du die Simulation gestoppt hast) – folgende Bausteine auf die Zeichenfläche:

- Zwei **Schalter** `circuit-symbol:switch caption="Schalter"` als Eingänge
- Ein **AND-Gatter** `circuit-symbol:and caption="AND-Gatter"` in der Mitte
- Eine **LED** `circuit-symbol:led color=green state=ON1 caption="Grüne LED (aktiv)"` oder **Messsonde** `circuit-symbol:probe caption="Messsonde"` als Ausgang

## Leitungen verbinden

Klicke auf einen Ausgangs-Pin (rechter Rand eines Bausteins) und ziehe eine Leitung bis zum Eingangs-Pin des nächsten Bausteins. Beim Verschieben verbundener Bauteile hält **Rubberbanding** die Leitungen automatisch mit.

### Simulation starten

Klicke in der Statusleiste unten auf **Play** oder nutze **Einzelschritt (`F10`)**, um Signalwechsel Schritt für Schritt zu beobachten.

```circuit-sandbox
src: lcweb/getting-started/quickstart-AND.lcweb
height: 360
autoStart: true
palette: switch, led-green, not, and, or, xor, nand, nor, xnor
caption: Interaktive AND-Schaltung – klicke die Schalter A und B direkt im Schaltplan
```

## Nächste Schritte

- Sieh dir die [Tastaturkürzel](../editor/shortcuts.md) für schnelleres Arbeiten im Editor an.
