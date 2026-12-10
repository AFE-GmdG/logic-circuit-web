import type React from "react";

import type { HelpLanguage } from "../types";
import CircuitQuestPlugin from "./circuitQuestPlugin";
import CircuitSandboxPlugin from "./circuitSandboxPlugin";
import CircuitSymbolPlugin from "./circuitSymbolPlugin";
import MermaidPlugin from "./mermaidPlugin";
import QuestOverviewPlugin from "./questOverviewPlugin";
import TruthTablePlaygroundPlugin from "./truthTablePlaygroundPlugin";

export type MarkdownPluginProps = {
  language: string;
  rawContent: string;
  params: Record<string, string>;
  helpLanguage: HelpLanguage;
  currentDocPath: string;
};

export type MarkdownPluginRenderer = React.ComponentType<MarkdownPluginProps>;

const pluginRegistry = new Map<string, MarkdownPluginRenderer>();

function normalizePluginLanguage(lang: string): string {
  return lang.trim().toLowerCase();
}

export function registerMarkdownPlugin(lang: string, renderer: MarkdownPluginRenderer): void {
  const key = normalizePluginLanguage(lang);
  if (!key) {
    return;
  }
  pluginRegistry.set(key, renderer);
}

export function unregisterMarkdownPlugin(lang: string): void {
  const key = normalizePluginLanguage(lang);
  if (!key) {
    return;
  }
  pluginRegistry.delete(key);
}

export function getMarkdownPlugin(lang: string): MarkdownPluginRenderer | null {
  const key = normalizePluginLanguage(lang);
  if (!key) {
    return null;
  }
  return pluginRegistry.get(key) ?? null;
}

export function listRegisteredMarkdownPlugins(): readonly string[] {
  return Array.from(pluginRegistry.keys()).sort();
}

export function parsePluginParams(rawContent: string): Record<string, string> {
  const params: Record<string, string> = {};
  const lines = rawContent.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const colonIndex = trimmed.indexOf(":");
    if (colonIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, colonIndex).trim();
    let value = trimmed.slice(colonIndex + 1).trim();

    if (
      (value.startsWith("\"") && value.endsWith("\"") && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1);
    }

    if (key) {
      params[key] = value;
    }
  }

  return params;
}

// Standard-Plugins registrieren
registerMarkdownPlugin("mermaid", MermaidPlugin);
registerMarkdownPlugin("circuit-symbol", CircuitSymbolPlugin);
registerMarkdownPlugin("circuit-sandbox", CircuitSandboxPlugin);
registerMarkdownPlugin("circuit-quest", CircuitQuestPlugin);
registerMarkdownPlugin("quest-overview", QuestOverviewPlugin);
registerMarkdownPlugin("truth-table-playground", TruthTablePlaygroundPlugin);
