export type HelpContextId =
  | "default"
  | "truthTable"
  | "report"
  | "usage"
  | "options"
  | "exportHdl"
  | "oscilloscope"
  | "property"
  | "memoryInspector";

export type HelpTarget = {
  path: string;
  anchor?: string;
};

export const HELP_WINDOW_NAME = "logic-circuit-web-help";

export const HELP_CONTEXT_TARGETS: Record<HelpContextId, HelpTarget> = {
  default: { path: "getting-started/overview" },
  truthTable: { path: "reference/tools", anchor: "truth-table" },
  report: { path: "reference/tools", anchor: "circuit-report" },
  usage: { path: "reference/tools", anchor: "usage-analysis" },
  exportHdl: { path: "reference/tools", anchor: "hdl-export" },
  oscilloscope: { path: "reference/tools", anchor: "oscilloscope" },
  options: { path: "editor/interface", anchor: "options" },
  property: { path: "editor/interface", anchor: "properties-dialog" },
  memoryInspector: { path: "editor/interface", anchor: "memory-inspector" },
};

function sanitizePath(rawPath: string): string {
  return rawPath
    .trim()
    .replace(/\\/g, "/")
    .replace(/\.md$/i, "")
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .join("/");
}

export function buildHelpUrl(topicPath?: string, anchor?: string, language?: string): string {
  const cleanPath = topicPath ? sanitizePath(topicPath) : "";
  const cleanAnchor = anchor ? anchor.trim().replace(/^#+/, "") : "";
  const cleanLang = language ? language.trim().toLowerCase() : "";
  const anchorSuffix = cleanAnchor ? `#${cleanAnchor}` : "";

  if (cleanLang) {
    if (!cleanPath) {
      return `./help.html#/${cleanLang}${anchorSuffix}`;
    }
    return `./help.html#/${cleanLang}/${cleanPath}${anchorSuffix}`;
  }

  if (!cleanPath) {
    return `./help.html${anchorSuffix}`;
  }

  return `./help.html#${cleanPath}${anchorSuffix}`;
}

export function openHelp(topicPath?: string, anchor?: string, language?: string): void {
  if (typeof window === "undefined") {
    return;
  }

  const url = buildHelpUrl(topicPath, anchor, language);
  window.open(url, HELP_WINDOW_NAME);
}

export function openContextualHelp(context: HelpContextId, language?: string): void {
  const target = HELP_CONTEXT_TARGETS[context] ?? HELP_CONTEXT_TARGETS.default;
  openHelp(target.path, target.anchor, language);
}
