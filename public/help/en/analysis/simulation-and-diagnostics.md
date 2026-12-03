# Real-Time Simulation & Diagnostics {#simulation-and-diagnostics}

In simulation mode, you can verify your circuit's logical and timing behavior interactively in the browser — including optional live wire signal states, pausing, single-stepping, and oscillation diagnostics.

## Controls & Keyboard Shortcuts {#simulation-controls}

Control the simulation via the status bar/header, the main menu (*Circuit*), or directly with keyboard shortcuts:

| Action | Shortcut | Description |
| :--- | :---: | :--- |
| **Start / Pause / Resume** | **`F5`** | Starts the simulation, pauses it, or resumes execution. |
| **Single Step** | **`F10`** | Evaluates exactly one simulation step (ideal for tracing clock edges and flip-flops). |
| **Stop** | **`Shift + F5`** | Stops the simulation and returns to editing mode. |

> **Why doesn't "Start" keep computing continuously without clocks or sensors?**  
> Logic Circuit Web uses **event-driven simulation**: if your circuit contains neither clocks (`circuit-symbol:clock`) nor active sensors (`circuit-symbol:sensor`), the circuit settles once to a stable state on start and then idles efficiently until you toggle an input (such as a button or switch).

### Wire States & CleanUp Visualization {#wire-states-and-cleanup}

Both visualization options are **disabled by default** for performance reasons and can be enabled via the main menu:

- **Show Wire States** (*View / Tools → Show Wire States*): Color-codes 1-bit wires in simulation according to their current signal level (multi-bit buses remain white).
- **CleanUp Visualization** (*View / Tools → CleanUp Visualization*): Dims unused or unconnected components and wires.

---

## Clock Frequency & Max-Speed Mode {#frequency-and-max-speed}

- **Target clock frequency (Hz):** Set the desired clock frequency in *File / Project → Project Settings...* or directly in the status bar.
- **Max-Speed mode:** Evaluates as many simulation steps per second as possible with decoupled UI rendering — ideal for multi-stage counters, frequency dividers, or CPU designs.

---

## Oscillation Diagnostics & Component Jump {#oscillation-diagnostics}

If a circuit cannot reach a stable equilibrium (for example, an odd-length inverter loop without storage elements), the engine aborts the infinite loop with an **oscillation error**:

- The diagnostic message identifies the affected circuit and lets you **jump directly to the oscillating component** on the canvas to locate and fix the feedback loop.

---

## Inspecting Running Subcircuits {#running-circuit-tree}

During an active simulation, the **running circuit tree** in the left sidebar displays the full hierarchy of embedded subcircuit instances:

- Click any subcircuit instance in the tree to inspect that specific instance **while the simulation keeps running** and observe its live wire states.
- Select any parent entry in the tree to return to the top-level circuit without stopping the simulation.
