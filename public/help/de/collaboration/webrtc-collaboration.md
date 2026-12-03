# WebRTC-Echtzeit-Kollaboration

Mit der integrierten [WebRTC](../reference/glossary.md#webrtc)-Kollaboration arbeitest du direkt im Browser gemeinsam mit anderen an digitalen Schaltungen – per Peer-to-Peer-Datenkanälen, ohne Benutzerkonten, ohne Lobby und ohne serverseitige Projekt-Speicherung.

> **Hinweis zum Sidecar:** Für den Verbindungsaufbau (Signaling) wird ein laufender Sidecar-Server benötigt. Auf rein statischen Deployments wie GitHub Pages konfigurierst du diesen einmalig unter *Hilfe → BYO SideCar...* (siehe [Streamable-HTTP-MCP & BYO SideCar](./mcp-and-sidecar.md)).

> **Hinweis zur Kommunikation:** Für die Zusammenarbeit wird eine aktive Kommunikation der Teilnehmer über externe Programme (z. B. Videokonferenz, Sprachchat oder Messenger) bzw. direkt vor Ort (z. B. im Klassenraum) vorausgesetzt. **Logic Circuit Web** stellt bewusst keine eigenen Kommunikationsfunktionen (weder Webcam noch Mikrofon oder Chat) bereit.

## Architektur & Grundprinzip {#architecture}

Während einer Kollaborations-Session hält der **Host** den autoritativen Projektzustand. Schaltungsänderungen, Soft-Locks und Präsenzdaten fließen nach dem Verbindungsaufbau direkt zwischen den Browsern über WebRTC-Datenkanäle. Das flüchtige In-Memory-Signaling-Relay (`/ws-collab`) vermittelt ausschließlich den initialen Handshake sowie zeitlich begrenzte Einladungstokens.

```mermaid
flowchart LR
  Host["Host-Browser (Autoritativer Zustand)"] <-->|"WebRTC DataChannel (P2P)"| PeerA["Kollaborateur (P2P)"]
  Host <-->|"WebRTC DataChannel (P2P)"| PeerB["Gast (Nur Lesen)"]
  Host -.->|"Signaling & 5-Min.-Tokens (/ws-collab)"| Relay["In-Memory Signaling-Relay"]
  PeerA -.->|"ICE / SDP Handshake"| Relay
  PeerB -.->|"ICE / SDP Handshake"| Relay
```

## Session starten & per 5-Minuten-Link beitreten {#start-and-join}

### Session als Host starten

- Öffne im Hauptmenü *Datei / Projekt → Kollaborations-Session starten...*.
- Gib deinen **Anzeigenamen** ein (Pflichtfeld, 1–64 Zeichen).
- Optional prüfst du den **WebRTC- & DSGVO-Datenschutzhinweis** oder öffnest *Datenschutz-Details (GDPR)...*.
- Klicke auf **Session starten**. Nach dem Aufbau öffnet sich automatisch das schwebende **Teilnehmer-Panel**.

### Einladungslinks erzeugen & teilen

Im Teilnehmer-Panel erzeugst du rollengebundene Einladungslinks, die jeweils **5 Minuten gültig** sind:

- **Einladen als Gast** oder **Einladen als Kollaborateur** erstellt einen Hash-Einladungslink mit begrenzter Gültigkeitsdauer.
- Über **Link kopieren** überträgst du die URL in die Zwischenablage.
- Mit **Neu erzeugen** oder **Widerrufen** erneuerst bzw. entziehst du bestehende Einladungslinks jederzeit.
- **Hinweis bei `localhost`:** Zeigt deine Sidecar-URL auf `localhost` (Loopback), erscheint eine Warnung – externe Teilnehmer können diese Adresse nicht erreichen.

### Einer Session beitreten

- **Direkt per Link:** Öffnest du einen erhaltenen 5-Minuten-Hash-Link im Browser, erkennt Logic Circuit Web das Token automatisch und öffnet den Beitritts-Dialog (*Gültiger Einladungslink erkannt*).
- **Manuell über das Menü:** Wähle *Datei / Projekt → Per Einladungslink beitreten...* und füge den Einladungslink oder das Token ein.
- Prüfe deinen Anzeigenamen, bestätige die Datenschutzhinweise und tritt der Session bei.

## Rollenmodell: Host, Kollaborateur & Gast {#roles}

| Fähigkeit / Recht | Host | Kollaborateur | Gast |
| :--- | :---: | :---: | :---: |
| Geteilte Projektschaltungen bearbeiten | Ja | Ja | Nein (*Nur Lesen*) |
| Eigene lokale [Schaltungs-Bibliothek](../editor/library.md) bearbeiten | Ja | Ja | Ja (lokal) |
| Projekt laden, importieren oder ersetzen | Ja | Nein | Nein |
| Einladungslinks erzeugen & widerrufen | Ja | Nein | Nein |
| Teilnehmer moderieren (Rolle, Name, Entfernen) | Ja | Nein | Nein |
| Remote-[MCP](../reference/glossary.md#mcp) nutzen | Ja (exklusiv) | Nein | Nein |
| Lokale Snapshot-Simulation starten (`F5` / `F10`) | Ja | Ja | Ja |

Im **Gastmodus (Nur Lesen)** sind geteilte Projektschaltungen schreibgeschützt. Deine eigene lokale Bibliothek kannst du dennoch uneingeschränkt öffnen und bearbeiten.

## Teilnehmer-Panel, Namensmoderation & „Hand heben“ {#participants-and-moderation}

Über *Datei / Projekt → Teilnehmer-Panel anzeigen* lässt sich das schwebende Teilnehmer-Panel jederzeit ein- oder ausblenden.

- **Anzeigename & Namensmoderation:** Solange dein Name nicht gesperrt ist, kannst du ihn im Panel unter **Anzeigename** selbst anpassen und mit **Übernehmen** speichern. Der Host kann über **Name** den Anzeigenamen jedes Teilnehmers ändern und optional die **Namenssperre (Bad-Word-Schutz)** aktivieren – gesperrte Teilnehmer tragen das Abzeichen **Gesperrt** und können ihren Namen nicht eigenmächtig ändern.
- **„Hand heben“:** Jeder Teilnehmer kann über **Hand heben** / **Hand senken** auf sich aufmerksam machen (z. B. für Wortmeldungen oder Rollenwünsche). Die Gesamtzahl gehobener Hände wird im Panel-Kopf angezeigt; der Host kann einzelne Hände über **Hand senken** wieder zurücksetzen.
- **Rollenwechsel & Entfernen:** Der Host kann Teilnehmer direkt im Panel über **Zu Kollaborateur** / **Zu Gast** hoch- oder herabstufen sowie über **Entfernen** aus der Session ausschließen.

## Host-Handover (Host übertragen) {#host-handover}

Der Host kann die volle Session-Verantwortung über **Host übertragen** an jeden verbundenen Teilnehmer übergeben – ausdrücklich auch an einen **Gast** (der Dialog zeigt in diesem Fall einen entsprechenden Warnhinweis).

Während der Übergabe greift kurzzeitig eine *Quiesce*-Phase (*Host-Wechsel läuft*), in der Änderungen pausiert sind. Anschließend gelten folgende Auswirkungen:

- Der bisherige Host wird automatisch in die Rolle **Kollaborateur** herabgestuft.
- Eine aktive Remote-MCP-Verbindung des bisherigen Hosts wird getrennt; die MCP-Schnittstelle steht ab sofort exklusiv dem neuen Host zur Verfügung.
- Bestehende Rollen, Anzeigenamen, Namenssperren und gehobene Hände aller Teilnehmer bleiben erhalten.

## Synchronisation, Soft-Locks & benutzerbezogenes Undo/Redo {#sync-and-locks}

- **Host-autoritative Revisions-Engine:** Lokale Änderungen erscheinen per *Optimistic UI* sofort auf dem Canvas und werden vom Host mit fortlaufender Revision bestätigt. Bei Kollisionen rollt der Client den widersprüchlichen Schritt sauber auf den Host-Zustand zurück. Bei kurzen Verbindungsaussetzern gleicht ein **200er-Ringpuffer** fehlende Deltas automatisch nach. Lädt der Host ein neues Projekt, sperrt ein kurzer Freeze (*Host lädt neue Schaltung*) parallele Eingaben.
- **Soft-Locks mit TTL:** Sobald ein Teilnehmer ein Element aktiv bearbeitet oder einen Eigenschaften-/Speicher-Dialog öffnet, erhält das Element einen zeitlich begrenzten **Soft-Lock** in der Farbe des Teilnehmers. Für andere Teilnehmer ist das Element vorübergehend gesperrt; geöffnete Dialoge zeigen den Hinweis *Gesperrt: Dieses Element wird gerade von … bearbeitet. Ansicht im Nur-Lesen-Modus.*
- **Benutzerbezogenes Undo/Redo (`Strg+Z` / `Strg+Y`):** Jeder Teilnehmer macht ausschließlich seine eigenen Arbeitsschritte rückgängig. Kollidiert ein Undo/Redo-Schritt mit zwischenzeitlichen Änderungen anderer Teilnehmer (Positionskollision, aktiver Fremd-Lock, veränderte Elemente oder umverdrahtete Leitungen), wird der Schritt blockiert und eine präzise Konfliktmeldung angezeigt, statt fremde Arbeit zu überschreiben.

## Live-Präsenz, Cursor & Folgen {#presence-and-follow}

- **Lokale Farbzuordnung:** Jedem Teilnehmer wird automatisch eine eigene Präsenzfarbe zugewiesen. Über das Farbfeld im Teilnehmer-Panel (und unter *Optionen → Kollaboration*) passt du die lokale `Name → Farbe`-Zuordnung individuell an.
- **Live-Cursor & Sichtbarkeits-Filter:** Entkoppelte Live-Cursor zeigen Position und aktive Auswahl anderer Teilnehmer auf demselben Schaltplan, ohne die eigentliche Schaltungs-Synchronisation zu belasten. Unter *Optionen → Kollaboration* konfigurierst du den **Cursor-Filter** sowie die Inaktivitäts-Ausblendung.
- **Paletten-Präsenz & unabhängige Navigation:** Kleine Farbpunkte in der Bauteil-Palette zeigen, welche Schaltung ein Teilnehmer gerade ansieht. Jeder Teilnehmer navigiert frei durch Schaltungen und Subschaltungen.
- **Springen & Folgen:** Mit **Springen** wechselst du einmalig in die Schaltung und Ansicht eines Teilnehmers. Mit **Folgen** bleibt dein Viewport dauerhaft an dessen Navigation gekoppelt (erkennbar am Banner *Du folgst …* mit **Folgen beenden**). Während einer laufenden lokalen Simulation ist *Folgen* deaktiviert.

## Lokale Snapshot-Simulation mit Delta-Nachzug {#snapshot-simulation}

Während einer Kollaborations-Session simuliert jeder Teilnehmer (`F5` / `F10`) auf einem **lokal eingefrorenen Snapshot** des Projekts:

- **Seiteneffektfrei für das Team:** Schaltvorgänge, RAM-Inhalte und Taktfrequenz-Änderungen während der Simulation bleiben lokal und werden nicht in die gemeinsame Session zurückgeschrieben.
- **Freie Inspektion:** Du kannst auch während der laufenden Snapshot-Simulation frei in Subschaltungen navigieren und Signale mit Sonden oder dem Oszilloskop prüfen.
- **Delta-Pufferung im Hintergrund:** Bearbeiten andere Teilnehmer das Projekt weiter, zeigt die Statusleiste dies über die Badges `Snapshot`, `Snapshot · +N` (gepufferte Team-Änderungen) oder `Snapshot · ↻` (ausstehender Reconnect-Resync) an.
- **Übernahme beim Stoppen:** Beendest du die Simulation (`Shift+F5`) oder klickst im Hinweisbanner auf **Simulation beenden & übernehmen**, werden alle gepufferten Team-Änderungen (inklusive eines eventuellen Host-Projektwechsels) automatisch angewendet.

> **Ausblick:** Eine gemeinsame, host-autoritative Live-Simulation für Gäste (bei der alle Teilnehmer synchron dieselbe laufende Simulation beobachten) ist für ein späteres Release geplant.

## Datenschutz (DSGVO), STUN & Sidecar-Konfiguration {#privacy-and-stun}

- **DSGVO & P2P-Technik:** Für direkte Browser-zu-Browser-Verbindungen tauschen verbundene Teilnehmer technisch bedingt IP-Adressen (ICE-Kandidaten) über [STUN](../reference/glossary.md#stun-ice) aus. Das Signaling-Relay speichert weder Schaltungen noch Chat- oder Lobby-Daten; Einladungslinks und Tokens liegen ausschließlich flüchtig im RAM. Details findest du jederzeit im Hauptmenü unter *Hilfe → Datenschutz (GDPR)...*.
- **STUN-Server & Cursor-Optionen:** Unter *Datei / Projekt → Optionen… → Kollaboration* hinterlegst du bei Bedarf eigene STUN-Server-URLs sowie Einstellungen für Cursor-Sichtbarkeit, Ausblend-Timeout und gespeicherte Teilnehmerfarben.
- **Sidecar & `COLLAB_ACCESS_KEY`:** Die Basis-URL deines Signaling-Servers sowie ein optionaler `COLLAB_ACCESS_KEY` für geschützte Host-Sessions werden lokal im Browser unter *Hilfe → BYO SideCar...* gepflegt. Eine Schritt-für-Schritt-Anleitung zum Self-Hosting findest du unter [Streamable-HTTP-MCP & BYO SideCar](./mcp-and-sidecar.md).
