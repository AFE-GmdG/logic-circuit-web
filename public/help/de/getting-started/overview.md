# Logic Circuit Web – Online-Hilfe

Willkommen im Benutzerhandbuch von [**Logic Circuit Web**](https://github.com/AFE-GmdG/logic-circuit-web).

Diese Online-Hilfe wird vollständig statisch aus Markdown-Dateien geladen und unterstützt direktes Deep-Linking, clientseitige Volltextsuche sowie Live-Umschaltung zwischen Deutsch und Englisch.

## Kernfunktionen im Überblick

| Bereich | Beschreibung | Einstieg |
| :--- | :--- | :--- |
| **Schematics-Editor** | Zoom- und panbares Raster, Auto-Routing, Rubberbanding, Subschaltungen | [Schnellstart](./quickstart.md) |
| **[WebWorker](../reference/glossary.md#web-worker)-Simulation** | Ereignisgesteuerte Dreiwert-Logik (`0`, `1`, `Z`), Einzelschritt & Max-FPS | `F10` / Statusleiste |
| **Analyse & Export** | Wahrheitstabelle (`Strg+T`), Oszilloskop (`Strg+O`), Verilog/VHDL/N2T | Hauptmenü |
| **Kollaboration & [MCP](../reference/glossary.md#mcp)** | [WebRTC](../reference/glossary.md#webrtc)-Sessions mit 5-Minuten-Links & Streamable HTTP (`/mcp`) | [Kollaboration](../collaboration/webrtc-collaboration.md) · [MCP & SideCar](../collaboration/mcp-and-sidecar.md) |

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
- Technische Hintergründe zu Browser-APIs und Schnittstellen sind in [Glossar & Fachbegriffe](../reference/glossary.md) zusammengefasst.
