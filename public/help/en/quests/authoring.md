# Create Custom Quests

Logic Circuit Web lets you author your own interactive circuit quests and full classroom worksheets, share them as a folder or ZIP archive, and open them directly in the browser via **Help → Open External Quest…** — completely client-side without any server upload.

## Anatomy of a Quest

A single quest consists of two to three files:

- **`<slug>.lcweb`** *(required)*: The starter circuit created in the main editor with marked interface components.
- **`<slug>.quest.json`** *(required)*: Test cases, allowed palette components, par gate limit, and localized metadata.
- **`<slug>.md`** *(optional)*: Task description with a `circuit-quest` block and collapsible hints. If omitted, Logic Circuit Web automatically generates a page from `title`, `summary`, and `hints` in `.quest.json`.

## Starter Circuit and `@quest:` Markers

In the main editor, build the starter circuit using regular standard components (**Button**, **Switch**, **LED**, **Probe**, **Splitter**, gates). Use each component's **note field (`note`)** to define which parts are locked in the quest sandbox and how the test runner connects to them:

| Marker in `note` field | Behavior in Quest |
| :--- | :--- |
| `@quest:in:<name>` | Marks a **Button** or **Switch** as a named test input (`<name>`). The component is locked against editing in the quest sandbox while remaining clickable in live mode. |
| `@quest:out:<name>` | Marks an **LED** or **Probe** as a 1-bit test output (`<name>`). |
| `@quest:out:<name>:<bitWidth>` | Marks a multi-bit **Probe** (e.g., `@quest:out:Sum:4`) as a test output with explicit bit width. |
| `@quest:lock` | Locks helper components (e.g., **Splitter**, constants, subcircuits, or pre-placed gates) against moving, rotating, deleting, and renaming. |

> [!TIP]
> Wires are never locked so learners can freely connect to pre-placed stub wires or helper gates.

## `.quest.json` Schema Reference

Each `.quest.json` file defines metadata, sandbox palette, optional constraints, and the automated test suite:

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

### Key Fields

- **`title`, `summary` & `hints`**: All text fields (as well as `title` and `description` in `quests-pack.json`) accept either a language map with arbitrary language keys (`Record<string, string>`, e.g., `{ "fr": "...", "en": "..." }` or `{ "zh": "..." }`) or a plain `string` (ideal for single-language classroom worksheets).
- **`difficulty`**: `"beginner"`, `"intermediate"`, `"pro"`, or `"master"`.
- **`starterSrc`**: Path to the `.lcweb` file (relative to the `.quest.json` or in the same folder).
- **`palette`**: Allowed components in the quest sandbox (e.g., `"not"`, `"and"`, `"or"`, `"xor"`, `"nand"`, `"nor"`, `"xnor"`, `"button"`, `"switch"`, `"led"`, `"probe"`, `"splitter"`, `"constant"`, `"clock"`).
- **`constraints`** *(optional)*: `allowedGates`, `forbiddenGates`, `maxGates`, and `parGates` (efficiency star).
- **`tests`**:
  - **Combinational with vectors:** `"mode": "combinational"` with `"vectors": [{ "inputs": {...}, "expected": {...} }]`.
  - **Combinational with `validators` expression:** `"mode": "combinational"` with `"validator": "S == (A ^ B) && C == (A & B)"` and optional `"maxRows"`.
  - **Sequential:** `"mode": "sequential"` with `"steps": [{ "label": "...", "inputs": { "D": 1 }, "clock": "CLK", "ticks": 1, "expected": { "Q": 1 } }]`.

## Template Markdown (`<slug>.md`)

If you want custom instructions, tables, or collapsible hints, place a matching `.md` file next to `.quest.json` (or localized `<slug>.de.md` / `<slug>.en.md`, or `de/<slug>.md` / `en/<slug>.md`):

````markdown
# My Half Adder

Build a half adder for the inputs `A` and `B`.

```circuit-quest
quest: my-half-adder.quest.json
```

## Hints

<details>
<summary>Hint 1: Sum and Carry</summary>

The sum `S` is `A XOR B`, and the carry `C` is `A AND B`.

</details>
````

## Multi-Quest Packages for Classrooms (`quests-pack.json`)

You can bundle multiple quests into a single folder or `.zip` (`.lcquest.zip`) archive. Optionally specify the pack title, description, and order in a root `quests-pack.json` file:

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

If `quests-pack.json` is omitted, Logic Circuit Web automatically discovers all `*.quest.json` files in the folder or ZIP archive and generates a shared package overview when multiple quests are present.

## Opening and Sharing

- Export or save each starter circuit from the main editor as `.lcweb`.
- Place `.lcweb`, `.quest.json`, and optionally `.md` (plus optional `quests-pack.json` for worksheets) in a folder and compress it as a `.zip` if desired.
- In the main editor, choose **Help → Open External Quest…**, select the ZIP file, folder, or individual files, and launch the quest directly in the interactive help.
