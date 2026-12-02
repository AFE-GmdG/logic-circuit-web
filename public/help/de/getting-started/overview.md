# Logic Circuit Web – Online-Hilfe

Willkommen im Benutzerhandbuch von **Logic Circuit Web**.

Diese Online-Hilfe wird vollständig statisch aus Markdown-Dateien geladen und unterstützt direktes Deep-Linking, clientseitige Volltextsuche sowie Live-Umschaltung zwischen Deutsch und Englisch.

## Kernfunktionen im Überblick

| Bereich | Beschreibung | Einstieg |
| :--- | :--- | :--- |
| **Schematics-Editor** | Zoom- und panbares Raster, Auto-Routing, Rubberbanding, Subschaltungen | [Schnellstart](./quickstart.md) |
| **WebWorker-Simulation** | Ereignisgesteuerte Dreiwert-Logik (`0`, `1`, `Z`), Einzelschritt & Max-FPS | `F10` / Statusleiste |
| **Analyse & Export** | Wahrheitstabelle (`Strg+T`), Oszilloskop (`Strg+O`), Verilog/VHDL/N2T | Hauptmenü |
| **Kollaboration & MCP** | WebRTC-Sessions mit 5-Minuten-Links & Streamable HTTP (`/mcp`) | Statusleiste |

## Architektur-Ablauf (Online-Hilfe)

```mermaid
flowchart LR
  App["Logic Circuit Web (F1)"] -->|Hash-Deep-Link| Help["help.html"]
  Help -->|fetch| Manifest["manifest.json"]
  Help -->|fetch| Markdown["de / en Markdown"]
  Markdown -->|Plugin| Mermaid["Mermaid (Lazy Chunk)"]
```

### Weiterführende Kapitel

- Direkt weiter mit dem [Schnellstart](./quickstart.md) für deine erste Schaltung.
- Alle Bedienkürzel findest du in der [Tastaturkürzel-Referenz](../editor/shortcuts.md).
