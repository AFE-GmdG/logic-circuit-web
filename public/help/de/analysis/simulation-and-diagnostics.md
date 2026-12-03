# Echtzeit-Simulation & Diagnose {#simulation-and-diagnostics}

Im Simulationsmodus prüfst du das zeitliche und logische Verhalten deiner Schaltung interaktiv im Browser – inklusive optionaler Live-Signalzustände auf Leitungen, Pausieren, Einzelschritt-Steuerung und Oszillations-Diagnose.

## Steuerung & Tastenkürzel {#simulation-controls}

Du steuerst die Simulation über die Statusleiste/Kopfzeile, das Hauptmenü (*Schaltung*) oder direkt per Tastatur:

| Aktion | Tastenkürzel | Beschreibung |
| :--- | :---: | :--- |
| **Start / Pause / Fortsetzen** | **`F5`** | Startet die Simulation (bzw. pausiert sie oder setzt sie fort). |
| **Einzelschritt** | **`F10`** | Berechnet genau einen Simulationsschritt (ideal zum Nachvollziehen von Taktflanken und Flip-Flops). |
| **Stopp** | **`Shift + F5`** | Beendet die Simulation und kehrt in den Editiermodus zurück. |

> **Warum rechnet „Start“ ohne Taktgeber oder Sensoren nicht dauerhaft weiter?**  
> Logic Circuit Web arbeitet **ereignisgesteuert**: Sind in deiner Schaltung weder Taktgeber (`circuit-symbol:clock`) noch aktive Sensoren (`circuit-symbol:sensor`) verbaut, schwingt sich die Schaltung beim Start einmalig in einen stabilen Zustand ein und ruht anschließend ressourcenschonend, bis du selbst einen Eingang (z. B. einen Taster oder Schalter) betätigst.

### Leitungszustände & CleanUp-Visualisierung {#wire-states-and-cleanup}

Beide Darstellungsoptionen sind aus Performancegründen **standardmäßig deaktiviert** und lassen sich über das Hauptmenü einschalten:

- **Leitungszustände anzeigen** (*Ansicht / Werkzeuge → Leitungszustände anzeigen*): Färbt 1-Bit-Leitungen in der Simulation nach ihrem aktuellen Signalpegel ein (Multi-Bit-Busse bleiben weiß).
- **CleanUp-Visualisierung** (*Ansicht / Werkzeuge → CleanUp-Visualisierung*): Hebt ungenutzte bzw. nicht verbundene Bauteile und Leitungen abgeschwächt hervor.

---

## Taktfrequenz & Max-Speed-Modus {#frequency-and-max-speed}

- **Ziel-Taktfrequenz (Hz):** Über die Projekt-Einstellungen (*Datei / Projekt → Projekt-Einstellungen...*) oder direkt in der Statusleiste legst du die gewünschte Taktfrequenz für Taktgeber fest.
- **Max-Speed-Modus:** Rechnet so viele Simulationsschritte pro Sekunde wie möglich, entkoppelt vom UI-Rendering – ideal für mehrstufige Zähler, Frequenzteiler oder kleine CPU-Schaltungen.

---

## Oszillations-Diagnose & Bauteil-Sprung {#oscillation-diagnostics}

Wenn eine Schaltung kein stabiles Gleichgewicht erreicht (z. B. durch eine ungerade Anzahl rückgekoppelter Inverter-Gatter ohne Verzögerungsspeicher), bricht die Engine die Endlosschleife mit einer **Oszillationsmeldung** ab:

- Die Fehlermeldung benennt die beteiligte Schaltung und ermöglicht bei Bedarf den **direkten Sprung zum betroffenen Bauteil** auf dem Canvas, um die fehlerhafte Rückkopplung schnell zu lokalisieren.

---

## Laufende Subschaltungen inspizieren {#running-circuit-tree}

Während einer aktiven Simulation zeigt der **Laufzeit-Schaltungsbaum** in der linken Seitenleiste die gesamte Hierarchie aller eingebetteten Subschaltungen:

- Klicke auf eine beliebige Subschaltungs-Instanz im Baum, um **während der laufenden Simulation** in genau diese Instanz hineinzusehen und ihre individuellen Live-Leitungszustände zu beobachten.
- Über die übergeordneten Einträge im Baum kehrst du jederzeit zur Hauptschaltung zurück, ohne die Simulation stoppen zu müssen.
