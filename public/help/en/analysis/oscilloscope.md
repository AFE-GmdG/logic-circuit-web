# Oscilloscope & Probe History {#oscilloscope}

The built-in oscilloscope records the signal history of all named probes during simulation and renders single-bit signals as well as multi-bit buses in an interactive timing diagram.

## Opening the Oscilloscope (`Ctrl + O`) {#open-oscilloscope}

The oscilloscope is available in **simulation mode**. It opens as a floating, draggable tool window within the viewport — via *View / Tools → Oscilloscope...*, the header toolbar button, **right-clicking any probe** (`circuit-symbol:probe`) on the canvas, or **`Ctrl + O`**.

> **Note on `Ctrl + O` in the browser:** In regular browser tabs, `Ctrl + O` ("Open File") is reserved by the browser and may be intercepted before reaching the web app (it works directly in an installed standalone PWA window). You can always open the oscilloscope from the menu or the toolbar button.

---

## Probes & Recording {#recording}

- **Prerequisite:** Place at least one named probe (`circuit-symbol:probe`) in the active signal path.
- **Recording controls:** Use the recording toggle in the oscilloscope toolbar to pause or resume sampling, and **Reset** to clear the recorded ring buffer.
- **Status footer:** Displays current buffer usage (`samples / capacity`) alongside the total simulation step count.

---

## Bus Display, Single-Bit Expansion & Zoom {#display-and-zoom}

- **Single-bit signals:** Rendered as digital square waveforms showing levels **`1`**, **`0`**, and **`Z`** (Tri-State / high-impedance).
- **Multi-bit buses:** Switch between **Bus Blocks** and **Single Bits** in the toolbar and choose the number format (**`Hex`**, **`Dec`**, or **`Bin`**).
- **Expand individual bits:** Use the expand toggle on any bus row to show or hide individual bit traces for that specific bus.
- **Time-axis zoom & measurement cursor:** Zoom in/out/reset along the time axis, and click anywhere on the waveform to place a measurement cursor (`Cursor #N`) that reads exact values for all channels at that sample.

---

## Single-Probe History (`ProbeHistoryDialog`) {#probe-history}

For inspecting a single probe in isolation, you can open its dedicated **Probe History** window:

- **Open:** While simulation is running, **double-click** any probe on the canvas or open it from the probe's context menu.
- **Features:** Displays the recorded value list (`Hex`/`Dec`/`Bin`), lets you insert custom **divider markers** to structure long runs, and supports selecting and copying values to the clipboard.
