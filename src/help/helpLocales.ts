import type { HelpLanguage } from "./types";

export const HELP_LANGUAGES: readonly HelpLanguage[] = ["de", "en"];

export const HELP_LANGUAGE_NATIVE_NAMES: Record<HelpLanguage, string> = {
  de: "Deutsch",
  en: "English",
};

export const DEFAULT_HELP_LANGUAGE: HelpLanguage = "en";

export type HelpUiStrings = {
  documentTitle: string;
  brandTitle: string;
  helpBadge: string;
  languageSwitcherLabel: string;
  languageMenuHeader: string;
  backToApp: string;
  loadingDocument: string;
  manifestErrorTitle: string;
  manifestErrorBody: string;
  notFoundTitle: string;
  notFoundBody: string;
  retryButton: string;
  homeButton: string;
  fallbackNotice: string;
  requestedPathLabel: string;
  copyCode: string;
  copiedCode: string;
  copyHeadingLink: string;
  mermaidLoading: string;
  mermaidError: string;
  sidebarToggle: string;
  sidebarClose: string;
  sidebarLabel: string;
  tocTitle: string;
  breadcrumbsLabel: string;
  prevPage: string;
  nextPage: string;
  searchPlaceholder: string;
  searchClear: string;
  searchLoading: string;
  searchNoResults: string;
  searchResultsLabel: string;
};

const HELP_UI_STRINGS: Record<HelpLanguage, HelpUiStrings> = {
  de: {
    documentTitle: "Logic Circuit Web – Hilfe",
    brandTitle: "Logic Circuit Web",
    helpBadge: "Hilfe",
    languageSwitcherLabel: "Sprache der Hilfe umschalten",
    languageMenuHeader: "Sprache",
    backToApp: "Zurück zur App",
    loadingDocument: "Hilfeseite wird geladen...",
    manifestErrorTitle: "Hilfe-Index konnte nicht geladen werden",
    manifestErrorBody: "Die Strukturdatei der Online-Hilfe (manifest.json) konnte nicht abgerufen werden.",
    notFoundTitle: "Hilfeseite nicht gefunden",
    notFoundBody: "Die angeforderte Hilfeseite existiert nicht oder konnte nicht geladen werden.",
    retryButton: "Erneut versuchen",
    homeButton: "Zur Startseite",
    fallbackNotice: "Dieser Artikel liegt noch nicht auf Deutsch vor und wird in der Fallback-Sprache (Englisch) angezeigt.",
    requestedPathLabel: "Angeforderter Pfad",
    copyCode: "Kopieren",
    copiedCode: "Kopiert",
    copyHeadingLink: "Link zu diesem Abschnitt",
    mermaidLoading: "Diagramm wird gerendert...",
    mermaidError: "Mermaid-Diagramm konnte nicht gerendert werden",
    sidebarToggle: "Navigation umschalten",
    sidebarClose: "Navigation schließen",
    sidebarLabel: "Handbuch-Navigation",
    tocTitle: "Auf dieser Seite",
    breadcrumbsLabel: "Brotkrümel-Navigation",
    prevPage: "Vorheriges Kapitel",
    nextPage: "Nächstes Kapitel",
    searchPlaceholder: "Hilfe durchsuchen...",
    searchClear: "Suche leeren",
    searchLoading: "Suchindex wird geladen...",
    searchNoResults: "Keine passenden Hilfeseiten gefunden.",
    searchResultsLabel: "Suchergebnisse",
  },
  en: {
    documentTitle: "Logic Circuit Web – Help",
    brandTitle: "Logic Circuit Web",
    helpBadge: "Help",
    languageSwitcherLabel: "Switch help language",
    languageMenuHeader: "Language",
    backToApp: "Back to App",
    loadingDocument: "Loading help page...",
    manifestErrorTitle: "Failed to load help index",
    manifestErrorBody: "The online help structure file (manifest.json) could not be fetched.",
    notFoundTitle: "Help page not found",
    notFoundBody: "The requested help page does not exist or could not be loaded.",
    retryButton: "Retry",
    homeButton: "Go to Start Page",
    fallbackNotice: "This article is not yet available in English and is shown in the fallback language.",
    requestedPathLabel: "Requested path",
    copyCode: "Copy",
    copiedCode: "Copied",
    copyHeadingLink: "Link to this section",
    mermaidLoading: "Rendering diagram...",
    mermaidError: "Failed to render Mermaid diagram",
    sidebarToggle: "Toggle navigation",
    sidebarClose: "Close navigation",
    sidebarLabel: "Help navigation",
    tocTitle: "On this page",
    breadcrumbsLabel: "Breadcrumb navigation",
    prevPage: "Previous chapter",
    nextPage: "Next chapter",
    searchPlaceholder: "Search help...",
    searchClear: "Clear search",
    searchLoading: "Loading search index...",
    searchNoResults: "No matching help pages found.",
    searchResultsLabel: "Search results",
  },
};

export function getHelpUiStrings(language: HelpLanguage): HelpUiStrings {
  return HELP_UI_STRINGS[language];
}
