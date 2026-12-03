# File Formats, Clipboard & Project Directories

**Logic Circuit Web** supports both a native web project format and full interoperability with the classic Windows desktop application **LogicCircuit**.

## Project Formats: `.lcweb` vs. `.CircuitProject`

| Property | `.lcweb` (Native Web Format) | `.CircuitProject` (Desktop XML) |
| :--- | :--- | :--- |
| **File Structure** | Structured JSON (`logic-circuit-web-project`) | XML format of LogicCircuit (C# reference) |
| **Primary Use** | Recommended default format for Logic Circuit Web | Interoperability with LogicCircuit Desktop (`2.26.9.1`) |
| **Web Extensions** | Full fidelity (e.g. Synthesizer, display colors, text note styling) | Normalized import & export (web-only extras may be simplified) |
| **Opening & Migration** | Loads directly without conversion | Automatically migrated into the internal model on open |

For reusable component libraries, the dedicated library format **`.lclib`** is also supported.

## Dual-Format Clipboard (Web ↔ Desktop)

When copying (`Ctrl + C`) or cutting (`Ctrl + X`), Logic Circuit Web writes a **dual-format payload** to the clipboard:

- **Prefix-free Desktop XML** that can be pasted directly into the Windows desktop application *LogicCircuit*.
- **Embedded Base64 Web JSON** so pasting (`Ctrl + V`) into another Logic Circuit Web tab preserves all web-specific properties without loss.

When pasting, the editor automatically detects and imports both formats – whether copied from Logic Circuit Web or directly from LogicCircuit Desktop.

## Project Directories & Local Storage

In supported browsers (such as Chromium-based browsers), Logic Circuit Web integrates the **File System Access API**:

- **Direct Save:** Once opened or saved, `.lcweb` and `.CircuitProject` files can be written back directly to disk using **`Ctrl + S`**.
- **Default Project Directory:** In the [Options Dialog](./interface.md#options), you can configure a local project folder for file open and save dialogs (subject to per-session browser permission).
- **Browser Fallback:** In browsers without File System Access API support, standard file upload and download workflows remain available at all times.
