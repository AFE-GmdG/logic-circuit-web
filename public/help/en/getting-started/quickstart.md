# Quick Start

Build your first working logic circuit in **Logic Circuit Web** in just a few steps.

## Placing Components

In the editor, drag the following components from the left palette onto the canvas – or in the interactive live demo below, drag them directly from the top toolbar after stopping the simulation:

- Two **Switches** `circuit-symbol:switch caption="Switch"` as inputs
- One **AND Gate** `circuit-symbol:and caption="AND Gate"` in the middle
- One **LED** `circuit-symbol:led color=green state=ON1 caption="Green LED (active)"` or **Probe** `circuit-symbol:probe caption="Probe"` as output

## Connecting Wires

Click an output pin and drag a wire to the input pin of the next component. When moving connected components, **rubberbanding** keeps attached wires connected automatically.

### Running the Simulation

Click **Play** in the bottom status bar or press **`F10`** to step through signal changes one tick at a time.

```circuit-sandbox
src: lcweb/getting-started/quickstart-AND.lcweb
height: 360
autoStart: true
palette: switch, led-green, not, and, or, xor, nand, nor, xnor
caption: Interactive AND circuit – toggle switches A and B directly in the schematic
```

## Next Steps

- Check out the [Keyboard Shortcuts](../editor/shortcuts.md) for faster editing workflows.
