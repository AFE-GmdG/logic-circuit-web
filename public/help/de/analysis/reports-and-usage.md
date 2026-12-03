# Verwendungsnachweis & Schaltungsbericht {#reports-and-usage}

Mit Verwendungsnachweis und Schaltungsbericht behältst du auch in großen, hierarchischen Schaltungsprojekten den Überblick über Abhängigkeiten, Bauteilmengen und aktive Simulationsfunktionen.

## Verwendungsnachweis {#usage-analysis}

Der **Verwendungsnachweis** zeigt hierarchisch alle übergeordneten Schaltungen an, in denen die aktuelle Schaltung als Subschaltung eingebettet ist.

- **Öffnen:** Über das Kontextmenü einer Schaltung in der Seitenleiste (*Verwendungsnachweis...*) oder über *Schaltung → Verwendungsnachweis...*.
- **Hierarchie & Instanzzähler:** Listet alle übergeordneten Schaltungen inklusive der jeweiligen Anzahl an eingebetteten Instanzen auf.
- **Direkte Sprungnavigation:** Ein Klick auf einen Eintrag wechselt direkt in die übergeordnete Schaltung und hebt die verwendeten Subschaltungs-Instanzen auf dem Canvas hervor.

---

## Schaltungsbericht {#circuit-report}

Der **Schaltungsbericht** erstellt eine strukturierte Zusammenfassung deines Projekts und der aktiven Schaltung.

- **Öffnen:** Über *Schaltung → Schaltungsbericht...*.
- **Projektstatistik:** Zeigt Projektbeschreibung sowie die Gesamtanzahl an Schaltungen, Kategorien, Symbolen und Leitungen.
- **Aktive Simulationsfunktionen:** Führt alle nach dem CleanUp-Kompilierlauf tatsächlich aktiven Simulationsfunktionen der aktuellen Schaltung tabellarisch mit Stückzahl und Gesamtsumme auf.
- **Markdown-Export:** Über **Als Markdown kopieren** übernimmst du den vollständigen Bericht direkt formatiert in die Zwischenablage (z. B. für Dokumentation oder Pull Requests).
