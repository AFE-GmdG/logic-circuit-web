# Glossary & Concepts

A brief overview of the core web technologies and protocols used by **Logic Circuit Web**.

## BYO SideCar (Bring Your Own SideCar) {#byo-sidecar}

A standalone, database-free Node 22 companion server (`logic-circuit-sidecar.zip`) providing Streamable HTTP MCP (`/mcp`) and WebRTC signaling (`/ws-collab`) for static deployments such as GitHub Pages or self-hosting. → [Guide: Streamable HTTP MCP & BYO SideCar](../collaboration/mcp-and-sidecar.md)

## File System Access API {#file-system-access-api}

A browser interface that allows web applications, once explicitly granted permission by the user, to read from and write directly to local files and directories without uploading data to a server. Logic Circuit Web uses it to open and save circuit projects locally on your machine.

- [MDN Web Docs: File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API)

## HDL (Hardware Description Language) {#hdl}

Hardware description languages such as **Verilog/SystemVerilog**, **VHDL**, and **Nand2Tetris HDL** describe digital circuits as text rather than schematics. Logic Circuit Web can export circuits together with testbenches directly to these formats.

## Model Context Protocol (MCP) {#mcp}

An open protocol for connecting external tools, data sources, and applications to AI models and development clients in a standardized way. Through the built-in Streamable HTTP endpoint (`/mcp`), external clients can inspect and interact with circuits and simulations. → [Guide: Streamable HTTP MCP & BYO SideCar](../collaboration/mcp-and-sidecar.md) · [MCP Tool Reference](../collaboration/mcp-tools-and-prompts.md)

- [Official MCP Documentation & Specification](https://modelcontextprotocol.io/)

## STUN / ICE {#stun-ice}

Networking protocols (*Session Traversal Utilities for NAT* / *Interactive Connectivity Establishment*) that allow two browsers to discover reachable address candidates and establish direct peer-to-peer [WebRTC](#webrtc) connections across NATs and firewalls.

## Tri-State (`Z`) {#tri-state}

A third signal state alongside `0` (Low) and `1` (High): a high-impedance output (`Z` or *Off*) does not actively drive the wire, allowing multiple tri-state drivers to share a common bus as long as at most one driver is enabled at a time.

## Web Worker {#web-worker}

A dedicated background thread in the browser that executes scripts independently of the main user interface thread. The simulation engine and truth-table evaluation run inside a Web Worker so the schematic editor remains responsive even at high simulation rates.

- [MDN Web Docs: Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [Wikipedia: Web worker](https://en.wikipedia.org/wiki/Web_worker)

### Shared Web Worker {#shared-worker}

A specialized Web Worker accessible from multiple browser tabs, iframes, or windows sharing the same origin, allowing state or background processing to be coordinated across open views.

- [MDN Web Docs: SharedWorker](https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker)

## WebRTC {#webrtc}

An open standard for direct peer-to-peer real-time communication between web browsers. **Logic Circuit Web** uses WebRTC data channels to synchronize circuit changes directly between participants during live collaborative sessions. → [Guide: WebRTC Real-Time Collaboration](../collaboration/webrtc-collaboration.md)

- [MDN Web Docs: WebRTC API](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [Wikipedia: WebRTC](https://en.wikipedia.org/wiki/WebRTC)
