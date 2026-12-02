export type HelpLanguage = "de" | "en";

export type HelpLocalizedText = Record<HelpLanguage, string>;

export type HelpManifestNode = {
  id: string;
  title: HelpLocalizedText;
  path?: string;
  children?: readonly HelpManifestNode[];
};

export type HelpManifest = {
  defaultPath: string;
  languages: readonly HelpLanguage[];
  defaultLanguage: HelpLanguage;
  tree: readonly HelpManifestNode[];
};

export type HelpRoute = {
  path: string;
  anchor?: string;
  language?: HelpLanguage;
};

export type HelpDocumentResult = {
  path: string;
  requestedLanguage: HelpLanguage;
  resolvedLanguage: HelpLanguage;
  isFallback: boolean;
  markdown: string;
};
