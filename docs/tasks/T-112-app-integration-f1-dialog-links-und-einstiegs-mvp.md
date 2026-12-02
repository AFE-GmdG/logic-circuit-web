# T-112: App-Integration (MainMenu, F1, ?-Dialog-Links) & zweisprachiges Einstiegs-MVP

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Done  
**Typ:** UI  
**Zugehörige User Story:** [US-027](../user_stories/US-027-integrierte-dokumentation-und-interaktive-hilfe.md)  

## Ziel
Hauptanwendung minimalinvasiv mit der Online-Hilfe verbinden (`MainMenu`, globales kontextsensitives `F1`, `?`-Hilfe-Buttons in Dialogen) und das erste zweisprachige (DE/EN) Einstiegs-MVP unter `public/help/` ausliefern, sodass Release `1.3.0` direkt produktiv nutzbar ist.

## Betroffene Dateien
- `src/utils/openHelp.ts` (Neue Datei: Schlanker Helper zum Öffnen von `./help.html#<pfad>` mit Sprachübergabe und Ziel-Tab-Wiederverwendung)
- `src/components/app/mainMenu.tsx` (Menüeintrag *Benutzerhandbuch / Online-Hilfe (`F1`)* in Kategorie *Hilfe*)
- `src/components/app/appHeader.tsx` (Globales `F1`-Tastenkürzel mit kontextsensitivem Ziel-Anker je nach geöffnetem Dialog)
- `src/components/app/truthTableDialog.tsx`, `src/components/app/reportDialog.tsx`, `src/components/app/usageDialog.tsx`, `src/components/app/optionsDialog.tsx`, `src/components/app/exportHdlDialog.tsx`, `src/components/app/oscilloscopeDialog.tsx` (`?`-Hilfe-Button im Dialog-Header)
- `src/components/propertyDialog/index.tsx`, `src/components/memoryInspectorDialog/index.tsx` (`?`-Hilfe-Button im Dialog-Header)
- `src/locales/de.json`, `src/locales/en.json` (Nur minimale UI-Keys für Menüeintrag und `?`-Tooltips)
- `public/help/manifest.json` (Neue Datei: Mehrstufiges Navigations-Manifest für DE/EN)
- `public/help/de/**/*.md`, `public/help/en/**/*.md` (Neue Dateien: Zweisprachige Einstiegs-Kapitel – Startseite/Überblick, Schnellstart, Benutzeroberfläche & Tastaturkürzel-Referenz inkl. Beispiel-Mermaid-Diagramm)
- `src/test/openHelp.test.ts` (Neue Datei: Unit-Tests für URL-Erzeugung und Kontext-Mapping)

## Aufgaben
- `openHelp(topicPath?, anchor?)` implementieren, das `./help.html#...` relativ (GH-Pages-kompatibel) in einem wiederverwendeten Hilfe-Tab öffnet.
- Menüeintrag *Benutzerhandbuch (`F1`)* in `mainMenu.tsx` ergänzen und globales `F1`-Kürzel in `appHeader.tsx` registrieren, das kontextabhängig auf passende Hilfe-Anker springt (z. B. Wahrheitstabelle, Bericht, Verwendung, Optionen, HDL-Export, Oszilloskop, Eigenschaften, Speicherinspektor).
- Dezente `?`-Hilfe-Buttons in die genannten Dialoge einbauen.
- Erste statische DE/EN-Inhalte unter `public/help/` (`manifest.json`, Startseite, Schnellstart, Oberfläche & Tastaturkürzel) verfassen, um die mehrstufige Sidebar, GFM-Tabellen, Mermaid-Rendering, Volltextsuche und Deep-Links real zu demonstrieren.

## Testkriterien
- Typecheck (`yarn errorcheck`), Linter (`yarn lint`) und Dokumentations-Linter (`yarn lint-docs`) laufen fehlerfrei durch.
- Automatisierte Unit-Tests (`yarn test`) sowie Production Builds (`yarn build` und `yarn build:pages`) laufen fehlerfrei durch; `F1` und `?`-Buttons öffnen zuverlässig die passenden Deep-Links in `help.html`.
