# T-111: Mehrstufige Seitenleiste, Seiten-TOC, Breadcrumbs & clientseitige Volltextsuche

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Done  
**Typ:** UI  
**Zugehörige User Story:** [US-027](../user_stories/US-027-integrierte-dokumentation-und-interaktive-hilfe.md)  

## Ziel
Navigations- und Suchkomponenten für die Hilfe-Shell umsetzen: mehrstufige einklappbare Seitenleiste (Kategorien → Themen → Kapitel → Unterkapitel), aktives Seiten-Inhaltsverzeichnis (`h2`–`h4`), Breadcrumbs, Vor-/Zurück-Navigation sowie clientseitige Volltextsuche ohne Build-Index.

## Betroffene Dateien
- `src/help/components/helpSidebar.tsx` (Neue Datei: Rekursiver, einklappbarer Navigationsbaum für beliebig verschachtelte Kategorien/Themen/Kapitel inkl. Mobil-Drawer)
- `src/help/components/pageToc.tsx` (Neue Datei: Inhaltsverzeichnis der Überschriften der aktiven Seite mit Anker-Navigation)
- `src/help/components/helpBreadcrumbs.tsx` (Neue Datei: Pfad-Breadcrumbs und Vor-/Zurück-Navigation entlang der Manifest-Reihenfolge)
- `src/help/components/helpSearch.tsx` (Neue Datei: Suchfeld und Ergebnisliste mit Text-Snippets und Treffer-Hervorhebung)
- `src/help/helpSearchIndex.ts` (Neue Datei: Clientseitiger On-Demand-Suchindex über alle im Manifest referenzierten `.md`-Dateien der aktiven Sprache mit Caching)
- `src/help/helpApp.tsx` (Integration von Sidebar, Suche, Breadcrumbs, Seiten-TOC und Artikelbereich)
- `src/test/helpSearchIndex.test.ts` (Neue Datei: Unit-Tests für Suche, Ranking, Snippet-Erzeugung und Überschriften-Extraktion)

## Aufgaben
- Rekursive `HelpSidebar` umsetzen, die Kategorien, Themen, Kapitel und weitere Unterstufen einklappbar darstellt, den aktiven Pfad automatisch aufklappt und auf schmalen Viewports als Drawer bedienbar ist.
- `PageToc` aus den Überschriften (`h2`–`h4`) der aktuell gerenderten Seite generieren und mit den `rehype-slug`-Ankern verknüpfen (inkl. direktem Hash-Sprung beim Öffnen eines Deep-Links).
- `HelpBreadcrumbs` sowie Vor-/Zurück-Artikelnavigation aus dem flachen Manifest-Durchlauf berechnen.
- Clientseitige Volltextsuche (`helpSearchIndex.ts`) implementieren, die bei Suchnutzung die im Manifest verlinkten `.md`-Dateien der aktuellen Sprache per `fetch` lädt und im Speicher cached (bleibt konsistent, wenn `.md`-Dateien ohne Rekompilierung geändert werden).
- Responsives Grid-Layout in `helpApp.tsx` entlang der Desktop-Breakpoints ausbauen:
  - Standard-Desktop (`min-width: 1280px`): 2-spaltiges Layout (Navigation/Sidebar + Artikel, Basisschrift `18px` / `1.125rem`, breite Artikelspalte bis `72rem` bei ~`72ch`–`75ch` Fließtextmaß).
  - Large Desktop (`min-width: 1920px`): 3-spaltiges Layout (Kapitelnavigation links, breite Artikelspalte bis `72rem` zentriert in der Mitte für eingebettete Schaltungen & Tabellen bei ~`72ch`–`75ch` Fließtextmaß, Seiten-TOC rechts; Basisschrift `20px` / `1.25rem`).
  - QHD / Ultrawide (`min-width: 2560px`): Äußerer Wrapper zentriert gedeckelt auf `112.5rem` (`1800px`), Basisschrift `21px` / `1.3125rem`; darüber hinaus zentriert mit sauberem Weißraum.

## Testkriterien
- Typecheck (`yarn errorcheck`), Linter (`yarn lint`) und Dokumentations-Linter (`yarn lint-docs`) laufen fehlerfrei durch.
- Automatisierte Unit-Tests (`yarn test`) sowie Production Builds (`yarn build` und `yarn build:pages`) laufen fehlerfrei durch; Deep-Links mit Artikel + Abschnitts-Anker scrollen zuverlässig zum Ziel.
