# Streamable-HTTP-MCP & BYO SideCar

Über das [Model Context Protocol (MCP)](../reference/glossary.md#mcp) verbindest du KI-Assistenten wie Claude Code, Cursor, VS Code oder Antigravity direkt mit **Logic Circuit Web**. Die KI kann Schaltungen auslesen, verdrahten, auf Fehler prüfen, simulieren und Screenshots anfordern – während jede Änderung sauber in deiner lokalen Undo-History (`Strg+Z`) landet.

## Architektur: Frontend als Source of Truth {#architecture}

Schaltungsmodell, Validierung und Simulations-Engine laufen vollständig im Browser. Der MCP-Server arbeitet deshalb als **zustandslose bidirektionale Bridge** mit **Streamable HTTP (`/mcp`)** als einheitlichem Transport – ohne separaten Stdio-CLI-Wrapper.

```mermaid
sequenceDiagram
  actor AI as "KI-Client (Claude / Cursor / VS Code / Antigravity)"
  participant MCP as "Streamable-HTTP MCP (/mcp)"
  participant WS as "Browser-WebSocket (/ws-mcp / HMR)"
  participant FE as "Frontend (CircuitContext & Simulation)"

  AI->>MCP: "POST /mcp (initialize / Mcp-Session-Id)"
  MCP-->>AI: "MCP-Handshake & Session-Header"
  AI->>MCP: "POST /mcp (tools/call)"
  MCP->>WS: "Bridge Request"
  WS->>FE: "Aktion im Browser ausführen (mit Undo)"
  FE-->>WS: "Bridge Response"
  WS-->>MCP: "JSON-RPC Result"
  MCP-->>AI: "Antwort (+ optional PNG)"
```

## Lokaler Dev-Modus (`yarn dev`) {#local-dev}

Wenn du Logic Circuit Web lokal mit dem Vite-Dev-Server (`yarn dev`) betreibst, hat der lokale Modus automatisch Vorrang:

- **Statusanzeige:** In der Statusleiste erscheint **MCP (Lokal)**.
- **Endpunkt:** `http://localhost:5173/mcp`.
- **Schutz & Komfort:** Das Dev-Plugin prüft `Host`- und `Origin`-Header strikt auf Loopback-Adressen (`localhost`, `127.0.0.1`, `[::1]`). Es ist weder ein `MCP_ACCESS_KEY` noch ein `set_remote_session`-Aufruf nötig.

## Remote-Betrieb & Self-Hosting (`BYO SideCar`) {#byo-sidecar}

Auf gehosteten oder rein statischen Deployments (z. B. **GitHub Pages**) gibt es keinen integrierten Backend-Server. Mit **Bring Your Own SideCar (BYO SideCar)** startest du deinen eigenen schlanken Node-22-Sidecar lokal auf `http://localhost:3001` oder auf einem eigenen Server.

### Sidecar herunterladen

- Öffne im Hauptmenü *Hilfe → Download SideCar...*.
- Klicke auf **Sidecar-Paket herunterladen (`logic-circuit-sidecar-v<version>.zip`)**.
- Das Archiv enthält alle Server-Dateien (`server/`), `Dockerfile`, `docker-compose.yml`, `.env.example`, `start.sh`, `start.bat` sowie `README.md`.

### Sidecar starten (Node.js 22+ oder Docker)

**Variante A – Direkt mit Node.js 22+ (ohne `npm install`):**

```bash
# ZIP entpacken, optional .env aus .env.example anlegen und starten:
./start.sh
# Unter Windows:
start.bat
```

Intern startet das Skript `node --experimental-strip-types server/standaloneServer.ts` auf Port `3001`.

**Variante B – Mit Docker / Docker Compose:**

```bash
docker compose up -d
```

Der Container läuft als Non-Root-Benutzer (`node`) mit Read-Only-Dateisystem und prüft seine Gesundheit über `GET /healthz`.

### GitHub-Pages-CORS, Sicherheit & Umgebungsvariablen

Kopiere `.env.example` nach `.env` und passe bei Bedarf folgende Variablen an:

| Variable | Bedeutung | Beispiel / Hinweis |
| :--- | :--- | :--- |
| `PORT` / `MCP_PORT` | HTTP- & WebSocket-Port | `3001` (Standard) |
| `MCP_ACCESS_KEY` | Bearer-Secret für `/mcp` & `/ws-mcp` | Frei wählbares Secret für geschützte Server |
| `COLLAB_ACCESS_KEY` | Secret zum Starten von Collab-Host-Sessions | Optional für `/ws-collab` |
| `MCP_ALLOWED_ORIGINS` | Erlaubte Browser-Origins (CORS & WS) | `https://afe-gmdg.github.io` (für GitHub Pages) |
| `COLLAB_ALLOWED_ORIGINS` | Origin-Whitelist für WebRTC-Signaling | Fallback auf `MCP_ALLOWED_ORIGINS` |
| `RATE_LIMIT_HTTP_PER_MIN` | HTTP-Rate-Limit auf `/mcp` | `60` (`0` = deaktiviert) |
| `PRIVACY_*` | Verantwortlicher / Hosting-Hinweis | Für `GET /__mcp/privacy` |

Für öffentliche Domains terminierst du TLS über einen HTTPS-Reverse-Proxy (eine Vorlage liegt im Repository unter `deploy/Caddyfile.example`).

### BYO SideCar im Browser konfigurieren

- Öffne *Hilfe → BYO SideCar...* (oder im *MCP*-Popover der Statusleiste auf **Einstellungen…**).
- Hinterlege die **Sidecar-Basis-URL** (z. B. `http://localhost:3001` oder `https://circuit.example.com`) sowie optional deine lokalen Zugangsschlüssel (`MCP_ACCESS_KEY`, `COLLAB_ACCESS_KEY`).
- **Mixed-Content-Regel:** Auf einer HTTPS-Seite wie GitHub Pages ist `http://localhost:3001` (bzw. `http://127.0.0.1:3001`) über *Private Network Access* ausdrücklich erlaubt. Entfernte Sidecars auf fremden Domains müssen unter HTTPS zwingend über `https://...` erreichbar sein.
- **Versionsabgleich:** Das UI prüft `serverVersion` über `/__mcp/status`. Ist der Sidecar älter als die App, erscheint ein Update-Hinweis mit direktem Sprung zu *Download SideCar...*.

### Verbinden, Multi-Tab & Session-Pairing

- Klicke in der Statusleiste auf **MCP: Aus** und wähle **Verbinden**.
- **Multi-Tab per [SharedWorker](../reference/glossary.md#shared-worker):** Mehrere offene Tabs derselben Origin teilen sich eine einzige WebSocket-Verbindung. Über **Diesen Tab für MCP aktivieren** legst du fest, welchen Tab die KI steuert.
- **Chat-Prompt & `set_remote_session`:** Im Popover erscheint eine flüchtige `sessionId` samt Kopier-Button (*„Nutze für Logic Circuit Anfragen folgende SessionID: ...“*). Kopiere diesen Satz in deinen KI-Chat – die KI ruft einmalig `set_remote_session` auf, ohne dass die ID in Konfigurationsdateien gespeichert werden muss.

## Zusammenspiel mit WebRTC-Kollaboration {#mcp-and-collab}

Während einer aktiven [WebRTC-Kollaborations-Session](./webrtc-collaboration.md) ist MCP ausschließlich dem **Host** vorbehalten (bei Kollaborateuren und Gästen wird die MCP-Verbindung gesperrt). Mutierende KI-Werkzeuge respektieren aktive Fremd-Soft-Locks und synchronisieren Änderungen mit eigenem KI-Highlight an alle Teilnehmer.

## Datenschutz & Missbrauchsschutz {#privacy-and-security}

- **Kein Persistenz-Backbone:** Der Sidecar speichert keine Benutzerkonten, keine Schaltungen und keine Access-Logs auf Festplatte. Alle Sessions (`Mcp-Session-Id`), Reconnect-Tokens und Rate-Limit-Zähler liegen ausschließlich flüchtig im RAM.
- **Auth-First & Drosselung:** Gesetzte `MCP_ACCESS_KEY`-/`COLLAB_ACCESS_KEY`-Secrets werden vor jeder Session-Allokation geprüft; wiederholte Fehlversuche (`401`) lösen temporäre `429`-Drosselungen aus.

## Konfigurations-Snippets für KI-Clients {#client-configs}

Alle Clients verbinden sich direkt per HTTP(S) gegen `/mcp`. Bei gesetztem `MCP_ACCESS_KEY` ergänzt du den `Authorization: Bearer <dein-access-key>`-Header.

### Claude Code

**Lokal (`yarn dev`):**

```bash
claude mcp add --transport http logic-circuit http://localhost:5173/mcp
```

**Remote / Sidecar (mit optionalem Access Key):**

```bash
claude mcp add --transport http logic-circuit-remote http://localhost:3001/mcp \
  --header "Authorization: Bearer <dein-access-key>"
```

Alternativ als projektbezogene `.mcp.json`:

```json
{
  "mcpServers": {
    "logic-circuit": {
      "type": "http",
      "url": "http://localhost:3001/mcp",
      "headers": {
        "Authorization": "Bearer <dein-access-key>"
      }
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

**Lokal (`yarn dev`):**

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
        "Authorization": "Bearer <dein-access-key>"
      }
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

**Lokal (`yarn dev`):**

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
        "Authorization": "Bearer <dein-access-key>"
      }
    }
  }
}
```

### Antigravity (`mcp_config.json`)

Unter *Hilfe → BYO SideCar... → IDE-Config anzeigen* generiert Logic Circuit Web direkt das passende JSON für deine aktuelle Sidecar-URL:

**Lokal (`yarn dev`):**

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
        "Authorization": "Bearer <dein-access-key>"
      }
    }
  }
}
```
