# Truth Tables & `validators` Filters {#truth-table}

Use the Truth Table tool (**`Ctrl + T`** or *Circuit → Truth Table...*) to systematically evaluate combinational circuits across all input combinations and filter for specific states or errors.

> **Note on `Ctrl + T` in the browser:** In regular browser tabs, `Ctrl + T` is reserved by the browser for opening a new tab and cannot always be intercepted by web pages (it works directly when installed as a standalone PWA). You can always open the dialog via *Circuit → Truth Table...*.

## Prerequisites & Evaluation {#truth-table-generation}

For truth table generation, Logic Circuit Web evaluates only dedicated interface pins in the active signal path:

- **Inputs (`circuit-symbol:pinIn`):** Each input pin creates an input column (including multi-bit pins).
- **Outputs (`circuit-symbol:pinOut`):** Each output pin creates an output column.
- **No buttons or LEDs:** Interactive `Button`/`Switch` controls and `LED` indicators are for live canvas interaction and do not appear as truth table columns.

### Computation, Sorting & Export

- **WebWorker & row limit:** Evaluation runs in a background worker up to a default limit of **`4096`** rows. For wider input bit widths, apply a `validators` filter upfront so only matching rows are kept.
- **Column sorting:** Click any column header to sort ascending or descending; hold **`Shift + Click`** for multi-column sorting.
- **Filter history:** Recently used filters are stored per circuit (up to **`15`** entries) and can be recalled or removed from the history dropdown.
- **TSV/CSV export:** The current (filtered) table can be copied directly to the clipboard as TSV or CSV.

### Interactive Example: Half Adder

Try the preset filters below or type your own `validators` expressions:

```truth-table-playground
src: lcweb/analysis/half-adder.lcweb
caption: "Half Adder (A, B → Sum, Carry)"
preset: Carry active | Carry == 1
preset: Sum active | Sum == 1
preset: Verify specification | Sum == (A ^ B) && Carry == (A & B)
```

---

## Combinational Purity Warning & Sequential Circuits {#combinational-purity}

Truth tables assume **purely combinational behavior** — outputs must depend solely on the current inputs. If the circuit analysis detects stateful elements or feedback, a **combinational purity warning** is displayed:

- **Feedback loops** (e.g. flip-flops, latches, memory cells)
- **Stateful components:** `RAM` (writable), `Clock`, `Sensor`, `Button` / `Switch`, and `GraphicsArray`
- **Oscillation:** If the circuit fails to settle for at least one input combination, evaluation stops with an oscillation error.

### Counterexample: D-Flip-Flop

A **D-Flip-Flop** stores its previous state through cross-coupled `NAND` feedback loops. Because its outputs depend on prior state, it is **not** suitable for a truth table — the warning banner highlights the detected feedback loop:

```truth-table-playground
src: lcweb/analysis/d-flip-flop.lcweb
caption: "D-Flip-Flop (Counterexample: feedback loop detected)"
```

---

## Filter Logic & *Invert Filter* {#filter-inversion}

Each `validators` expression evaluates to a 32-bit integer per row:

- Result **`!= 0`**: condition is **true** (row is shown).
- Result **`== 0`**: condition is **false** (row is hidden).

### The Verification Trick: *Invert Filter*

To **prove** a circuit against its mathematical or logical specification, invert the filter using **Invert filter**:

1. Enter the **expected specification** in the filter box (e.g. `A + B + "C In" == Sum + (Carry << 1)`).
2. Enable **Invert filter**.
3. **Check the result:**
   - **0 matches (empty table):** Every single input combination satisfies your equation — the circuit is verified.
   - **1 or more matches:** Every shown row is a concrete **counterexample** where expected and actual outputs disagree.

---

## Complete `validators` Syntax & Precedence {#validators-syntax}

### Pin Variables

- **Simple identifiers:** Names matching `[_a-zA-Z][_a-zA-Z0-9]*` (case-sensitive, e.g. `A`, `Enable`, `Y0`).
- **Names with spaces or special characters:** Wrap in double quotes, e.g. `"C In"` or `"Data[0]"`. Escape literal quotes inside names with `\"`.

### Number Literals

Optional `_` or `'` digit separators are supported inside numbers (e.g. `0b1010_0101` or `0x1A'FF`):

| Format | Prefix | Range / Notes | Example |
| :--- | :--- | :--- | :--- |
| **Binary** | `0b` / `0B` | Unsigned 32-bit | `0b1010_0101` |
| **Hexadecimal** | `0x` / `0X` | Unsigned 32-bit | `0xFF`, `0x1A_2B` |
| **Octal** | leading `0` | Up to `0x7fffffff` | `077`, `0` |
| **Decimal** | `1`–`9` | Up to `2_147_483_647` | `42`, `1_024` |

### Comments

Block comments `/* ... */` are ignored during parsing and can be used to document complex validation rules.

### Operators & Precedence (Highest First)

> **Key difference from C / JavaScript:** Matching desktop LogicCircuit, **bitwise operators** (`<<`, `>>`, `&`, `^`, `|`) bind **tighter** than arithmetic operators (`*`, `/`, `%`, `+`, `-`). As a result, `Carry << 1 | Sum == A + B + "C In"` works directly without extra parentheses around `Carry << 1 | Sum`.

| Precedence | Operators | Meaning & Notes |
| :---: | :--- | :--- |
| **1** | `(...)`, literals, pins, `fn(...)` | Grouping, constants, pin values, function calls |
| **2** | `+`, `-`, `!`, `~` | Unary plus/minus, logical NOT (`0 → 1`, else `0`), 32-bit bitwise NOT |
| **3** | `<<`, `>>` | Bit shift left / arithmetic shift right (32-bit) |
| **4** | `&` | Bitwise AND |
| **5** | `^` | Bitwise XOR |
| **6** | `\|` | Bitwise OR |
| **7** | `*`, `/`, `%` | Multiplication, integer division (truncated toward `0`), modulo; division/modulo by `0` returns `0` |
| **8** | `+`, `-` | Addition and subtraction (32-bit two's complement) |
| **9** | `<`, `<=`, `>`, `>=` | Relational comparison (returns `1` or `0`) |
| **10** | `=`, `==`, `!=`, `<>` | Equality (`=` and `==` are identical) / inequality (`!=` and `<>` are identical) |
| **11** | `&&` | Logical AND (returns `1` or `0`) |
| **12** | `\|\|` | Logical OR (returns `1` or `0`) |

### User-Defined Helper Functions

At the start of an expression, you can define one or more helper functions using `:` — with or without parameters — followed by the root filter expression:

```text
expected: A + B + "C In"
parity(x, y, z): x ^ y ^ z
expected == (Carry << 1 | Sum) && Sum == parity(A, B, "C In")
```

- **Rules & separation from root expression:** No semicolon is needed — after `:`, the parser reads one complete expression as the function body, and whitespace or a newline separates it from the next definition or the root filter expression. In the playground, you can toggle **Multiline** for easier editing. No recursion, no duplicate function or parameter names, and no name collisions with existing circuit pins.

---

## Interactive Playgrounds: Full Adder & 2-to-4 Decoder {#playgrounds}

### Full Adder (`"C In"`, Bit Shifts & Helper Functions)

Try quoted pin `"C In"`, bitwise shift precedence, and a helper function `expected` in the Full Adder playground:

```truth-table-playground
src: lcweb/analysis/full-adder.lcweb
caption: "Full Adder (A, B, C In → Sum, Carry)"
preset: Specification (shift precedence) | (Carry << 1 | Sum) == A + B + "C In"
preset: Helper function expected | expected: A + B + "C In"\nexpected == (Carry << 1 | Sum)
preset: At least 2 inputs active | A + B + "C In" >= 2
preset: All inputs 1 | A & B & "C In"
```

### 2-to-4 Decoder (`Enable` & One-Hot Check)

Verify that all outputs stay off when `Enable == 0`, and that exactly one output (`One-Hot`) is active whenever `Enable == 1`:

```truth-table-playground
src: lcweb/analysis/decoder-2to4.lcweb
caption: "2-to-4 Decoder with Enable (A0, A1, Enable → Y0–Y3)"
preset: Decoder disabled | Enable == 0 && (Y0 + Y1 + Y2 + Y3) == 0
preset: One-hot check (enabled) | Enable == 1 && (Y0 + Y1 + Y2 + Y3) == 1
preset: Output Y2 active | Y2 == 1
```
