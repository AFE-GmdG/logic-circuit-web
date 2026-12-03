# MCP Tool Reference & AI Workflows

This chapter lists all tools exposed by the [Streamable HTTP MCP server](./mcp-and-sidecar.md) and provides proven prompt workflows for working with AI assistants.

## Tool Catalog (MCP Tools) {#tool-reference}

### Session Binding (Remote Mode)

| Tool | Purpose & key parameters |
| :--- | :--- |
| `set_remote_session` | Binds the active Streamable HTTP connection once to the ephemeral `sessionId` shown in the browser popover (not needed in local `yarn dev` mode). |

### Analysis & Inspection

| Tool | Purpose & key parameters |
| :--- | :--- |
| `get_component_catalog` | Returns all standard components (`category`, `type`, `includeAliases`, `includeSubCircuits`) and optionally precomputes exact dimensions and pin coordinates via `preview`. |
| `get_circuit_summary` | Returns project name, active circuit, all circuits (`LogicalCircuits`) with element counts, and the current editor selection. |
| `get_circuit_details` | Returns the complete netlist of a circuit (`circuitId`): placed symbols with grid coordinates (`1 unit = 18 px`), rotation, pins/jams, wire segments, and text notes. |
| `get_circuit_image` | Captures a PNG screenshot of the current viewport (`mode: "viewport"`), full circuit (`mode: "circuit"`), explicit grid box (`gridRect`), or focused component subset (`symbolIds`, `margin`, `unrelatedSymbols: "show" \| "dim" \| "hide"`). |
| `validate_circuit` | Checks the active circuit (including embedded subcircuits) for design issues: floating inputs, recursion loops, bit-width mismatches, and multi-driver short circuits. |

### Modification & Construction

| Tool | Purpose & key parameters |
| :--- | :--- |
| `add_elements` | Places components, text notes, and wires atomically in a single undo step. Newly added components can be assigned temporary `ref` names and wired immediately inside the same `wires` array. |
| `connect_wire` | Routes a wire between two grid coordinates or component jams (`from`, `to` with `symbolId`, `pinName`/`jamIndex`, `route`: `"direct"`, `"horizontal-first"`, or `"vertical-first"`). |
| `move_elements` | Moves `symbolIds`, `textNoteIds`, and `wireIds` together by `(dx, dy)` in a single undo step, optionally rubberbanding connected wires (`withWires`). |
| `rotate_symbols` | Rotates symbols, text notes, and optionally `wireIds` by 90° (`direction: "clockwise"` or `"counterClockwise"`) around their shared centroid. |
| `delete_elements` | Removes specific `symbolIds`, `wireIds`, or `textNoteIds` from the active circuit with a reversible undo delta. |
| `update_element_properties` | Updates properties of existing components and text notes (e.g. bit width, label, color, memory data, sensor, or display parameters). |
| `set_current_circuit` | Switches the active circuit displayed in the editor by `circuitId`. |
| `update_circuit_properties` | Updates a circuit's name, category, and description/note. |
| `create_circuits` | Creates one or more new (sub-)circuits in the project in a single call. |
| `delete_circuits` | Deletes one or more unreferenced circuits from the project. |

### Simulation & Frame-Accurate Evaluation

| Tool | Purpose & key parameters |
| :--- | :--- |
| `set_input_signal` | Deterministically sets or toggles one or more input buttons/switches (`CircuitButton`). |
| `step_simulation` | Central simulation tool: start/pause/stop/reset (`action`), advance by exact `X` steps/frames (`steps`), inject timed input events (`events` with `atStep`), read probe/display states (`includeState`, `symbolIds`), inspect subcircuit instances (`instancePath`), and capture a screenshot (`includeScreenshot`). |

## Proven AI Prompt Workflows {#prompt-workflows}

> **Tip:** You do **not** need to mention MCP tool names in your prompts. In everyday use, short, casual instructions such as *“Check the current circuit”* are usually enough—the AI assistant selects the right tools automatically. The tool names in the detailed examples below are only useful when you want to steer a specific workflow explicitly.

> **Warning – Token Usage & Costs:** Depending on circuit complexity (large netlists, many subcircuits, repeated screenshots, or multi-step simulations), **significant amounts of tokens** may be consumed. Using external AI services may incur **costs charged by your AI provider**, for which **Logic Circuit Web** assumes no responsibility or liability.

### Casual Everyday Prompts (Without Tool Names)

- *“Check the current circuit for errors.”*
- *“Briefly explain what this circuit does.”*
- *“Build me a small 2-bit adder and test it briefly.”*
- *“Clean up the wiring here so it's easier to read.”*

### Building a New Circuit Atomically

The AI first checks exact pin names and dimensions via `get_component_catalog` (optionally with `preview`) and builds the entire circuit with `add_elements` and `ref` wiring in a single undo step.

```text
Create a new subcircuit named "2-Bit Adder" implementing a full 2-bit ripple-carry adder with labeled inputs A0, A1, B0, B1, Cin and outputs S0, S1, Cout. Check the component catalog first, place and wire everything cleanly without overlapping wires using add_elements, and verify the design with validate_circuit.
```

### Finding & Fixing Wiring Errors

Using `validate_circuit` and focused screenshots (`get_circuit_image` with `symbolIds` and `unrelatedSymbols: "dim"`), the AI can pinpoint faulty nets even in large schematics.

```text
Run validate_circuit on the active circuit to check for floating inputs, bit-width mismatches, or multi-driver collisions. Capture a cropped screenshot with dimmed surrounding components for each issue, explain the root cause, and wait for my confirmation before fixing the wiring.
```

### Testing Systematically

With `step_simulation` and `events` (`atStep`), the AI runs deterministic test sequences and inspects probe or display states step by step.

```text
Test the current counter across 16 clock steps using step_simulation: hold Reset high at step 0, release Reset at step 2, and report the values of all output probes after each cycle. Include a final screenshot of the circuit.
```

### Analyzing & Explaining Existing Circuits

Ideal for understanding unfamiliar `.CircuitProject` or `.lcweb` files.

```text
Use get_circuit_summary, get_circuit_details, and get_circuit_image to inspect the open project. Explain the purpose of each subcircuit, the main data flow, and any notable clock domains or tri-state buses.
```

### Cleaning Up & Optimizing Layouts

With `move_elements` (`withWires: true`) and `rotate_symbols`, the AI tidies up schematics while keeping connections intact.

```text
Inspect the current schematic for unnecessary wire crossings and unused gates. Clean up the layout using move_elements and rotate_symbols so inputs are aligned on the left and outputs on the right, then re-run validate_circuit.
```

## Best Practices (Human-in-the-Loop) {#best-practices}

- **Undo always works:** Every AI edit records normal editor deltas—a single `Ctrl+Z` cleanly reverts even large `add_elements` batches.
- **Read before writing:** Prompt the AI to inspect `get_circuit_details` or `get_component_catalog` first so pin coordinates and bit widths match exactly.
- **Crop large schematics:** For big designs, `get_circuit_image` with `symbolIds` and `unrelatedSymbols: "dim"` yields much clearer visual context than a full-circuit capture.
- **Collaboration awareness:** During active [WebRTC sessions](./webrtc-collaboration.md), only the **Host** can connect MCP; active soft locks held by other participants are automatically respected.
