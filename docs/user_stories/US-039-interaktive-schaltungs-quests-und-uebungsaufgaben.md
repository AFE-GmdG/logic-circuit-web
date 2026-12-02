# US-039: Interaktive Schaltungs-Quests & automatische Lösungsprüfung

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Backlog  
**Ziel-Release:** Post 1.3  
**Priorität:** Niedrig  

## Beschreibung
Als Lehrender oder Lernender möchte ich in der Hilfe lösbare Schaltungs-Quests (z. B. *„Vervollständige den Volladdierer“*) mit fest vorgegebenen Schnittstellen-Pins bearbeiten und per clientseitigem Unit-Test automatisch auf Korrektheit prüfen lassen können.

## Akzeptanzkriterien
- **Aufgaben-Modus in der Sandbox:**
  - Erweiterung des `circuit-sandbox`-Plugins um lösbare Übungsaufgaben (Quests, z. B. *„Vervollständige den Volladdierer“*), die über Markdown-Parameter und statische Aufgabendefinitionen eingebettet werden.
- **Fixierte / gesperrte Schnittstellen-Pins:**
  - Fest vorgegebene Ein- und Ausgangs-Pins (und optional weitere Referenz-Bauteile) sind gegen Verschieben, Löschen und Umbenennen geschützt, damit die Test-Schnittstelle stabil bleibt.
- **Automatisierte Unit-Tests & Feedback:**
  - Deklarative Testfälle (Testvektoren, Wahrheitstabellen-Erwartungen oder `validators`-Ausdrücke), welche die benannten Pins kennen und die gebaute Schaltung rein clientseitig (statisch, GitHub-Pages-kompatibel) auf Korrektheit prüfen – inklusive klarer Rückmeldung zu bestandenen/fehlgeschlagenen Testfällen und Gegenbeispielen.

## Zugeordnete Tasks
- *(Werden bei Aufnahme in die aktive Bearbeitung geschnitten)*
