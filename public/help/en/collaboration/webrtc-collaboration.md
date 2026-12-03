# WebRTC Real-Time Collaboration

Built-in [WebRTC](../reference/glossary.md#webrtc) collaboration lets you work on digital circuits together directly in the browser using peer-to-peer data channels—with no user accounts, no lobby, and no server-side project persistence.

> **Sidecar note:** Establishing connections (signaling) requires a running sidecar server. On static deployments such as GitHub Pages, configure your sidecar URL once under *Help → BYO SideCar...* (see [Streamable HTTP MCP & BYO SideCar](./mcp-and-sidecar.md)).

> **Communication note:** Collaboration assumes active communication among participants via external tools (such as video conferencing, voice chat, or messaging) or in person (e.g., in a classroom). **Logic Circuit Web** intentionally does not provide any built-in communication features (no webcam, microphone, or chat).

## Architecture & Core Concept {#architecture}

During a collaboration session, the **Host** maintains the authoritative project state. Once connected, circuit edits, soft locks, and presence updates flow directly between browsers over WebRTC data channels. The ephemeral in-memory signaling relay (`/ws-collab`) only brokers the initial handshake and short-lived invite tokens.

```mermaid
flowchart LR
  Host["Host Browser (Authoritative State)"] <-->|"WebRTC DataChannel (P2P)"| PeerA["Collaborator (P2P)"]
  Host <-->|"WebRTC DataChannel (P2P)"| PeerB["Guest (Read-Only)"]
  Host -.->|"Signaling & 5-min tokens (/ws-collab)"| Relay["In-Memory Signaling Relay"]
  PeerA -.->|"ICE / SDP Handshake"| Relay
  PeerB -.->|"ICE / SDP Handshake"| Relay
```

## Starting & Joining via 5-Minute Link {#start-and-join}

### Starting a Session as Host

- Open *File / Project → Start Collaboration Session...* in the main menu.
- Enter your **Display name** (required, 1–64 characters).
- Optionally review the **WebRTC & GDPR Privacy Notice** or open *Privacy Details (GDPR)...*.
- Click **Start Session**. Once started, the floating **Participants** panel opens automatically.

### Creating & Sharing Invite Links

Inside the Participants panel, you can generate role-bound invite links that remain valid for **5 minutes**:

- **Invite as Guest** or **Invite as Collaborator** creates a time-limited hash invite link.
- Click **Copy link** to place the URL on your clipboard.
- Use **Regenerate** or **Revoke** at any time to rotate or invalidate active invite links.
- **`localhost` warning:** If your configured sidecar URL points to `localhost` (loopback), a warning is shown because remote participants cannot reach that address.

### Joining a Session

- **Via invite URL:** Opening a 5-minute hash link directly in the browser detects the token automatically and opens the join dialog (*Valid invite link detected*).
- **Manually via menu:** Choose *File / Project → Join via Invite Link...* and paste the invite link or token.
- Verify your display name, acknowledge the privacy notice, and join the session.

## Role Model: Host, Collaborator & Guest {#roles}

| Capability / Permission | Host | Collaborator | Guest |
| :--- | :---: | :---: | :---: |
| Edit shared project circuits | Yes | Yes | No (*Read-Only*) |
| Edit your own local [Circuit Library](../editor/library.md) | Yes | Yes | Yes (local) |
| Load, import, or replace project | Yes | No | No |
| Create & revoke invite links | Yes | No | No |
| Moderate participants (role, name, kick) | Yes | No | No |
| Use Remote [MCP](../reference/glossary.md#mcp) | Yes (exclusive) | No | No |
| Run local snapshot simulation (`F5` / `F10`) | Yes | Yes | Yes |

In **Read-Only Mode (Guest)**, shared project circuits are read-only, while your own local circuit library remains freely editable.

## Participants Panel, Name Moderation & “Raise Hand” {#participants-and-moderation}

Toggle the floating Participants panel anytime via *File / Project → Show Participants Panel*.

- **Display name & moderation:** As long as your name is not locked, you can update it under **Display name** and click **Apply**. The host can edit any participant's display name via **Name** and enable **Name lock (bad-word protection)**—locked participants show a **Locked** badge and cannot change their own name.
- **“Raise Hand”:** Any participant can click **Raise Hand** / **Lower Hand** to signal a question or request a role change. The header displays the raised-hand count, and the host can lower individual hands via **Lower hand**.
- **Role changes & removal:** The host can promote or demote participants directly in the panel (**Make Collaborator** / **Make Guest**) or remove them via **Kick**.

## Host Handover (Transfer Host) {#host-handover}

The host can transfer full session ownership to any connected participant via **Transfer Host**—including to a **Guest** (a dedicated warning is shown in that case).

A brief *quiesce* phase (*Host handover in progress*) pauses edits during the transfer, with the following effects:

- The previous host is automatically demoted to **Collaborator**.
- Any active Remote MCP connection held by the previous host is disconnected; MCP access is immediately exclusive to the new host.
- Existing roles, display names, name locks, and raised hands of all participants are preserved.

## Synchronization, Soft Locks & Per-User Undo/Redo {#sync-and-locks}

- **Host-authoritative revision engine:** Local edits appear immediately via *Optimistic UI* and are confirmed by the host with sequential revisions. Conflicting edits are cleanly rolled back to the host state. A **200-entry ring buffer** catches up missed deltas after brief disconnects. When the host loads a new project, a short freeze (*Host is loading a new circuit*) blocks concurrent edits.
- **Soft locks with TTL:** Actively editing an element or opening its Properties / Memory Inspector dialog places a timed **soft lock** in the participant's color. Other participants see the element as locked, and dialogs open in read-only mode (*Locked: This element is currently being edited by … Viewing in read-only mode.*).
- **Per-user Undo/Redo (`Ctrl+Z` / `Ctrl+Y`):** Each participant only undoes or redoes their own actions. If an undo/redo step conflicts with concurrent team changes (spatial collision, active lock, modified elements, or rewired topology), the step is blocked with a clear conflict message instead of overwriting someone else's work.

## Live Presence, Cursors & Following {#presence-and-follow}

- **Local color mapping:** Each participant is assigned a presence color. Use the color swatch in the Participants panel (or *Options → Collaboration*) to customize your local `Name → Color` mapping.
- **Live cursors & visibility filter:** Decoupled live cursors show where other participants are pointing and what they have selected without burdening circuit synchronization. Configure the **Cursor filter** and idle fade-out timeout under *Options → Collaboration*.
- **Palette presence & independent navigation:** Colored dots in the component palette show which circuit each participant is viewing, while everyone can navigate circuits and subcircuits independently.
- **Jump & Follow:** Click **Jump** to move once to a participant's active circuit and view. Click **Follow** to keep your viewport synced with theirs (shown by the *You are following …* banner with **Stop following**). Following is disabled while a local simulation is running.

## Side-Effect-Free Local Snapshot Simulation {#snapshot-simulation}

During a collaboration session, each participant runs simulations (`F5` / `F10`) on a **locally frozen snapshot** of the project:

- **No team side effects:** Button toggles, RAM contents, and clock frequency changes during simulation stay local and are never written back to the shared project.
- **Free inspection:** Navigate subcircuits freely inside the frozen snapshot and inspect signals with probes or the oscilloscope.
- **Background delta buffering:** While others keep editing, the status bar displays `Snapshot`, `Snapshot · +N` (buffered team updates), or `Snapshot · ↻` (pending reconnect resync).
- **Apply on stop:** Stopping the simulation (`Shift+F5`) or clicking **Stop & apply** in the notice banner automatically applies all buffered team updates (including any host project switch).

> **Outlook:** A shared host-authoritative live simulation for guests (allowing everyone to watch the same live simulation in sync) is planned for a future release.

## Privacy (GDPR), STUN & Sidecar Configuration {#privacy-and-stun}

- **GDPR & P2P networking:** To establish direct browser-to-browser connections, connected participants technically exchange IP addresses (ICE candidates) via [STUN](../reference/glossary.md#stun-ice). The signaling relay never stores circuits, chat, or lobby data; invite links and tokens exist only ephemerally in RAM. Full details are available anytime under *Help → Privacy (GDPR)...*.
- **STUN servers & cursor options:** Under *File / Project → Options… → Collaboration*, you can configure custom STUN server URLs as well as cursor visibility, idle timeout, and saved participant colors.
- **Sidecar & `COLLAB_ACCESS_KEY`:** Your signaling server base URL and optional `COLLAB_ACCESS_KEY` for protected host sessions are stored locally under *Help → BYO SideCar...*. For step-by-step self-hosting instructions, see [Streamable HTTP MCP & BYO SideCar](./mcp-and-sidecar.md).
