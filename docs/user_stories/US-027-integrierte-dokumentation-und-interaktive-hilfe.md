# US-027: Online-Hilfe-Plattform, Markdown-Renderer, Deep-Links & F1-Integration

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Abgeschlossen  
**Ziel-Release:** 1.3.0  

## Beschreibung
Als Anwender möchte ich direkt aus Logic Circuit Web jederzeit (über Menüeintrag, `F1`-Shortcut oder kontextsensitive `?`-Dialog-Hilfe) eine zweisprachige, lokal und auf GitHub Pages statisch auslieferbare Online-Hilfe öffnen können, ohne dass Hilfetexte oder Markdown-Bibliotheken das Haupt-JavaScript-Bundle vergrößern.

## Akzeptanzkriterien
- **Separater Vite-Entry-Point & Zero-Bloat fürs Haupt-Bundle:**
  - Zweiter Vite-Entry-Point (`help.html` + `src/help/main.tsx` über `build.rollupOptions.input` in `vite.config.ts`).
  - Das Haupt-Bundle (`index.html`) wird nicht durch Hilfetexte oder Markdown-/Mermaid-Bibliotheken vergrößert und erhält nur den minimalen Einstieg (Menüeintrag *Hilfe → Benutzerhandbuch*, globales `F1`-Kürzel mit kontextsensitivem Ziel-Anker, `?`-Hilfe-Buttons in Dialogen sowie wenige UI-Keys).
- **Statische Markdown-Inhalte ohne Rekompilierung & GitHub-Pages-Kompatibilität:**
  - Alle Hilfetexte liegen als statische `.md`-Dateien samt hierarchischem Navigations-Manifest unter `public/help/de/` und `public/help/en/` (per `fetch("./help/...")` geladen).
  - Inhalte und Kapitel lassen sich nach dem Build ohne JS-Rekompilierung anpassen; vollständig statisch auslieferbar ohne Backend (kompatibel mit GitHub Pages inkl. Subpath).
- **Live-Zweisprachigkeit (DE/EN) getrennt von `src/locales/`:**
  - Eigene schlanke UI-Lokalisierung für die Hilfe-Shell (nicht in `src/locales/[de|en].json`).
  - Initiale Sprache wird aus `localStorage` (`logicCircuit.app.settings`) oder URL-Parameter übernommen und lässt sich live umschalten, wobei der aktuelle Deep-Link erhalten bleibt (inkl. Fallback-Hinweis, falls ein Artikel in einer Sprache fehlt).
- **Deep-Links & mehrstufige Navigation:**
  - Hash-basiertes Deep-Linking auf Artikel und Abschnitts-Anker.
  - Mehrstufige, einklappbare Seitenleiste (Kategorien → Themen → Kapitel → optional ein bis zwei weitere Unterstufen inkl. Abschnitts-Inhaltsverzeichnis der aktiven Seite), Breadcrumbs, Vor-/Zurück-Navigation, clientseitige Volltextsuche über die Manifest-Seiten und Kopier-Buttons für Code-Blöcke.
- **Bibliotheksgestützter Markdown-Renderer mit Plugin-Registry:**
  - Einsatz einer etablierten Markdown-Bibliothek mit nativer Plugin-/Komponenten-Unterstützung (z. B. `react-markdown` + `remark-gfm`, exklusiv im `help`-Bundle) für vollständiges GFM (Überschriften, Listen, Tabellen, Code-Blöcke), Mermaid-Diagramme per Plugin sowie eine erweiterbare Registry für spezialisierte Fenced-Code-Plugins (z. B. `circuit-symbol`, `circuit-sandbox`, `truth-table-playground`), ohne die Bibliothek selbst forken oder warten zu müssen.
- **Sofort ausrollbares Einstiegs-MVP (`1.3.0`):**
  - Zweisprachige Startseite / Übersicht, Schnellstart-Kapitel und Tastaturkürzel-Referenz als erste Inhalte, sodass `1.3.0` direkt produktiv nutzbar ist.

## Zugeordnete Tasks
- ✅ [T-109: Multi-Page Vite-Entry-Point, Help-Shell, Manifest-Loader & Hash-Deep-Linking](../tasks/T-109-help-entry-point-shell-manifest-und-routing.md)
- ✅ [T-110: Markdown-Renderer mit GFM, Mermaid-Lazy-Plugin & erweiterbarer Plugin-Registry](../tasks/T-110-markdown-renderer-gfm-mermaid-und-plugin-registry.md)
- ✅ [T-111: Mehrstufige Seitenleiste, Seiten-TOC, Breadcrumbs & clientseitige Volltextsuche](../tasks/T-111-mehrstufige-sidebar-seiten-toc-breadcrumbs-und-suche.md)
- ✅ [T-112: App-Integration (MainMenu, F1, ?-Dialog-Links) & zweisprachiges Einstiegs-MVP](../tasks/T-112-app-integration-f1-dialog-links-und-einstiegs-mvp.md)
