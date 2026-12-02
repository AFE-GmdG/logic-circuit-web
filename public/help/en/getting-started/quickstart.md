# Quick Start

Build your first working logic circuit in **Logic Circuit Web** in just a few steps.

## Placing Components

Drag the following components from the left palette onto the canvas:

- Two **Buttons / Switches** (`CircuitButton`) as inputs
- One **AND Gate** (`AND`) in the middle
- One **LED** or **Probe** (`CircuitProbe`) as output

## Connecting Wires

Click an output pin and drag a wire to the input pin of the next component. When moving connected components, **rubberbanding** keeps attached wires connected automatically.

### Running the Simulation

Click **Play** in the bottom status bar or press **`F10`** to step through signal changes one tick at a time.

```text
Button A ──┐
           ├──▶ [ AND ] ──▶ LED
Button B ──┘
```

## Next Steps

- Check out the [Keyboard Shortcuts](../editor/shortcuts.md) for faster editing workflows.
