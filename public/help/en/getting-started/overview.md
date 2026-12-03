# Logic Circuit Web – Online Help

Welcome to the [**Logic Circuit Web**](https://github.com/AFE-GmdG/logic-circuit-web) user manual.

This online help is loaded statically from Markdown files and supports direct deep-linking, client-side full-text search, and live switching between German and English.

## Core Capabilities

| Area | Description | Entry Point |
| :--- | :--- | :--- |
| **Schematics Editor** | Zoomable & pannable grid, auto-routing, rubberbanding, subcircuits | [Quick Start](./quickstart.md) |
| **[WebWorker](../reference/glossary.md#web-worker) Simulation** | Event-driven 3-state logic (`0`, `1`, `Z`), single-step & max-FPS | `F10` / Status Bar |
| **Analysis & Export** | Truth Table (`Ctrl+T`), Oscilloscope (`Ctrl+O`), Verilog/VHDL/N2T | Main Menu |
| **Collaboration & [MCP](../reference/glossary.md#mcp)** | [WebRTC](../reference/glossary.md#webrtc) sessions with 5-minute links & Streamable HTTP (`/mcp`) | [Collaboration](../collaboration/webrtc-collaboration.md) · [MCP & SideCar](../collaboration/mcp-and-sidecar.md) |

## Help Architecture Flow

```mermaid
flowchart LR
  App["Logic Circuit Web (F1)"] -->|Hash Deep Link| Help["help.html"]
  Help -->|fetch| Manifest["manifest.json"]
  Help -->|fetch| Markdown["de / en Markdown"]
  Markdown -->|Plugin| Mermaid["Mermaid (Lazy Chunk)"]
```

### Next Chapters

- Continue with the [Quick Start](./quickstart.md) to build your first circuit.
- See all controls in the [Keyboard Shortcuts](../editor/shortcuts.md) reference.
- Technical background information regarding browser APIs and interfaces is summarized in [Glossary & Technical Terms](../reference/glossary.md).
