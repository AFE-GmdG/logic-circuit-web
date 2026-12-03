import { flattenManifestNodes, loadHelpDocument } from "./helpLoader";
import { sanitizeHelpPath } from "./helpRouter";
import type { HelpLanguage, HelpManifest, HelpManifestNode } from "./types";

export type HelpHeading = {
  level: 2 | 3 | 4;
  text: string;
  id: string;
};

export type IndexedHelpPage = {
  path: string;
  title: string;
  headings: readonly string[];
  plainText: string;
};

export type HelpSearchHit = {
  path: string;
  title: string;
  snippet: string;
  score: number;
};

const searchIndexCache = new Map<string, readonly IndexedHelpPage[]>();

const CUSTOM_HEADING_ID_REGEX = /\s*\{#([a-zA-Z0-9_-]+)\}\s*$/;

export function parseHeadingCustomId(rawHeading: string): { text: string; customId?: string } {
  const match = rawHeading.match(CUSTOM_HEADING_ID_REGEX);
  if (!match) {
    return { text: rawHeading.trim() };
  }
  return {
    text: rawHeading.slice(0, match.index).trim(),
    customId: match[1],
  };
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

export function slugifyHeading(text: string): string {
  const cleaned = stripInlineMarkdown(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
  return cleaned;
}

export function extractMarkdownHeadings(markdown: string): readonly HelpHeading[] {
  const headings: HelpHeading[] = [];
  const slugCounts = new Map<string, number>();
  let activeFence: string | null = null;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    const fenceMatch = trimmed.match(/^(```+|~~~+)/);
    if (fenceMatch) {
      const fenceMarker = fenceMatch[1].charAt(0);
      if (activeFence === null) {
        activeFence = fenceMarker;
      } else if (activeFence === fenceMarker) {
        activeFence = null;
      }
      continue;
    }

    if (activeFence !== null) {
      continue;
    }

    const headingMatch = trimmed.match(/^(#{2,4})\s+(.+?)(?:\s+#+)?$/);
    if (!headingMatch) {
      continue;
    }

    const level = headingMatch[1].length as 2 | 3 | 4;
    const parsed = parseHeadingCustomId(headingMatch[2]);
    const text = stripInlineMarkdown(parsed.text);
    if (!text) {
      continue;
    }

    const baseSlug = parsed.customId ?? (slugifyHeading(text) || "section");
    const count = slugCounts.get(baseSlug) ?? 0;
    slugCounts.set(baseSlug, count + 1);
    const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;

    headings.push({ level, text, id });
  }

  return headings;
}

export function findManifestTrail(
  tree: readonly HelpManifestNode[],
  targetPath: string,
): readonly HelpManifestNode[] {
  const normalizedTarget = sanitizeHelpPath(targetPath);
  if (!normalizedTarget) {
    return [];
  }

  for (const node of tree) {
    const nodePath = node.path ? sanitizeHelpPath(node.path) : "";
    if (nodePath === normalizedTarget) {
      return [node];
    }
    if (node.children && node.children.length > 0) {
      const childTrail = findManifestTrail(node.children, normalizedTarget);
      if (childTrail.length > 0) {
        return [node, ...childTrail];
      }
    }
  }

  return [];
}

export function getAdjacentManifestNodes(
  tree: readonly HelpManifestNode[],
  targetPath: string,
): { prev: HelpManifestNode | null; next: HelpManifestNode | null } {
  const normalizedTarget = sanitizeHelpPath(targetPath);
  const flat = flattenManifestNodes(tree);
  const index = flat.findIndex((node) => (
    node.path ? sanitizeHelpPath(node.path) === normalizedTarget : false
  ));

  if (index < 0) {
    return { prev: null, next: null };
  }

  return {
    prev: index > 0 ? flat[index - 1] : null,
    next: index < flat.length - 1 ? flat[index + 1] : null,
  };
}

export function stripMarkdownForSearch(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, " $1 ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, " $1 ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\s*\{#[a-zA-Z0-9_-]+\}/g, "")
    .replace(/[`*_~>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSearchSnippet(plainText: string, terms: readonly string[]): string {
  if (!plainText) {
    return "";
  }

  const lowerText = plainText.toLowerCase();
  let matchIndex = -1;
  for (const term of terms) {
    const idx = lowerText.indexOf(term);
    if (idx >= 0 && (matchIndex < 0 || idx < matchIndex)) {
      matchIndex = idx;
    }
  }

  const maxLen = 140;
  if (matchIndex < 0) {
    return plainText.length > maxLen ? `${plainText.slice(0, maxLen - 1)}…` : plainText;
  }

  const start = Math.max(0, matchIndex - 45);
  const end = Math.min(plainText.length, start + maxLen);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < plainText.length ? "…" : "";
  return `${prefix}${plainText.slice(start, end).trim()}${suffix}`;
}

export function searchIndexedPages(
  pages: readonly IndexedHelpPage[],
  query: string,
  maxResults = 12,
): readonly HelpSearchHit[] {
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 0);

  if (terms.length === 0) {
    return [];
  }

  const hits: HelpSearchHit[] = [];

  for (const page of pages) {
    const lowerTitle = page.title.toLowerCase();
    const lowerHeadings = page.headings.map((h) => h.toLowerCase());
    const lowerBody = page.plainText.toLowerCase();

    let matchesAll = true;
    let score = 0;

    for (const term of terms) {
      const inTitle = lowerTitle.includes(term);
      const inHeadings = lowerHeadings.some((h) => h.includes(term));
      const inBody = lowerBody.includes(term);

      if (!inTitle && !inHeadings && !inBody) {
        matchesAll = false;
        break;
      }

      if (inTitle) {
        score += 10;
      }
      if (inHeadings) {
        score += 4;
      }
      if (inBody) {
        score += 1;
      }
    }

    if (!matchesAll) {
      continue;
    }

    hits.push({
      path: page.path,
      title: page.title,
      snippet: buildSearchSnippet(page.plainText, terms),
      score,
    });
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.title.localeCompare(b.title);
  });

  return hits.slice(0, maxResults);
}

export function clearHelpSearchIndexCache(): void {
  searchIndexCache.clear();
}

export async function loadLanguageSearchIndex(
  manifest: HelpManifest,
  language: HelpLanguage,
  baseUrl = "./help",
): Promise<readonly IndexedHelpPage[]> {
  const cacheKey = `${baseUrl}::${language}`;
  const cached = searchIndexCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const nodes = flattenManifestNodes(manifest.tree);
  const results = await Promise.all(
    nodes.map(async (node): Promise<IndexedHelpPage | null> => {
      if (!node.path) {
        return null;
      }
      const normalizedPath = sanitizeHelpPath(node.path);
      try {
        const doc = await loadHelpDocument(normalizedPath, language, manifest.defaultLanguage, baseUrl);
        const headings = extractMarkdownHeadings(doc.markdown).map((h) => h.text);
        return {
          path: doc.path,
          title: node.title[language] || node.title[manifest.defaultLanguage] || doc.path,
          headings,
          plainText: stripMarkdownForSearch(doc.markdown),
        };
      } catch {
        return null;
      }
    }),
  );

  const indexed = results.filter((entry): entry is IndexedHelpPage => entry !== null);
  searchIndexCache.set(cacheKey, indexed);
  return indexed;
}
