# Schnellstart

In wenigen Schritten zur ersten funktionierenden Logikschaltung in **Logic Circuit Web**.

## Bauteile platzieren

Ziehe aus der linken Komponentenpalette folgende Bausteine auf die Zeichenfläche:

- Zwei **Taster / Schalter** (`CircuitButton`) als Eingänge
- Ein **AND-Gatter** (`AND`) in der Mitte
- Eine **LED** oder **Messsonde** (`CircuitProbe`) als Ausgang

## Leitungen verbinden

Klicke auf einen Ausgangs-Pin (rechter Rand eines Bausteins) und ziehe eine Leitung bis zum Eingangs-Pin des nächsten Bausteins. Beim Verschieben verbundener Bauteile hält **Rubberbanding** die Leitungen automatisch mit.

### Simulation starten

Klicke in der Statusleiste unten auf **Play** oder nutze **Einzelschritt (`F10`)**, um Signalwechsel Schritt für Schritt zu beobachten.

```text
Taster A ──┐
           ├──▶ [ AND ] ──▶ LED
Taster B ──┘
```

## Nächste Schritte

- Sieh dir die [Tastaturkürzel](../editor/shortcuts.md) für schnelleres Arbeiten im Editor an.
