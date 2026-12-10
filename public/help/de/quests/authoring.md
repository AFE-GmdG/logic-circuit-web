# Eigene Quests erstellen

Mit Logic Circuit Web kannst du eigene interaktive Schaltungs-Quests und komplette Übungsblätter für den Unterricht erstellen, als Ordner oder ZIP-Archiv weitergeben und direkt im Browser über **Hilfe → Externes Quest öffnen…** starten — ganz ohne Server-Upload.

## Aufbau eines Quests

Ein einzelnes Quest besteht aus zwei bis drei Dateien:

- **`<slug>.lcweb`** *(Pflicht)*: Die Starter-Schaltung aus dem Haupteditor inklusive markierter Schnittstellen-Bauteile.
- **`<slug>.quest.json`** *(Pflicht)*: Testfälle, erlaubte Bauteile, Par-Limit und mehrsprachige Texte.
- **`<slug>.md`** *(Optional)*: Aufgabenstellung mit `circuit-quest`-Block und aufklappbaren Hinweisen. Fehlt die Markdown-Datei, erzeugt Logic Circuit Web automatisch eine Seite aus `title`, `summary` und `hints` der `.quest.json`.

## Starter-Schaltung und `@quest:`-Marker

Im Haupteditor baust du die Starter-Schaltung mit ganz normalen Standard-Bauteilen (**Taster**, **Schalter**, **LED**, **Sonde**, **Splitter**, Gatter). Über das **Notizfeld (`note`)** eines Bauteils steuerst du, welche Teile in der Quest-Sandbox fixiert sind und wie der Test-Runner sie verdrahtet:

| Marker im `note`-Feld | Wirkung im Quest |
| :--- | :--- |
| `@quest:in:<name>` | Markiert einen **Taster** oder **Schalter** als benannten Test-Eingang (`<name>`). Das Bauteil ist in der Quest-Sandbox fixiert, bleibt aber im Live-Betrieb anklickbar. |
| `@quest:out:<name>` | Markiert eine **LED** oder **Sonde** als 1-Bit-Test-Ausgang (`<name>`). |
| `@quest:out:<name>:<bitWidth>` | Markiert eine mehrbitige **Sonde** (z. B. `@quest:out:Sum:4`) als Test-Ausgang mit expliziter Bitbreite. |
| `@quest:lock` | Fixiert beliebige Hilfsbauteile (z. B. **Splitter**, Konstanten, Subschaltungen oder vorgegebene Gatter) gegen Verschieben, Drehen, Löschen und Umbenennen. |

> [!TIP]
> Leitungen werden grundsätzlich **nicht** gesperrt, damit Lernende auch an vorgegebene Stummelanschlüsse oder Hilfsgatter weiterverdrahten können.

## Schema der `.quest.json`-Datei

Jede `.quest.json`-Datei beschreibt Metadaten, Palette, optionale Einschränkungen und die automatische Testsuite:

```json
{
  "id": "my-half-adder",
  "difficulty": "beginner",
  "title": {
    "de": "Mein Halbaddierer",
    "en": "My Half Adder"
  },
  "summary": {
    "de": "Berechne Summe S und Übertrag C für zwei Eingangsbits A und B.",
    "en": "Compute sum S and carry C for two input bits A and B."
  },
  "starterSrc": "my-half-adder.lcweb",
  "palette": ["xor", "and", "or", "not"],
  "constraints": {
    "allowedGates": ["xor", "and"],
    "forbiddenGates": ["nand"],
    "maxGates": 4,
    "parGates": 2
  },
  "hints": [
    {
      "de": "Für die Summe S benötigst du ein XOR-Gatter.",
      "en": "You need an XOR gate for the sum output S."
    }
  ],
  "tests": {
    "mode": "combinational",
    "vectors": [
      { "label": "0 + 0", "inputs": { "A": 0, "B": 0 }, "expected": { "S": 0, "C": 0 } },
      { "label": "0 + 1", "inputs": { "A": 0, "B": 1 }, "expected": { "S": 1, "C": 0 } },
      { "label": "1 + 0", "inputs": { "A": 1, "B": 0 }, "expected": { "S": 1, "C": 0 } },
      { "label": "1 + 1", "inputs": { "A": 1, "B": 1 }, "expected": { "S": 0, "C": 1 } }
    ]
  }
}
```

### Wichtige Felder im Überblick

- **`title`, `summary` & `hints`**: Alle Textfelder (sowie `title` und `description` in `quests-pack.json`) akzeptieren entweder ein Sprach-Objekt mit beliebigen Sprachkürzeln (`Record<string, string>`, z. B. `{ "fr": "...", "en": "..." }` oder `{ "zh": "..." }`) oder einfach einen direkten `string` (ideal für einsprachige Aufgaben im eigenen Unterricht).
- **`difficulty`**: `"beginner"`, `"intermediate"`, `"pro"` oder `"master"`.
- **`starterSrc`**: Pfad zur `.lcweb`-Datei (relativ zur `.quest.json` oder im selben Ordner).
- **`palette`**: Erlaubte Bauteile in der Quest-Sandbox (z. B. `"not"`, `"and"`, `"or"`, `"xor"`, `"nand"`, `"nor"`, `"xnor"`, `"button"`, `"switch"`, `"led"`, `"probe"`, `"splitter"`, `"constant"`, `"clock"`).
- **`constraints`** *(optional)*: `allowedGates`, `forbiddenGates`, `maxGates` und `parGates` (Effizienz-Stern).
- **`tests`**:
  - **Kombinatorisch mit Vektoren:** `"mode": "combinational"` mit `"vectors": [{ "inputs": {...}, "expected": {...} }]`.
  - **Kombinatorisch mit `validators`-Ausdruck:** `"mode": "combinational"` mit `"validator": "S == (A ^ B) && C == (A & B)"` und optionalem `"maxRows"`.
  - **Sequenziell:** `"mode": "sequential"` mit `"steps": [{ "label": "...", "inputs": { "D": 1 }, "clock": "CLK", "ticks": 1, "expected": { "Q": 1 } }]`.

## Template-Markdown (`<slug>.md`)

Wenn du eigene Formatierungen, Tabellen oder aufklappbare Hinweise ergänzen möchtest, lege neben der `.quest.json` eine passende `.md`-Datei ab (oder sprachspezifisch `<slug>.de.md` / `<slug>.en.md` bzw. `de/<slug>.md` / `en/<slug>.md`):

````markdown
# Mein Halbaddierer

Baue einen Halbaddierer für die Eingänge `A` und `B`.

```circuit-quest
quest: my-half-adder.quest.json
```

## Hinweise

<details>
<summary>Hinweis 1: Summe und Übertrag</summary>

Die Summe `S` entspricht `A XOR B`, der Übertrag `C` entspricht `A AND B`.

</details>
````

## Multi-Quest-Pakete für den Unterricht (`quests-pack.json`)

Du kannst mehrere Aufgaben gemeinsam in einen Ordner legen und als `.zip`-Archiv (oder `.lcquest.zip`) weitergeben. Optional steuerst du Titel, Beschreibung und Reihenfolge über eine `quests-pack.json` im Paket-Hauptverzeichnis:

```json
{
  "title": {
    "de": "Übungsblatt 3: Addierwerke",
    "en": "Worksheet 3: Adder Circuits"
  },
  "description": {
    "de": "Bearbeite die Aufgaben der Reihe nach und prüfe deine Schaltungen.",
    "en": "Complete the tasks in order and verify your circuits."
  },
  "quests": [
    "01-half-adder/half-adder.quest.json",
    "02-full-adder/full-adder.quest.json"
  ]
}
```

Fehlt `quests-pack.json`, erkennt Logic Circuit Web automatisch alle `*.quest.json`-Dateien im Ordner oder ZIP-Archiv und erzeugt bei mehreren Quests automatisch eine gemeinsame Paket-Übersicht.

## Öffnen & Weitergeben

- Speichere die Starter-Schaltungen im Haupteditor als `.lcweb`.
- Lege `.lcweb`, `.quest.json` und optional `.md` (sowie bei mehreren Aufgaben optional `quests-pack.json`) in einen gemeinsamen Ordner und packe ihn bei Bedarf als `.zip`.
- Öffne im Haupteditor **Hilfe → Externes Quest öffnen…**, wähle die ZIP-Datei, den Ordner oder die Einzelfiles aus und starte das Quest direkt in der interaktiven Hilfe.
