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
  symbolError: string;
  sandboxLoading: string;
  sandboxError: string;
  sandboxRetry: string;
  sandboxPlay: string;
  sandboxPause: string;
  sandboxStep: string;
  sandboxStop: string;
  sandboxReset: string;
  sandboxMaximize: string;
  sandboxPaletteLabel: string;
  sandboxPaletteDisabledHint: string;
  sandboxPaletteToggle: string;
  sandboxPaletteTitle: string;
  sandboxCategoryIo: string;
  sandboxCategoryDisplays: string;
  sandboxCategoryGates: string;
  sandboxStatusRunning: string;
  sandboxStatusPaused: string;
  sandboxStatusStopped: string;
  sandboxCircuitSelect: string;
  playgroundLoading: string;
  playgroundError: string;
  playgroundRetry: string;
  playgroundTitle: string;
  playgroundInputs: string;
  playgroundOutputs: string;
  playgroundFilterLabel: string;
  playgroundFilterPlaceholder: string;
  playgroundInvertFilter: string;
  playgroundReset: string;
  playgroundPresetsLabel: string;
  playgroundAllRowsPreset: string;
  playgroundMatchesLabel: string;
  playgroundOfLabel: string;
  playgroundTruncatedNotice: string;
  playgroundNoMatches: string;
  playgroundNoPins: string;
  playgroundOscillationError: string;
  playgroundNonCombinationalTitle: string;
  playgroundNonCombinationalBody: string;
  playgroundReasonFeedback: string;
  playgroundReasonStateful: string;
  playgroundSortHint: string;
  playgroundMultilineToggle: string;
  playgroundSingleLineToggle: string;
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
    symbolError: "Bauteilsymbol konnte nicht dargestellt werden",
    sandboxLoading: "Schaltungs-Sandbox wird geladen...",
    sandboxError: "Schaltungs-Sandbox konnte nicht geladen werden",
    sandboxRetry: "Erneut laden",
    sandboxPlay: "Start",
    sandboxPause: "Pause",
    sandboxStep: "Schritt",
    sandboxStop: "Stopp",
    sandboxReset: "Zurücksetzen",
    sandboxMaximize: "Im Editor öffnen",
    sandboxPaletteLabel: "Bauteile per Drag & Drop platzieren",
    sandboxPaletteDisabledHint: "Simulation stoppen, um Bauteile hinzuzufügen",
    sandboxPaletteToggle: "Bauteile ein-/ausblenden",
    sandboxPaletteTitle: "Bauteile",
    sandboxCategoryIo: "Ein- & Ausgänge",
    sandboxCategoryDisplays: "Anzeigen & Speicher",
    sandboxCategoryGates: "Logikgatter",
    sandboxStatusRunning: "Läuft",
    sandboxStatusPaused: "Pausiert",
    sandboxStatusStopped: "Gestoppt",
    sandboxCircuitSelect: "Aktive Schaltung wählen",
    playgroundLoading: "Wahrheitstabellen-Playground wird geladen...",
    playgroundError: "Wahrheitstabellen-Playground konnte nicht geladen werden",
    playgroundRetry: "Erneut laden",
    playgroundTitle: "Wahrheitstabellen-Filter-Playground",
    playgroundInputs: "Eingänge",
    playgroundOutputs: "Ausgänge",
    playgroundFilterLabel: "validators-Filterausdruck",
    playgroundFilterPlaceholder: "z. B. Sum == (A ^ B) && Carry == (A & B)",
    playgroundInvertFilter: "Filter invertieren",
    playgroundReset: "Zurücksetzen",
    playgroundPresetsLabel: "Beispiel-Filter",
    playgroundAllRowsPreset: "Alle Zeilen",
    playgroundMatchesLabel: "Treffer",
    playgroundOfLabel: "von",
    playgroundTruncatedNotice: "Ausgabe auf das Anzeigelimit gekürzt.",
    playgroundNoMatches: "Keine Zeilen erfüllen den aktuellen Filterausdruck.",
    playgroundNoPins: "Diese Schaltung besitzt keine benannten Eingangs- und Ausgangs-Pins.",
    playgroundOscillationError: "Die Schaltung schwingt (Oszillation erkannt) und konnte nicht stabil ausgewertet werden.",
    playgroundNonCombinationalTitle: "Warnung: Schaltung ist nicht rein kombinatorisch",
    playgroundNonCombinationalBody:
      "Eine Wahrheitstabelle setzt rein kombinatorisches Verhalten voraus. " +
      "Folgende zustandsbehaftete Elemente oder Rückkopplungen wurden erkannt:",
    playgroundReasonFeedback: "Rückkopplungsschleife",
    playgroundReasonStateful: "Zustandsbehaftetes Bauteil",
    playgroundSortHint: "Klicken zum Sortieren, Shift+Klick für Mehrfachsortierung",
    playgroundMultilineToggle: "Mehrzeilig",
    playgroundSingleLineToggle: "Einzeilig",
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
    symbolError: "Could not render circuit symbol",
    sandboxLoading: "Loading circuit sandbox...",
    sandboxError: "Failed to load circuit sandbox",
    sandboxRetry: "Retry",
    sandboxPlay: "Play",
    sandboxPause: "Pause",
    sandboxStep: "Step",
    sandboxStop: "Stop",
    sandboxReset: "Reset",
    sandboxMaximize: "Open in Editor",
    sandboxPaletteLabel: "Drag components onto canvas",
    sandboxPaletteDisabledHint: "Stop simulation to add components",
    sandboxPaletteToggle: "Toggle components palette",
    sandboxPaletteTitle: "Components",
    sandboxCategoryIo: "Inputs & Outputs",
    sandboxCategoryDisplays: "Displays & Memory",
    sandboxCategoryGates: "Logic Gates",
    sandboxStatusRunning: "Running",
    sandboxStatusPaused: "Paused",
    sandboxStatusStopped: "Stopped",
    sandboxCircuitSelect: "Select active circuit",
    playgroundLoading: "Loading truth table playground...",
    playgroundError: "Failed to load truth table playground",
    playgroundRetry: "Retry",
    playgroundTitle: "Truth Table Filter Playground",
    playgroundInputs: "Inputs",
    playgroundOutputs: "Outputs",
    playgroundFilterLabel: "validators filter expression",
    playgroundFilterPlaceholder: "e.g. Sum == (A ^ B) && Carry == (A & B)",
    playgroundInvertFilter: "Invert filter",
    playgroundReset: "Reset",
    playgroundPresetsLabel: "Preset filters",
    playgroundAllRowsPreset: "All rows",
    playgroundMatchesLabel: "Matches",
    playgroundOfLabel: "of",
    playgroundTruncatedNotice: "Output truncated to display limit.",
    playgroundNoMatches: "No rows match the current filter expression.",
    playgroundNoPins: "This circuit has no named input and output pins.",
    playgroundOscillationError: "The circuit oscillates and could not settle to a stable truth table.",
    playgroundNonCombinationalTitle: "Warning: Circuit is not purely combinational",
    playgroundNonCombinationalBody: "Truth tables require purely combinational logic. The following stateful elements or feedback loops were detected:",
    playgroundReasonFeedback: "Feedback loop",
    playgroundReasonStateful: "Stateful component",
    playgroundSortHint: "Click to sort column, Shift+Click for multi-column sort",
    playgroundMultilineToggle: "Multiline",
    playgroundSingleLineToggle: "Single line",
  },
};

export function getHelpUiStrings(language: HelpLanguage): HelpUiStrings {
  return HELP_UI_STRINGS[language];
}
