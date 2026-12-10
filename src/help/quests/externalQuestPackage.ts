import { parseProjectFileText } from "../../utils/storage/projectFileUtils";

import { HELP_LANGUAGES } from "../helpLocales";
import type { HelpLanguage, HelpLocalizedText, HelpManifest, HelpManifestNode } from "../types";
import { computePackageHash, computeQuestHash } from "./questHash";
import { resolveQuestLocalizedText, validateQuestDefinition } from "./questLoader";
import type { QuestAssetResolver, QuestDefinition, QuestLocalizedText } from "./questTypes";

export const EXTERNAL_QUEST_QUERY_PARAM = "externalQuest";
const EXTERNAL_QUEST_STORAGE_PREFIX = "lcweb-external-quest:";
const EXTERNAL_QUEST_DB_NAME = "lcweb-external-quests";
const EXTERNAL_QUEST_STORE_NAME = "packages";

export type ExternalQuestEntry = {
  id: string;
  slug: string;
  docPath: string;
  questPath: string;
  starterPath: string;
  quest: QuestDefinition;
  questHash: string;
  markdownByLang: Partial<Record<HelpLanguage, string>>;
  defaultMarkdown: string;
};

export type ExternalQuestPackage = {
  id: string;
  title: QuestLocalizedText;
  description?: QuestLocalizedText;
  packageHash: string;
  createdAt: number;
  quests: ExternalQuestEntry[];
  files: Record<string, string>;
  manifest: HelpManifest;
  defaultDocPath: string;
  overviewMarkdown?: Record<HelpLanguage, string>;
};

export type ExternalQuestParseResult =
  | { ok: true; pkg: ExternalQuestPackage }
  | { ok: false; errors: string[] };

type QuestsPackManifest = {
  title?: string | Record<string, string>;
  description?: string | Record<string, string>;
  quests?: string[];
};

function normalizePackagePath(rawPath: string): string {
  return rawPath
    .trim()
    .replace(/\\/g, "/")
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .join("/");
}

function getDirName(filePath: string): string {
  const index = filePath.lastIndexOf("/");
  return index >= 0 ? filePath.slice(0, index) : "";
}

function getBaseName(filePath: string): string {
  const index = filePath.lastIndexOf("/");
  return index >= 0 ? filePath.slice(index + 1) : filePath;
}

function joinPackagePath(dir: string, relPath: string): string {
  const cleanRel = normalizePackagePath(relPath);
  if (!dir) {
    return cleanRel;
  }
  return cleanRel ? `${dir}/${cleanRel}` : dir;
}

function unwrapSingleRootDirectory(files: Map<string, string>): Map<string, string> {
  if (files.size === 0) {
    return files;
  }
  const paths = Array.from(files.keys());
  const firstSegments = new Set<string>();
  for (const entryPath of paths) {
    const slashIndex = entryPath.indexOf("/");
    if (slashIndex <= 0) {
      // Datei liegt direkt im Root -> kein gemeinsamer Wrapper-Ordner
      return files;
    }
    firstSegments.add(entryPath.slice(0, slashIndex));
    if (firstSegments.size > 1) {
      return files;
    }
  }

  const [wrapper] = Array.from(firstSegments);
  // Sprachordner ("de/", "en/") nicht als Wrapper entfernen
  if (HELP_LANGUAGES.includes(wrapper as HelpLanguage)) {
    return files;
  }

  const prefix = `${wrapper}/`;
  const unwrapped = new Map<string, string>();
  for (const [entryPath, content] of files.entries()) {
    unwrapped.set(entryPath.slice(prefix.length), content);
  }
  return unwrapped;
}

function parseLocalizedValue(
  raw: unknown,
  fallbackTitle: string,
): QuestLocalizedText {
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim();
  }
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const result: Record<string, string> = {};
    for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof val === "string" && val.trim() && key.trim()) {
        result[key.trim()] = val.trim();
      }
    }
    if (Object.keys(result).length > 0) {
      return result;
    }
  }
  return fallbackTitle;
}

function toHelpLocalizedText(value: QuestLocalizedText): HelpLocalizedText {
  return {
    de: resolveQuestLocalizedText(value, "de"),
    en: resolveQuestLocalizedText(value, "en"),
  };
}

function resolveFilePath(
  files: ReadonlyMap<string, string>,
  requestedPath: string,
  baseDir: string,
): string | null {
  const normalizedRequested = normalizePackagePath(requestedPath);
  if (!normalizedRequested) {
    return null;
  }

  const candidates = [
    baseDir ? joinPackagePath(baseDir, normalizedRequested) : normalizedRequested,
    normalizedRequested,
  ];

  for (const candidate of candidates) {
    if (files.has(candidate)) {
      return candidate;
    }
  }

  const requestedBase = getBaseName(normalizedRequested).toLowerCase();
  const baseMatches = Array.from(files.keys()).filter(
    (entryPath) => getBaseName(entryPath).toLowerCase() === requestedBase,
  );
  if (baseMatches.length === 1) {
    return baseMatches[0];
  }

  return null;
}

function rewriteCircuitQuestParam(markdown: string, questPath: string): string {
  return markdown.replace(
    /```circuit-quest\r?\n([\s\S]*?)```/g,
    (_fullMatch, body: string) => {
      const lines = body.split(/\r?\n/);
      let replaced = false;
      const updated = lines.map((line) => {
        if (/^\s*quest\s*:/.test(line)) {
          replaced = true;
          return `quest: ${questPath}`;
        }
        return line;
      });
      if (!replaced) {
        updated.unshift(`quest: ${questPath}`);
      }
      return `\`\`\`circuit-quest\n${updated.join("\n")}\n\`\`\``;
    },
  );
}

function generateDefaultQuestMarkdown(
  quest: QuestDefinition,
  questPath: string,
  lang: HelpLanguage,
): string {
  const lines: string[] = [
    `# ${resolveQuestLocalizedText(quest.title, lang)}`,
    "",
    resolveQuestLocalizedText(quest.summary, lang),
    "",
    "```circuit-quest",
    `quest: ${questPath}`,
    "```",
  ];

  if (quest.hints.length > 0) {
    lines.push("", `## ${lang === "de" ? "Hinweise" : "Hints"}`, "");
    quest.hints.forEach((hint, index) => {
      const label = lang === "de" ? `Hinweis ${index + 1}` : `Hint ${index + 1}`;
      lines.push(
        "<details>",
        `<summary>${label}</summary>`,
        "",
        resolveQuestLocalizedText(hint, lang),
        "",
        "</details>",
        "",
      );
    });
  }

  return lines.join("\n");
}

function findQuestMarkdown(
  files: ReadonlyMap<string, string>,
  questPath: string,
  quest: QuestDefinition,
): {
  markdownByLang: Partial<Record<HelpLanguage, string>>;
  defaultMarkdown: string;
} {
  const dir = getDirName(questPath);
  const fileName = getBaseName(questPath);
  const stem = fileName.replace(/\.quest\.json$/i, "");
  const markdownByLang: Partial<Record<HelpLanguage, string>> = {};

  for (const lang of HELP_LANGUAGES) {
    const candidates = [
      dir ? `${dir}/${lang}/${stem}.md` : `${lang}/${stem}.md`,
      `${lang}/${stem}.md`,
      `${lang}/quests/${stem}.md`,
      dir ? `${dir}/${stem}.${lang}.md` : `${stem}.${lang}.md`,
      `${stem}.${lang}.md`,
    ];
    for (const candidate of candidates) {
      const content = files.get(candidate);
      if (content !== undefined) {
        markdownByLang[lang] = rewriteCircuitQuestParam(content, questPath);
        break;
      }
    }
  }

  // Sprachunabhängiger Fallback: <stem>.md im selben Verzeichnis oder Root
  const genericCandidates = [
    dir ? `${dir}/${stem}.md` : `${stem}.md`,
    `${stem}.md`,
  ];
  let genericMarkdown: string | undefined;
  for (const candidate of genericCandidates) {
    const content = files.get(candidate);
    if (content !== undefined) {
      genericMarkdown = rewriteCircuitQuestParam(content, questPath);
      break;
    }
  }

  if (genericMarkdown) {
    for (const lang of HELP_LANGUAGES) {
      if (!markdownByLang[lang]) {
        markdownByLang[lang] = genericMarkdown;
      }
    }
  }

  for (const lang of HELP_LANGUAGES) {
    if (!markdownByLang[lang]) {
      markdownByLang[lang] = generateDefaultQuestMarkdown(quest, questPath, lang);
    }
  }

  const defaultMarkdown = markdownByLang.de ?? markdownByLang.en ?? "";
  return { markdownByLang, defaultMarkdown };
}

function buildOverviewMarkdown(
  title: QuestLocalizedText,
  description: QuestLocalizedText | undefined,
  quests: readonly ExternalQuestEntry[],
  lang: HelpLanguage,
): string {
  const lines: string[] = [
    `# ${resolveQuestLocalizedText(title, lang)}`,
    "",
  ];
  const resolvedDesc = description ? resolveQuestLocalizedText(description, lang) : "";
  if (resolvedDesc) {
    lines.push(resolvedDesc, "");
  } else {
    lines.push(
      lang === "de"
        ? "Externes Aufgabenpaket mit den folgenden interaktiven Schaltungs-Quests:"
        : "External quest package containing the following interactive circuit quests:",
      "",
    );
  }
  lines.push("```quest-overview");
  for (const entry of quests) {
    lines.push(`${entry.questPath} | ${entry.docPath}`);
  }
  lines.push("```", "");
  return lines.join("\n");
}

function sanitizeSlug(raw: string, usedSlugs: Set<string>): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "quest";

  let candidate = base;
  let counter = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  usedSlugs.add(candidate);
  return candidate;
}

/**
 * Parst und validiert ein externes Quest-Paket (Ordner, Einzelfiles oder ZIP-Einträge).
 */
export function parseExternalQuestFiles(
  rawFiles: ReadonlyMap<string, string> | Record<string, string>,
  fallbackTitle = "Externes Quest-Paket",
): ExternalQuestParseResult {
  const normalizedMap = new Map<string, string>();
  const entries = rawFiles instanceof Map ? Array.from(rawFiles.entries()) : Object.entries(rawFiles);
  for (const [rawPath, content] of entries) {
    const cleanPath = normalizePackagePath(rawPath);
    if (cleanPath) {
      normalizedMap.set(cleanPath, content);
    }
  }

  if (normalizedMap.size === 0) {
    return { ok: false, errors: ["Keine Dateien im ausgewählten Quest-Paket gefunden."] };
  }

  const files = unwrapSingleRootDirectory(normalizedMap);
  const errors: string[] = [];

  // Optionales quests-pack.json einlesen
  const packManifestEntry = Array.from(files.keys()).find(
    (entryPath) => getBaseName(entryPath).toLowerCase() === "quests-pack.json",
  );
  const packManifestText = packManifestEntry ? files.get(packManifestEntry) : undefined;
  let packManifest: QuestsPackManifest | undefined;

  if (packManifestText !== undefined) {
    try {
      const parsed: unknown = JSON.parse(packManifestText);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        errors.push("'quests-pack.json' muss ein JSON-Objekt sein.");
      } else {
        packManifest = parsed as QuestsPackManifest;
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      errors.push(`'quests-pack.json' ist ungültig: ${msg}`);
    }
  }

  let questJsonPaths = Array.from(files.keys())
    .filter((entryPath) => entryPath.toLowerCase().endsWith(".quest.json"))
    .sort((a, b) => a.localeCompare(b));

  if (questJsonPaths.length === 0) {
    return {
      ok: false,
      errors: [
        ...errors,
        "Keine '*.quest.json'-Datei gefunden. Ein externes Quest benötigt mindestens eine .quest.json- und eine zugehörige .lcweb-Datei.",
      ],
    };
  }

  // Optionale Sortierung gemäß quests-pack.json
  if (Array.isArray(packManifest?.quests) && packManifest.quests.length > 0) {
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const rel of packManifest.quests) {
      if (typeof rel !== "string") {
        continue;
      }
      const resolved = resolveFilePath(files, rel, "");
      if (resolved && !seen.has(resolved)) {
        ordered.push(resolved);
        seen.add(resolved);
      }
    }
    for (const remaining of questJsonPaths) {
      if (!seen.has(remaining)) {
        ordered.push(remaining);
      }
    }
    questJsonPaths = ordered;
  }

  const usedSlugs = new Set<string>();
  const parsedQuests: ExternalQuestEntry[] = [];
  const filesRecord: Record<string, string> = {};
  for (const [entryPath, content] of files.entries()) {
    filesRecord[entryPath] = content;
  }

  for (const questPath of questJsonPaths) {
    const questJsonText = files.get(questPath) ?? "";
    let quest: QuestDefinition;
    try {
      const rawJson: unknown = JSON.parse(questJsonText);
      quest = validateQuestDefinition(rawJson);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      errors.push(`Fehler in '${questPath}': ${msg}`);
      continue;
    }

    const baseDir = getDirName(questPath);
    const resolvedStarterPath = resolveFilePath(files, quest.starterSrc, baseDir);
    if (!resolvedStarterPath) {
      errors.push(
        `Starter-Schaltung '${quest.starterSrc}' für '${questPath}' nicht gefunden.`,
      );
      continue;
    }

    const starterText = files.get(resolvedStarterPath) ?? "";
    try {
      parseProjectFileText(starterText);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      errors.push(`Ungültige Starter-Schaltung '${resolvedStarterPath}': ${msg}`);
      continue;
    }

    // Quest mit aufgelöstem Pfad zur Starter-Schaltung versehen
    const normalizedQuest: QuestDefinition = {
      ...quest,
      starterSrc: resolvedStarterPath,
    };
    // Aktualisierte Quest-Definition in filesRecord ablegen, falls starterSrc relativ aufgelöst wurde
    if (resolvedStarterPath !== quest.starterSrc) {
      filesRecord[questPath] = JSON.stringify(normalizedQuest, null, 2);
    }

    const { markdownByLang, defaultMarkdown } = findQuestMarkdown(files, questPath, normalizedQuest);
    const questHash = computeQuestHash({
      questJsonText,
      starterCircuitText: starterText,
    });
    const slug = sanitizeSlug(normalizedQuest.id, usedSlugs);

    parsedQuests.push({
      id: normalizedQuest.id,
      slug,
      docPath: `external/${slug}`,
      questPath,
      starterPath: resolvedStarterPath,
      quest: normalizedQuest,
      questHash,
      markdownByLang,
      defaultMarkdown,
    });
  }

  if (errors.length > 0 || parsedQuests.length === 0) {
    return {
      ok: false,
      errors: errors.length > 0 ? errors : ["Keine gültigen Quests im Paket gefunden."],
    };
  }

  const packageTitle = packManifest?.title
    ? parseLocalizedValue(packManifest.title, fallbackTitle)
    : parsedQuests.length === 1
      ? parsedQuests[0].quest.title
      : { de: fallbackTitle, en: fallbackTitle };

  const packageDescription = packManifest?.description
    ? parseLocalizedValue(packManifest.description, "")
    : undefined;

  const packageHash = computePackageHash(
    parsedQuests.map((entry) => ({
      path: entry.questPath,
      questHash: entry.questHash,
    })),
    packManifestText,
  );

  const isMultiQuest = parsedQuests.length > 1;
  const defaultDocPath = isMultiQuest ? "external/overview" : parsedQuests[0].docPath;

  const overviewMarkdown = isMultiQuest
    ? {
      de: buildOverviewMarkdown(packageTitle, packageDescription, parsedQuests, "de"),
      en: buildOverviewMarkdown(packageTitle, packageDescription, parsedQuests, "en"),
    }
    : undefined;

  const questNodes: HelpManifestNode[] = parsedQuests.map((entry) => ({
    id: `external-${entry.slug}`,
    title: toHelpLocalizedText(entry.quest.title),
    path: entry.docPath,
  }));

  const tree: HelpManifestNode[] = isMultiQuest
    ? [
      {
        id: "external-pack",
        title: toHelpLocalizedText(packageTitle),
        children: [
          {
            id: "external-overview",
            title: { de: "Übersicht", en: "Overview" },
            path: "external/overview",
          },
          ...questNodes,
        ],
      },
    ]
    : questNodes;

  const manifest: HelpManifest = {
    defaultPath: defaultDocPath,
    languages: ["de", "en"],
    defaultLanguage: "de",
    tree,
  };

  return {
    ok: true,
    pkg: {
      id: `external-${packageHash.slice(0, 12)}`,
      title: packageTitle,
      description: packageDescription,
      packageHash,
      createdAt: Date.now(),
      quests: parsedQuests,
      files: filesRecord,
      manifest,
      defaultDocPath,
      overviewMarkdown,
    },
  };
}

/**
 * Erstellt einen In-Memory-QuestAssetResolver für ein geladenes externes Quest-Paket.
 */
export function createExternalQuestAssetResolver(
  files: Record<string, string>,
): QuestAssetResolver {
  const entries = Object.entries(files);
  const exactMap = new Map<string, string>();
  const lowerMap = new Map<string, string>();

  for (const [rawPath, content] of entries) {
    const clean = normalizePackagePath(rawPath);
    if (clean) {
      exactMap.set(clean, content);
      lowerMap.set(clean.toLowerCase(), content);
    }
  }

  return {
    async readText(relativePath: string): Promise<string> {
      const clean = normalizePackagePath(relativePath);
      const direct = exactMap.get(clean) ?? lowerMap.get(clean.toLowerCase());
      if (direct !== undefined) {
        return direct;
      }

      const targetBase = getBaseName(clean).toLowerCase();
      const baseMatches = entries.filter(
        ([entryPath]) => getBaseName(entryPath).toLowerCase() === targetBase,
      );
      if (baseMatches.length === 1) {
        return baseMatches[0][1];
      }

      throw new Error(`Externe Quest-Datei nicht gefunden: ${relativePath}`);
    },
  };
}

function createPackageToken(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
    if (typeof localStorage !== "undefined") {
      return localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function openExternalQuestDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(EXTERNAL_QUEST_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(EXTERNAL_QUEST_STORE_NAME)) {
          db.createObjectStore(EXTERNAL_QUEST_STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeToIndexedDb(token: string, pkg: ExternalQuestPackage): Promise<boolean> {
  const db = await openExternalQuestDb();
  if (!db) {
    return false;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(EXTERNAL_QUEST_STORE_NAME, "readwrite");
      const store = tx.objectStore(EXTERNAL_QUEST_STORE_NAME);
      store.put(pkg, token);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

async function readFromIndexedDb(token: string): Promise<ExternalQuestPackage | null> {
  const db = await openExternalQuestDb();
  if (!db) {
    return null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(EXTERNAL_QUEST_STORE_NAME, "readonly");
      const store = tx.objectStore(EXTERNAL_QUEST_STORE_NAME);
      const req = store.get(token);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as ExternalQuestPackage | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

/**
 * Speichert ein externes Quest-Paket für den Same-Origin-Handoff (`index.html` -> `help.html`).
 */
export async function storeExternalQuestPackage(pkg: ExternalQuestPackage): Promise<string | null> {
  const token = createPackageToken();
  const storedInIdb = await writeToIndexedDb(token, pkg);
  if (storedInIdb) {
    return token;
  }

  const storage = getSafeLocalStorage();
  if (!storage) {
    return null;
  }

  try {
    storage.setItem(`${EXTERNAL_QUEST_STORAGE_PREFIX}${token}`, JSON.stringify(pkg));
    return token;
  } catch {
    return null;
  }
}

/**
 * Lädt ein zuvor gespeichertes externes Quest-Paket anhand seines Tokens.
 */
export async function loadExternalQuestPackage(token: string): Promise<ExternalQuestPackage | null> {
  const trimmed = token.trim();
  if (!trimmed) {
    return null;
  }

  const fromIdb = await readFromIndexedDb(trimmed);
  if (fromIdb) {
    return fromIdb;
  }

  const storage = getSafeLocalStorage();
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(`${EXTERNAL_QUEST_STORAGE_PREFIX}${trimmed}`);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<ExternalQuestPackage>;
    if (!parsed || !Array.isArray(parsed.quests) || !parsed.manifest || !parsed.files) {
      return null;
    }
    return parsed as ExternalQuestPackage;
  } catch {
    return null;
  }
}

/**
 * Erzeugt die Ziel-URL für `help.html` mit externem Quest-Paket-Token.
 */
export function buildExternalQuestHelpUrl(token: string, language?: string): string {
  const cleanLang = language ? language.trim().toLowerCase() : "";
  const hash = cleanLang ? `#/${cleanLang}` : "";
  return `./help.html?${EXTERNAL_QUEST_QUERY_PARAM}=${encodeURIComponent(token)}${hash}`;
}
