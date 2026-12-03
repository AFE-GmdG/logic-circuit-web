# Schaltungs-Bibliothek & Standard-ICs {#library}

Mit der Schaltungs-Bibliothek verwaltest du wiederverwendbare Bausteine projektübergreifend in einer eigenen Datei (`*.lclib`) und greifst jederzeit auf integrierte Standard-ICs zurück.

## Seitenleiste & Standard-ICs {#sidebar-and-standard-ics}

- **Umschalten (`Projekt` ↔ `Bibliothek`):** Über die Tabs oberhalb der linken Seitenleiste wechselst du zwischen den Schaltungen deines aktuellen Projekts und der Schaltungs-Bibliothek.
- **Suche & Standard-ICs:** Im Bibliotheks-Tab filterst du Schaltungen direkt über das Suchfeld. Die mitgelieferten **Standard-ICs** (wie z. B. Gatter-ICs, Multiplexer, Addierer oder `RS-Latch`) stehen sofort per Drag & Drop bereit – auch ohne verknüpfte persönliche Bibliothek.

---

## Persönliche Bibliothek (`*.lclib`) & File System Access API {#personal-library}

Über die Werkzeugleiste im Bibliotheks-Tab verwaltest du deine lokale Bibliotheksdatei (`*.lclib`) direkt auf deinem Rechner:

- **Öffnen / Neu:** Verknüpft eine bestehende `.lclib`-Datei oder legt eine neue lokale Datei an.
- **Import... / Export:** Importiert Schaltungen aus `.lclib`, `.lcweb` oder `.CircuitProject` in deine Bibliothek bzw. lädt die aktuelle Bibliothek als `.lclib` herunter.
- **Trennen:** Hebt die Verknüpfung zur lokalen Bibliotheksdatei wieder auf.
- **Schreibschutz-Cache (Fallback):** Konnte die Bibliotheksdatei nicht direkt über die File System Access API geöffnet werden (z. B. in Browsern ohne API-Unterstützung oder solange nach einem Reload noch keine Dateizugriffs-Freigabe erteilt wurde), bleibt der zuletzt geladene Stand als **Schreibgeschützt** (Read-Only) aus dem lokalen Cache verfügbar; bei unterstütztem Browser genügt ein Klick auf die Freigabe-/Resync-Schaltfläche für den direkten Schreibzugriff.

---

## Schaltungen hinzufügen & Bibliotheks-Bearbeitungsmodus {#library-edit-mode}

- **Zur Bibliothek hinzufügen:** Über das Kontextmenü einer Projektschaltung in der Seitenleiste (*Zur Bibliothek hinzufügen...*) extrahierst du die Schaltung inklusive benötigter Subschaltungen (mit Kopie- und Hash-Abgleich) direkt in deine Bibliothek.
- **Isolierter Bibliotheks-Bearbeitungsmodus:** Öffnest du eine Schaltung aus deiner persönlichen Bibliothek per Doppelklick zum Bearbeiten, wechselt die Oberfläche sichtbar (farblich hervorgehobene Kopfzeile und Dialoge) in den **Bibliotheks-Bearbeitungsmodus**, damit Bibliotheksänderungen sauber von deinem offenen Projekt getrennt bleiben.
