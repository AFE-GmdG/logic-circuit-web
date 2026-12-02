import { DEFAULT_HELP_LANGUAGE, HELP_LANGUAGES } from "./helpLocales";
import type { HelpLanguage, HelpRoute } from "./types";

export const APP_SETTINGS_STORAGE_KEY = "logicCircuit.app.settings";

const HELP_LANGUAGE_SET = new Set<string>(HELP_LANGUAGES);

export function normalizeHelpLanguage(value: unknown): HelpLanguage | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().replace(/_/g, "-").toLowerCase();
  if (!normalized) {
    return null;
  }

  if (HELP_LANGUAGE_SET.has(normalized)) {
    return normalized as HelpLanguage;
  }

  const baseSubtag = normalized.split("-")[0];
  if (HELP_LANGUAGE_SET.has(baseSubtag)) {
    return baseSubtag as HelpLanguage;
  }

  return null;
}

export function sanitizeHelpPath(rawPath: string): string {
  const trimmed = rawPath.trim().replace(/\\/g, "/");
  if (!trimmed) {
    return "";
  }

  const withoutMd = trimmed.replace(/\.md$/i, "");
  const segments = withoutMd
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..");

  return segments.join("/");
}

export function parseHelpHash(rawHash: string): HelpRoute {
  const stripped = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash;
  if (!stripped) {
    return { path: "" };
  }

  const anchorIndex = stripped.indexOf("#");
  const rawPathPart = anchorIndex >= 0 ? stripped.slice(0, anchorIndex) : stripped;
  const rawAnchor = anchorIndex >= 0 ? stripped.slice(anchorIndex + 1).trim() : "";
  const anchor = rawAnchor.length > 0 ? rawAnchor : undefined;

  const hasLeadingSlash = rawPathPart.startsWith("/");
  const sanitized = sanitizeHelpPath(rawPathPart);
  if (!sanitized) {
    return { path: "", anchor };
  }

  const segments = sanitized.split("/");
  const firstSegmentLang = normalizeHelpLanguage(segments[0]);
  if (firstSegmentLang && (hasLeadingSlash || segments.length > 1)) {
    const remainingPath = segments.slice(1).join("/");
    return {
      language: firstSegmentLang,
      path: remainingPath,
      anchor,
    };
  }

  return {
    path: sanitized,
    anchor,
  };
}

export function buildHelpHash(route: HelpRoute): string {
  const sanitizedPath = sanitizeHelpPath(route.path);
  const anchorSuffix = route.anchor ? `#${route.anchor}` : "";

  if (route.language) {
    if (!sanitizedPath) {
      return `#/${route.language}${anchorSuffix}`;
    }
    return `#/${route.language}/${sanitizedPath}${anchorSuffix}`;
  }

  if (!sanitizedPath) {
    return anchorSuffix;
  }

  return `#${sanitizedPath}${anchorSuffix}`;
}

function readAppStoredLanguage(storage?: Pick<Storage, "getItem"> | null): HelpLanguage | null {
  const targetStorage = storage === undefined
    ? (typeof window !== "undefined" ? window.localStorage : null)
    : storage;

  if (!targetStorage) {
    return null;
  }

  try {
    const raw = targetStorage.getItem(APP_SETTINGS_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    const rawLanguage = (parsed as Record<string, unknown>).language;
    if (rawLanguage === "auto") {
      return null;
    }

    return normalizeHelpLanguage(rawLanguage);
  } catch {
    return null;
  }
}

function detectBrowserHelpLanguage(browserLanguages?: readonly string[]): HelpLanguage | null {
  let candidates: readonly string[] = [];

  if (browserLanguages !== undefined) {
    candidates = browserLanguages;
  } else if (typeof window !== "undefined" && window.navigator) {
    if (Array.isArray(window.navigator.languages) && window.navigator.languages.length > 0) {
      candidates = window.navigator.languages;
    } else if (typeof window.navigator.language === "string") {
      candidates = [window.navigator.language];
    }
  }

  for (const candidate of candidates) {
    const normalized = normalizeHelpLanguage(candidate);
    if (normalized) {
      return normalized;
    }
  }

  return null;
}

export type ResolveHelpLanguageOptions = {
  hash?: string;
  search?: string;
  storage?: Pick<Storage, "getItem"> | null;
  browserLanguages?: readonly string[];
};

export function resolveInitialHelpLanguage(options: ResolveHelpLanguageOptions = {}): HelpLanguage {
  const hashValue = options.hash ?? (typeof window !== "undefined" ? window.location.hash : "");
  const routeFromHash = parseHelpHash(hashValue);
  if (routeFromHash.language) {
    return routeFromHash.language;
  }

  const searchValue = options.search ?? (typeof window !== "undefined" ? window.location.search : "");
  if (searchValue) {
    const params = new URLSearchParams(searchValue);
    const queryLang = normalizeHelpLanguage(params.get("lang"));
    if (queryLang) {
      return queryLang;
    }
  }

  const storedLang = readAppStoredLanguage(options.storage);
  if (storedLang) {
    return storedLang;
  }

  const browserLang = detectBrowserHelpLanguage(options.browserLanguages);
  if (browserLang) {
    return browserLang;
  }

  return DEFAULT_HELP_LANGUAGE;
}

export type ResolvedHelpLink = {
  external: boolean;
  href: string;
};

export function resolveRelativeHelpLink(
  href: string,
  currentDocPath: string,
  language: HelpLanguage,
): ResolvedHelpLink {
  const trimmed = href.trim();
  if (!trimmed) {
    return { external: false, href: buildHelpHash({ language, path: currentDocPath }) };
  }

  if (/^(?:https?:|mailto:|tel:)/i.test(trimmed)) {
    return { external: true, href: trimmed };
  }

  if (trimmed.startsWith("#")) {
    const anchor = trimmed.slice(1).trim();
    return {
      external: false,
      href: buildHelpHash({
        language,
        path: currentDocPath,
        anchor: anchor || undefined,
      }),
    };
  }

  const hashIndex = trimmed.indexOf("#");
  const rawPathPart = hashIndex >= 0 ? trimmed.slice(0, hashIndex) : trimmed;
  const rawAnchor = hashIndex >= 0 ? trimmed.slice(hashIndex + 1).trim() : "";
  const anchor = rawAnchor.length > 0 ? rawAnchor : undefined;

  const cleanTarget = rawPathPart.replace(/\\/g, "/").replace(/\.md$/i, "");
  const isRootRelative = cleanTarget.startsWith("/");
  const baseSegments = isRootRelative
    ? []
    : sanitizeHelpPath(currentDocPath).split("/").slice(0, -1);

  const combined = [...baseSegments];
  for (const segment of cleanTarget.split("/")) {
    const part = segment.trim();
    if (!part || part === ".") {
      continue;
    }
    if (part === "..") {
      if (combined.length > 0) {
        combined.pop();
      }
      continue;
    }
    combined.push(part);
  }

  return {
    external: false,
    href: buildHelpHash({
      language,
      path: combined.join("/"),
      anchor,
    }),
  };
}
