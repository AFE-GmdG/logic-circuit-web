# T-110: Markdown-Renderer mit GFM, Mermaid-Lazy-Plugin & erweiterbarer Plugin-Registry

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Done  
**Typ:** Architektur  
**Zugehörige User Story:** [US-027](../user_stories/US-027-integrierte-dokumentation-und-interaktive-hilfe.md)  

## Ziel
Vollständigen GFM-Markdown-Renderer auf Basis von `react-markdown`, `remark-gfm` und `rehype-slug` mit erweiterbarer Fenced-Code-Plugin-Registry, Code-Block-Kopierbutton und lazy geladenem `mermaid`-Diagramm-Plugin umsetzen.

## Betroffene Dateien
- `src/help/components/markdownRenderer.tsx` (Neue Datei: `react-markdown`-Wrapper mit `remark-gfm`, `rehype-slug`, gestyltem Dark-Theme-Typografie-Layout und Plugin-Dispatch)
- `src/help/components/codeBlock.tsx` (Neue Datei: Formatierter Code-Block mit Sprach-Badge und Kopier-Button inkl. Feedback)
- `src/help/plugins/pluginRegistry.ts` (Neue Datei: Erweiterbare Registry für Fenced-Code-Plugins wie `mermaid`, `circuit-symbol`, `circuit-sandbox`, `truth-table-playground` inkl. Parameter-Parser)
- `src/help/plugins/mermaidPlugin.tsx` (Neue Datei: Lazy-Plugin mit dynamischem `import("mermaid")`, Dark-Theme-Konfiguration und Fehler-Fallback auf Quelltext)
- `src/test/pluginRegistry.test.ts` (Neue Datei: Unit-Tests für Plugin-Auflösung, Parameter-Parsing und unbekannte Plugin-Fallbacks)

## Aufgaben
- `MarkdownRenderer` mit `react-markdown`, `remark-gfm` (Tabellen, Checklisten, Durchstreichen, Autolinks) und `rehype-slug` (stabile Anker-IDs für Deep-Links) aufbauen; relative interne Markdown-Links sauber auf Hash-Deep-Links abbilden.
- Überschriften mit klickbarem Anker-Symbol zum Kopieren/Springen von Deep-Links sowie `CodeBlock` mit Kopier-Button implementieren.
- Erweiterbare `MarkdownPluginRegistry` für Fenced-Code-Sprachen schaffen, die Block-Parameter (`key: value` / YAML-ähnlich) strukturiert parst und an registrierte React-Komponenten übergibt (vorbereitet für `US-035` und `US-037`).
- `MermaidPlugin` über dynamisches `import("mermaid")` einbinden, sodass `mermaid` als eigener Lazy-Chunk erst beim Rendern eines Diagramms geladen wird; fehlerhafte Diagramme zeigen eine verständliche Diagnose + Quelltext.
- Fließtext (`p`, `ul`, `ol`, `blockquote`) im `MarkdownRenderer` auf ein angenehmes Lesemaß (`max-width: 72ch`–`75ch`) begrenzen, während Tabellen, Code-Blöcke, Mermaid-Diagramme und interaktive Plugins (`circuit-sandbox`, `truth-table-playground`) volle 100 % der breiteren Artikel-Spalte (`max-width: 72rem`) nutzen dürfen.

## Testkriterien
- Typecheck (`yarn errorcheck`), Linter (`yarn lint`) und Dokumentations-Linter (`yarn lint-docs`) laufen fehlerfrei durch.
- Automatisierte Unit-Tests (`yarn test`) sowie Production Builds (`yarn build` und `yarn build:pages`) laufen fehlerfrei durch; `mermaid` liegt in einem separaten Lazy-Chunk.
