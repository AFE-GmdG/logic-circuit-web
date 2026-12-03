# US-038: Handbuch – WebRTC-Kollaboration, Streamable-HTTP-MCP & KI-Workflows

[← Zurück zum Scrum-Board](../scrum-board.md)

**Status:** Abgeschlossen  
**Ziel-Release:** 1.3.4  
**Priorität:** Mittel  

## Beschreibung
Als Anwender möchte ich eine aktuelle Anleitung für WebRTC-Echtzeit-Kollaboration, lokale und gehostete MCP-Anbindung (Streamable HTTP & BYO-Sidecar) sowie erprobte KI-Prompt-Workflows direkt im Benutzerhandbuch finden.

## Akzeptanzkriterien
- **WebRTC-Echtzeit-Kollaboration (DE/EN):**
  - Dokumentation auf Stand `1.2.2` / `1.3.3` (Funktionsstand unverändert, da `US-033` noch im Backlog): Session starten & beitreten per 5-Minuten-Hash-Link, Rollenmodell (*Host*, *Kollaborateur*, *Gast*), Namensmoderation, „Hand heben“, Host-Handover, Soft-Locks, Live-Präsenz/Cursor/Folgen, seiteneffektfreie lokale Snapshot-Simulation mit Delta-Nachzug sowie Datenschutz-/STUN-/Sidecar-Hinweise.
- **Streamable-HTTP-MCP & Self-Hosting (DE/EN):**
  - Schritt-für-Schritt-Einrichtung für lokale MCP-Nutzung (Vite-Dev-Server `/mcp`) sowie Remote-Nutzung über den zustandslosen Node-22-Sidecar (`BYO SideCar`, Sidecar-ZIP-Download im Hauptmenü, Custom-Sidecar-Opt-in, Access-Key, GitHub-Pages-CORS) inklusive kopierbarer Konfigurations-Snippets für Claude Code, Cursor, VS Code und Antigravity.
- **MCP-Tool-Referenz & KI-Prompt-Beispiele (DE/EN):**
  - Übersicht der verfügbaren MCP-Tools sowie praxiserprobte Prompt- und Workflow-Beispiele (Schaltungen erstellen, auf Verdrahtungsfehler prüfen, testen, erklären und optimieren).

## Zugeordnete Tasks
- ✅ T-125: Handbuchkapitel WebRTC-Echtzeit-Kollaboration (DE/EN)
- ✅ T-126: Handbuchkapitel Streamable-HTTP-MCP & BYO SideCar (DE/EN)
- ✅ T-127: MCP-Tool-Referenz, KI-Workflows, Querverweise & Kontexthilfe
