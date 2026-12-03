# Circuit Library & Standard ICs {#library}

The Circuit Library lets you organize reusable components across projects in a dedicated local file (`*.lclib`) while keeping built-in Standard ICs available at all times.

## Sidebar & Standard ICs {#sidebar-and-standard-ics}

- **Switching (`Project` ↔ `Library`):** Use the tabs at the top of the left sidebar to switch between your active project's circuits and the circuit library.
- **Search & Standard ICs:** Filter library circuits directly via the search box. Built-in **Standard ICs** (such as multiplexers, adders, and `RS-Latch`) are immediately ready for drag-and-drop placement — even before linking a personal library file.

---

## Personal Library (`*.lclib`) & File System Access API {#personal-library}

Use the toolbar in the Library tab to manage your local library file (`*.lclib`) directly on your device:

- **Open / New:** Link an existing `.lclib` file or create a new local library file.
- **Import... / Export:** Import circuits from `.lclib`, `.lcweb`, or `.CircuitProject` into your library, or download the current library as a `.lclib` file.
- **Unlink:** Detaches the currently linked local library file.
- **Read-Only fallback cache:** Only when the library file cannot be opened directly via the File System Access API (e.g. in browsers without API support or before file access permission is re-granted after a reload) does the app fall back to the cached copy in **Read-Only** mode; in supported browsers, one click re-grants direct write access.

---

## Adding Circuits & Library Edit Mode {#library-edit-mode}

- **Add to library:** Right-click any project circuit in the sidebar (*Add to library...*) to extract it together with its dependent subcircuits (with copy/hash deduplication) into your personal library.
- **Isolated Library Edit Mode:** Double-clicking a circuit in your personal library opens it in **Library Edit Mode** (indicated by a distinct accent color in the header and dialogs), keeping library edits cleanly separated from your active project.
