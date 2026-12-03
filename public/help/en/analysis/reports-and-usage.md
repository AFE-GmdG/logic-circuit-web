# Usage Analysis & Circuit Report {#reports-and-usage}

Usage Analysis and Circuit Report help you track dependencies, component counts, and active simulation functions across large, hierarchical projects.

## Usage Analysis {#usage-analysis}

**Usage Analysis** displays a hierarchical list of all parent circuits that embed the current circuit as a subcircuit.

- **Open:** Right-click a circuit in the sidebar (*Usage...*) or select *Circuit → Usage...*.
- **Hierarchy & instance counts:** Lists every parent circuit along with the number of embedded instances.
- **Direct jump navigation:** Clicking an entry switches directly to that parent circuit and highlights the subcircuit instances on the canvas.

---

## Circuit Report {#circuit-report}

The **Circuit Report** generates a structured summary of your project and the active circuit.

- **Open:** Via *Circuit → Circuit Report...*.
- **Project statistics:** Displays the project description along with total counts for circuits, categories, symbols, and wires.
- **Active simulation functions:** Lists all active simulation functions remaining in the current circuit after CleanUp compilation, including per-type counts and total.
- **Markdown export:** Click **Copy as Markdown** to copy the formatted report directly to your clipboard for documentation or reviews.
