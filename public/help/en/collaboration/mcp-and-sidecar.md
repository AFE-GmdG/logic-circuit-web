# Streamable HTTP MCP & BYO SideCar

Using the [Model Context Protocol (MCP)](../reference/glossary.md#mcp), you can connect AI assistants such as Claude Code, Cursor, VS Code, or Antigravity directly to **Logic Circuit Web**. The AI can inspect circuits, wire components, validate designs, run simulations, and capture screenshots—while every edit stays cleanly recorded in your local undo history (`Ctrl+Z`).

## Architecture: Frontend as Source of Truth {#architecture}

The circuit model, validation rules, and simulation engine run completely in the browser. The MCP server therefore operates as a **stateless bidirectional bridge** over **Streamable HTTP (`/mcp`)** with no separate stdio CLI wrapper required.

```mermaid
sequenceDiagram
  actor AI as "AI Client (Claude / Cursor / VS Code / Antigravity)"
  participant MCP as "Streamable HTTP MCP (/mcp)"
  participant WS as "Browser WebSocket (/ws-mcp / HMR)"
  participant FE as "Frontend (CircuitContext & Simulation)"

  AI->>MCP: "POST /mcp (initialize / Mcp-Session-Id)"
  MCP-->>AI: "MCP handshake & session header"
  AI->>MCP: "POST /mcp (tools/call)"
  MCP->>WS: "Bridge request"
  WS->>FE: "Execute action in browser (with Undo)"
  FE-->>WS: "Bridge response"
  WS-->>MCP: "JSON-RPC result"
  MCP-->>AI: "Response (+ optional PNG)"
```

## Local Development Mode (`yarn dev`) {#local-dev}

When running Logic Circuit Web locally with the Vite dev server (`yarn dev`), local mode automatically takes precedence:

- **Status indicator:** The status bar shows **MCP (Local)**.
- **Endpoint:** `http://localhost:5173/mcp`.
- **Security & convenience:** The dev plugin enforces loopback `Host` and `Origin` headers (`localhost`, `127.0.0.1`, `[::1]`). Neither an `MCP_ACCESS_KEY` nor a `set_remote_session` call is required.

## Remote Mode & Self-Hosting (`BYO SideCar`) {#byo-sidecar}

Static deployments such as **GitHub Pages** do not ship with a built-in backend server. With **Bring Your Own SideCar (BYO SideCar)**, you can run your own lightweight Node 22 sidecar locally on `http://localhost:3001` or host it on your own server.

### Downloading the Sidecar Package

- Open *Help → Download SideCar...* in the main menu.
- Click **Download Sidecar Package (`logic-circuit-sidecar-v<version>.zip`)**.
- The archive bundles all server files (`server/`), `Dockerfile`, `docker-compose.yml`, `.env.example`, `start.sh`, `start.bat`, and `README.md`.

### Starting the Sidecar (Node.js 22+ or Docker)

**Option A – Directly with Node.js 22+ (zero `npm install`):**

```bash
# Extract the ZIP, optionally create .env from .env.example, and run:
./start.sh
# On Windows:
start.bat
```

Under the hood, the script launches `node --experimental-strip-types server/standaloneServer.ts` on port `3001`.

**Option B – With Docker / Docker Compose:**

```bash
docker compose up -d
```

The container runs as a non-root user (`node`) with a read-only root filesystem and exposes a health check at `GET /healthz`.

### GitHub Pages CORS, Security & Environment Variables

Copy `.env.example` to `.env` and adjust the settings you need:

| Variable | Purpose | Example / Note |
| :--- | :--- | :--- |
| `PORT` / `MCP_PORT` | HTTP & WebSocket port | `3001` (default) |
| `MCP_ACCESS_KEY` | Bearer secret for `/mcp` & `/ws-mcp` | Recommended for hosted/shared servers |
| `COLLAB_ACCESS_KEY` | Secret for starting collab host sessions | Optional for `/ws-collab` |
| `MCP_ALLOWED_ORIGINS` | Allowed browser origins (CORS & WS) | `https://afe-gmdg.github.io` (for GitHub Pages) |
| `COLLAB_ALLOWED_ORIGINS` | Origin allowlist for WebRTC signaling | Falls back to `MCP_ALLOWED_ORIGINS` |
| `RATE_LIMIT_HTTP_PER_MIN` | HTTP rate limit on `/mcp` | `60` (`0` = disabled) |
| `PRIVACY_*` | Controller & hosting details | Returned by `GET /__mcp/privacy` |

For public domains, terminate TLS behind an HTTPS reverse proxy (see `deploy/Caddyfile.example` in the repository).

### Configuring BYO SideCar in the Browser

- Open *Help → BYO SideCar...* (or click **Settings…** in the status bar **MCP** popover).
- Enter your **Sidecar Base URL** (e.g. `http://localhost:3001` or `https://circuit.example.com`) and optionally store your local access keys (`MCP_ACCESS_KEY`, `COLLAB_ACCESS_KEY`).
- **Mixed-content rule:** On an HTTPS origin such as GitHub Pages, `http://localhost:3001` (or `http://127.0.0.1:3001`) is explicitly allowed via *Private Network Access*. Remote sidecars on other domains must use `https://...` when accessed from an HTTPS page.
- **Version check:** The UI checks `serverVersion` via `/__mcp/status` and shows an update notice with a direct link to *Download SideCar...* if the sidecar is outdated.

### Connecting, Multi-Tab & Session Pairing

- Click **MCP: Off** in the status bar and press **Connect**.
- **Multi-tab via [SharedWorker](../reference/glossary.md#shared-worker):** Multiple open tabs on the same origin share a single WebSocket connection. Click **Activate this tab for MCP** to choose which tab the AI controls.
- **Chat prompt & `set_remote_session`:** The popover generates an ephemeral `sessionId` with a copy button (*“Use the following SessionID for Logic Circuit requests: ...”*). Paste this prompt into your AI chat—the AI calls `set_remote_session` once without storing any session ID in config files.

## Interaction with WebRTC Collaboration {#mcp-and-collab}

During an active [WebRTC collaboration session](./webrtc-collaboration.md), MCP access is exclusively reserved for the **Host** (collaborators and guests cannot connect MCP). Mutating AI calls respect active soft locks held by other participants and broadcast edits with a dedicated AI highlight.

## Privacy & Abuse Protection {#privacy-and-security}

- **Zero disk persistence:** The sidecar stores no user accounts, circuits, or access logs on disk. Sessions (`Mcp-Session-Id`), reconnect tokens, and rate-limit counters live exclusively in RAM.
- **Auth-first & throttling:** Configured `MCP_ACCESS_KEY` / `COLLAB_ACCESS_KEY` secrets are verified before allocating session state; repeated `401` failures trigger temporary `429` rate limits.

## Client Configuration Snippets {#client-configs}

All clients connect directly over HTTP(S) to `/mcp`. If `MCP_ACCESS_KEY` is configured on the server, include the `Authorization: Bearer <your-access-key>` header.

### Claude Code

**Local (`yarn dev`):**

```bash
claude mcp add --transport http logic-circuit http://localhost:5173/mcp
```

**Remote / Sidecar (with optional access key):**

```bash
claude mcp add --transport http logic-circuit-remote http://localhost:3001/mcp \
  --header "Authorization: Bearer <your-access-key>"
```

Or in a project-level `.mcp.json`:

```json
{
  "mcpServers": {
    "logic-circuit": {
      "type": "http",
      "url": "http://localhost:3001/mcp",
      "headers": {
        "Authorization": "Bearer <your-access-key>"
      }
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

**Local (`yarn dev`):**

```json
{
  "mcpServers": {
    "logic-circuit": {
      "url": "http://localhost:5173/mcp"
    }
  }
}
```

**Remote / Sidecar:**

```json
{
  "mcpServers": {
    "logic-circuit-remote": {
      "url": "https://circuit.example.com/mcp",
      "headers": {
        "Authorization": "Bearer <your-access-key>"
      }
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

**Local (`yarn dev`):**

```json
{
  "servers": {
    "logic-circuit": {
      "type": "http",
      "url": "http://localhost:5173/mcp"
    }
  }
}
```

**Remote / Sidecar:**

```json
{
  "servers": {
    "logic-circuit-remote": {
      "type": "http",
      "url": "https://circuit.example.com/mcp",
      "headers": {
        "Authorization": "Bearer <your-access-key>"
      }
    }
  }
}
```

### Antigravity (`mcp_config.json`)

Under *Help → BYO SideCar... → Show IDE Config*, Logic Circuit Web generates the ready-to-copy JSON for your configured sidecar URL:

**Local (`yarn dev`):**

```json
{
  "mcpServers": {
    "logic-circuit": {
      "url": "http://localhost:5173/mcp"
    }
  }
}
```

**Remote / Sidecar:**

```json
{
  "mcpServers": {
    "logic-circuit": {
      "url": "http://localhost:3001/mcp",
      "headers": {
        "Authorization": "Bearer <your-access-key>"
      }
    }
  }
}
```
