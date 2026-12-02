import { DEFAULT_HELP_LANGUAGE } from "./helpLocales";
import { normalizeHelpLanguage, sanitizeHelpPath } from "./helpRouter";
import type { HelpDocumentResult, HelpLanguage, HelpManifest, HelpManifestNode } from "./types";

export class HelpDocumentNotFoundError extends Error {
  readonly requestedPath: string;
  readonly language: HelpLanguage;

  constructor(requestedPath: string, language: HelpLanguage) {
    super(`Help document not found: ${language}/${requestedPath}`);
    this.name = "HelpDocumentNotFoundError";
    this.requestedPath = requestedPath;
    this.language = language;
  }
}

export function isHtmlFallbackResponse(response: Response, bodyText: string): boolean {
  const contentType = response.headers?.get?.("content-type")?.toLowerCase() ?? "";
  if (contentType.includes("text/html")) {
    return true;
  }

  const trimmed = bodyText.trimStart().toLowerCase();
  return trimmed.startsWith("<!doctype html") || trimmed.startsWith("<html");
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, "");
}

export async function loadHelpManifest(baseUrl = "./help"): Promise<HelpManifest> {
  const url = `${normalizeBaseUrl(baseUrl)}/manifest.json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load help manifest (${response.status})`);
  }

  const raw: unknown = await response.json();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Invalid help manifest payload");
  }

  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.defaultPath !== "string" || !Array.isArray(candidate.tree)) {
    throw new Error("Invalid help manifest structure");
  }

  const defaultLanguage = normalizeHelpLanguage(candidate.defaultLanguage) ?? DEFAULT_HELP_LANGUAGE;
  const languages = Array.isArray(candidate.languages)
    ? candidate.languages
      .map((entry) => normalizeHelpLanguage(entry))
      .filter((entry): entry is HelpLanguage => entry !== null)
    : ([defaultLanguage] as readonly HelpLanguage[]);

  return {
    defaultPath: sanitizeHelpPath(candidate.defaultPath),
    languages: languages.length > 0 ? languages : [defaultLanguage],
    defaultLanguage,
    tree: candidate.tree as readonly HelpManifestNode[],
  };
}

async function fetchMarkdownCandidate(url: string): Promise<string | null> {
  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }

  const text = await response.text();
  if (isHtmlFallbackResponse(response, text)) {
    return null;
  }

  return text;
}

export async function loadHelpDocument(
  docPath: string,
  language: HelpLanguage,
  fallbackLanguage: HelpLanguage = DEFAULT_HELP_LANGUAGE,
  baseUrl = "./help",
): Promise<HelpDocumentResult> {
  const sanitized = sanitizeHelpPath(docPath);
  if (!sanitized) {
    throw new HelpDocumentNotFoundError(docPath, language);
  }

  const root = normalizeBaseUrl(baseUrl);
  const primaryUrl = `${root}/${language}/${sanitized}.md`;
  const primaryMarkdown = await fetchMarkdownCandidate(primaryUrl);
  if (primaryMarkdown !== null) {
    return {
      path: sanitized,
      requestedLanguage: language,
      resolvedLanguage: language,
      isFallback: false,
      markdown: primaryMarkdown,
    };
  }

  if (language !== fallbackLanguage) {
    const fallbackUrl = `${root}/${fallbackLanguage}/${sanitized}.md`;
    const fallbackMarkdown = await fetchMarkdownCandidate(fallbackUrl);
    if (fallbackMarkdown !== null) {
      return {
        path: sanitized,
        requestedLanguage: language,
        resolvedLanguage: fallbackLanguage,
        isFallback: true,
        markdown: fallbackMarkdown,
      };
    }
  }

  throw new HelpDocumentNotFoundError(sanitized, language);
}

export function findFirstManifestPath(nodes: readonly HelpManifestNode[]): string | null {
  for (const node of nodes) {
    if (typeof node.path === "string" && node.path.trim().length > 0) {
      return sanitizeHelpPath(node.path);
    }
    if (Array.isArray(node.children) && node.children.length > 0) {
      const nested = findFirstManifestPath(node.children);
      if (nested) {
        return nested;
      }
    }
  }
  return null;
}

export function flattenManifestNodes(nodes: readonly HelpManifestNode[]): readonly HelpManifestNode[] {
  const result: HelpManifestNode[] = [];
  for (const node of nodes) {
    if (typeof node.path === "string" && node.path.trim().length > 0) {
      result.push(node);
    }
    if (Array.isArray(node.children) && node.children.length > 0) {
      result.push(...flattenManifestNodes(node.children));
    }
  }
  return result;
}
