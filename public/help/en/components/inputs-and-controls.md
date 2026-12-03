# Inputs & Controls

This chapter covers all components for signal input, clock generation, programmable stimulus, and subcircuit interfaces.

## Buttons & Switches (`button` / `switch`)

`circuit-symbol:button caption="Momentary button"` `circuit-symbol:switch caption="Toggle switch (off)"` `circuit-symbol:switch state=ON1 caption="Toggle switch (on)"`

Buttons and switches output a 1-bit signal (`0` or `1`) that can be toggled interactively during simulation via mouse click or keyboard shortcut:

- **Momentary Button (`isToggle = false`):** Stays active (`1`) only while the mouse button or assigned shortcut key is held down.
- **Toggle Switch (`isToggle = true`):** Switches persistently between `0` and `1` on each click or key press.
- **Keyboard Shortcuts:** In the [Properties Dialog](../editor/interface.md#properties-dialog) (`F2`), you can assign a custom keyboard shortcut including modifiers (`Ctrl`, `Shift`, `Alt`); the shortcut badge is rendered directly on the component.
- **Size & Label:** Grid width, height, and displayed `Notation` are freely configurable.

## Constant (`constant`)

`circuit-symbol:constant value=1 caption="1-bit constant"` `circuit-symbol:constant bitWidth=4 value=A caption="4-bit constant (0xA)"`

A **Constant** outputs a fixed digital value with a bit width of **`1..32` bits**.

- **Display Format:** Choose between hexadecimal or decimal notation.
- **Pin Side:** Place the output pin on `left`, `top`, `right`, or `bottom` for clean wiring.

## Clock (`clock`)

`circuit-symbol:clock caption="Clock"`

The **Clock** generates a periodic 1-bit square wave (`0` ↔ `1`). Its rate follows the global simulation frequency in the Status Bar – in **Max Speed** mode it runs at full worker throughput, while **Single Step (`F10`)** advances the simulation step by step.

## Sensor (`sensor`)

`circuit-symbol:sensor caption="Sensor"`

The **Sensor** provides programmable or interactive **`1..32`-bit** input values for test sequences, keyboard input, or random stimulus. **8 modes** are available in the properties dialog:

| Mode | Behavior | Configuration Example |
| :--- | :--- | :--- |
| **`Random`** | Emits random values within the configured bit width on each step. | `2:5` *(random tick interval, default `10:20`)* |
| **`Manual`** | Allows live value entry directly during a running simulation. | `1A` *(initial hex value)* |
| **`Series`** | Outputs a configured sequence of values once from start to end. | `0:1 2:A 5:F` *(`tick:hexValue`)* |
| **`Loop`** | Repeats a configured sequence of values continuously in a loop. | `0:5 1:C` *(`tick:hexValue`, repeating)* |
| **`ASCII`** | Outputs ASCII character codes from keyboard input. | — |
| **`KeyCode`** | Outputs raw keyboard key codes on key presses during simulation. | — |
| **`Sequence`** | Plays step-based signal patterns. | — |
| **`Clock`** | Outputs a clock-synchronized counter/clock value. | — |

## Subcircuit Pins (`pinIn`, `pinOut` & Bidirectional Pins)

`circuit-symbol:pinIn caption="Input pin"` `circuit-symbol:pinOut caption="Output pin"` `circuit-symbol:pin caption="Pin"`

**Pins** define the external interface of a circuit whenever it is embedded as a **subcircuit** inside a parent circuit:

- **Configuration:** Bit width (`1..32` bits), `Notation`, pin side (`left`, `top`, `right`, `bottom`), and pin order on the subcircuit symbol.
- **Bidirectional Subcircuit Pins:** When a subcircuit both reads from and writes to a shared tri-state data bus, Logic Circuit Web supports bidirectional pin propagation across hierarchy boundaries (see also [Logic Gates, Tri-State & Buses](./gates-and-buses.md)).
