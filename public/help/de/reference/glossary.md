# Glossar & Fachbegriffe

Kurze Einordnung der zentralen Web-Technologien und Protokolle, auf denen **Logic Circuit Web** aufbaut.

## BYO SideCar (Bring Your Own SideCar) {#byo-sidecar}

Ein eigenständiger, datenbankfreier Node-22-Begleitserver (`logic-circuit-sidecar.zip`), der Streamable-HTTP-MCP (`/mcp`) und WebRTC-Signaling (`/ws-collab`) für statische Deployments (z. B. GitHub Pages) oder eigenes Self-Hosting bereitstellt. → [Anleitung: Streamable-HTTP-MCP & BYO SideCar](../collaboration/mcp-and-sidecar.md)

## File System Access API {#file-system-access-api}

Eine Browser-Schnittstelle, mit der Webanwendungen nach ausdrücklicher Freigabe durch den Nutzer direkt auf lokale Dateien und Verzeichnisse lesen und schreiben können – ohne Cloud-Upload. Logic Circuit Web nutzt sie für das direkte Öffnen und Speichern von Schaltungsprojekten auf dem eigenen Rechner.

- [MDN Web Docs: File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API)

## HDL (Hardware Description Language) {#hdl}

Hardwarebeschreibungssprachen wie **Verilog/SystemVerilog**, **VHDL** und **Nand2Tetris HDL** beschreiben digitale Schaltungen textuell statt grafisch. Logic Circuit Web kann Schaltungen samt Testbenches direkt in diese Formate exportieren.

## Model Context Protocol (MCP) {#mcp}

Ein offenes Protokoll zur standardisierten Anbindung externer Werkzeuge, Datenquellen und Anwendungen an KI-Modelle und Entwicklungs-Clients. Über den integrierten Streamable-HTTP-Endpunkt (`/mcp`) können externe Clients direkt mit Schaltungen und Simulationen interagieren. → [Anleitung: Streamable-HTTP-MCP & BYO SideCar](../collaboration/mcp-and-sidecar.md) · [MCP-Tool-Referenz](../collaboration/mcp-tools-and-prompts.md)

- [Offizielle MCP-Dokumentation & Spezifikation](https://modelcontextprotocol.io/)

## STUN / ICE {#stun-ice}

Netzwerkprotokolle (*Session Traversal Utilities for NAT* / *Interactive Connectivity Establishment*), mit deren Hilfe zwei Webbrowser ihre öffentlichen IP-Kandidaten ermitteln, um direkte Peer-to-Peer-[WebRTC](#webrtc)-Verbindungen durch Router und Firewalls hindurch aufzubauen.

## Tri-State (`Z`) {#tri-state}

Ein dritter Leitungszustand neben `0` (Low) und `1` (High): Ein hochohmiger Ausgang (`Z` bzw. *Off*) treibt die Leitung nicht aktiv, sodass mehrere Tri-State-Treiber denselben Bus teilen können (sofern jeweils höchstens einer aktiv ist).

## Web Worker {#web-worker}

Ein separater Hintergrund-Thread im Browser, der JavaScript- oder WebAssembly-Code entkoppelt von der Benutzeroberfläche ausführt. Die gesamte Simulations-Engine sowie die Auswertung der Wahrheitstabelle laufen in einem Web Worker, damit der Editor auch bei hohen Taktraten flüssig bedienbar bleibt.

- [MDN Web Docs: Web Workers API](https://developer.mozilla.org/de/docs/Web/API/Web_Workers_API)
- [Wikipedia: Web Worker](https://de.wikipedia.org/wiki/Web_Worker)

### Shared Web Worker {#shared-worker}

Eine Variante des Web Workers, auf die mehrere Browser-Tabs, Iframes oder Fenster desselben Ursprungs (`Origin`) gemeinsam zugreifen können. Damit lassen sich Zustand oder Hintergrundaufgaben über mehrere geöffnete Ansichten hinweg teilen.

- [MDN Web Docs: SharedWorker](https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker)

## WebRTC {#webrtc}

Ein offener Standard für die direkte Echtzeit-Kommunikation (Peer-to-Peer) zwischen Webbrowsern. **Logic Circuit Web** nutzt WebRTC-Datenkanäle, um Schaltungsänderungen in gemeinsamen Live-Sitzungen direkt zwischen den Teilnehmern zu synchronisieren. → [Anleitung: WebRTC-Echtzeit-Kollaboration](../collaboration/webrtc-collaboration.md)

- [MDN Web Docs: WebRTC API](https://developer.mozilla.org/de/docs/Web/API/WebRTC_API)
- [Wikipedia: WebRTC](https://de.wikipedia.org/wiki/WebRTC)
