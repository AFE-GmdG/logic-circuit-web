import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import CircuitTestSocket from "../simulation/truthTable/circuitTestSocket";
import ExpressionParser from "../simulation/truthTable/expressionParser";
import { HELP_CONTEXT_TARGETS } from "../utils/openHelp";
import { parseProjectFileText } from "../utils/storage/projectFileUtils";

import { parseCircuitSandboxConfig, resolveInitialCircuitId } from "../help/helpCircuitLoader";
import { flattenManifestNodes } from "../help/helpLoader";
import { extractMarkdownHeadings } from "../help/helpSearchIndex";
import { parseInlineCircuitSymbol, resolveCircuitSymbolSpec } from "../help/plugins/circuitSymbolParser";
import { parsePluginParams } from "../help/plugins/pluginRegistry";
import { parseTruthTablePlaygroundConfig } from "../help/plugins/truthTablePlaygroundPlugin";
import type { HelpManifest } from "../help/types";

const HELP_ROOT = path.resolve(process.cwd(), "public/help");

function collectMarkdownFiles(dir: string): string[] {
  const files: string[] = [];
  if (!fs.existsSync(dir)) {
    return files;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractFencedBlocks(markdown: string, targetLang: string): string[] {
  const blocks: string[] = [];
  const lines = markdown.split(/\r?\n/);
  let inTargetBlock = false;
  let current: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!inTargetBlock) {
      if (trimmed === `\`\`\`${targetLang}`) {
        inTargetBlock = true;
        current = [];
      }
      continue;
    }

    if (trimmed === "```") {
      blocks.push(current.join("\n"));
      inTargetBlock = false;
      current = [];
    } else {
      current.push(line);
    }
  }

  return blocks;
}

function extractInlineCodeSpansOutsideFences(markdown: string): string[] {
  const spans: string[] = [];
  const lines = markdown.split(/\r?\n/);
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(```|~~~)/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }

    const matches = line.matchAll(/`([^`]+)`/g);
    for (const match of matches) {
      spans.push(match[1]);
    }
  }

  return spans;
}

describe("Online Help Content Integrity (US-036 / T-120)", () => {
  it("resolves every manifest.json path in both German and English", () => {
    const manifestPath = path.join(HELP_ROOT, "manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as HelpManifest;
    const nodes = flattenManifestNodes(manifest.tree).filter((node) => Boolean(node.path));

    expect(nodes.length).toBeGreaterThan(0);

    for (const node of nodes) {
      for (const lang of ["de", "en"] as const) {
        const mdPath = path.join(HELP_ROOT, lang, `${node.path}.md`);
        expect(fs.existsSync(mdPath), `Missing help markdown: ${mdPath}`).toBe(true);
        expect(fs.readFileSync(mdPath, "utf-8").trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("validates all circuit-symbol blocks and inline spans across DE and EN docs", () => {
    const mdFiles = [
      ...collectMarkdownFiles(path.join(HELP_ROOT, "de")),
      ...collectMarkdownFiles(path.join(HELP_ROOT, "en")),
    ];

    let validatedCount = 0;

    for (const filePath of mdFiles) {
      const content = fs.readFileSync(filePath, "utf-8");

      for (const block of extractFencedBlocks(content, "circuit-symbol")) {
        const params = parsePluginParams(block);
        const result = resolveCircuitSymbolSpec(params);
        expect(result.ok, `Invalid circuit-symbol block in ${filePath}: ${block}`).toBe(true);
        validatedCount += 1;
      }

      for (const span of extractInlineCodeSpansOutsideFences(content)) {
        const params = parseInlineCircuitSymbol(span);
        if (!params) {
          continue;
        }
        const result = resolveCircuitSymbolSpec(params);
        expect(result.ok, `Invalid inline circuit-symbol "${span}" in ${filePath}`).toBe(true);
        validatedCount += 1;
      }
    }

    expect(validatedCount).toBeGreaterThanOrEqual(20);
  });

  it("validates all circuit-sandbox blocks and referenced .lcweb files across DE and EN docs", () => {
    const mdFiles = [
      ...collectMarkdownFiles(path.join(HELP_ROOT, "de")),
      ...collectMarkdownFiles(path.join(HELP_ROOT, "en")),
    ];

    let sandboxCount = 0;

    for (const filePath of mdFiles) {
      const content = fs.readFileSync(filePath, "utf-8");

      for (const block of extractFencedBlocks(content, "circuit-sandbox")) {
        const params = parsePluginParams(block);
        const configResult = parseCircuitSandboxConfig(params);
        expect(configResult.ok, `Invalid circuit-sandbox config in ${filePath}`).toBe(true);
        if (!configResult.ok) {
          continue;
        }

        const lcwebPath = path.join(HELP_ROOT, configResult.config.src);
        expect(fs.existsSync(lcwebPath), `Missing .lcweb file ${lcwebPath} referenced in ${filePath}`).toBe(true);

        const rawProject = fs.readFileSync(lcwebPath, "utf-8");
        const { project } = parseProjectFileText(rawProject);
        expect(project.logicalCircuits.length).toBeGreaterThan(0);

        if (configResult.config.circuit) {
          const targetId = resolveInitialCircuitId(project, configResult.config.circuit);
          const matched = project.logicalCircuits.some(
            (circuit) =>
              circuit.logicalCircuitId === targetId &&
              (circuit.logicalCircuitId === configResult.config.circuit ||
                circuit.name.toLowerCase() === configResult.config.circuit!.toLowerCase()),
          );
          expect(
            matched,
            `Circuit "${configResult.config.circuit}" not found in ${configResult.config.src} (referenced in ${filePath})`,
          ).toBe(true);
        }

        sandboxCount += 1;
      }
    }

    expect(sandboxCount).toBeGreaterThanOrEqual(9);
  });

  it("validates all truth-table-playground blocks, referenced .lcweb files, and validator presets across DE and EN docs", () => {
    const mdFiles = [
      ...collectMarkdownFiles(path.join(HELP_ROOT, "de")),
      ...collectMarkdownFiles(path.join(HELP_ROOT, "en")),
    ];

    let playgroundCount = 0;

    for (const filePath of mdFiles) {
      const content = fs.readFileSync(filePath, "utf-8");

      for (const block of extractFencedBlocks(content, "truth-table-playground")) {
        const params = parsePluginParams(block);
        const configResult = parseTruthTablePlaygroundConfig(params, block);
        expect(configResult.ok, `Invalid truth-table-playground config in ${filePath}`).toBe(true);
        if (!configResult.ok) {
          continue;
        }

        const lcwebPath = path.join(HELP_ROOT, configResult.config.src);
        expect(fs.existsSync(lcwebPath), `Missing .lcweb file ${lcwebPath} referenced in ${filePath}`).toBe(true);

        const rawProject = fs.readFileSync(lcwebPath, "utf-8");
        const { project } = parseProjectFileText(rawProject);
        const targetId = resolveInitialCircuitId(project, configResult.config.circuit);
        const targetCircuit = project.logicalCircuits.find((c) => c.logicalCircuitId === targetId) ?? project.logicalCircuits[0];
        expect(targetCircuit, `Missing circuit in ${configResult.config.src}`).toBeDefined();

        const socket = new CircuitTestSocket(targetCircuit!, project);
        expect(socket.inputs.length).toBeGreaterThan(0);
        expect(socket.outputs.length).toBeGreaterThan(0);

        const expressionsToValidate = [
          ...(configResult.config.filter.trim() ? [configResult.config.filter] : []),
          ...configResult.config.presets.map((preset) => preset.expression),
        ];

        for (const expr of expressionsToValidate) {
          const parser = new ExpressionParser(socket);
          const pred = parser.parsePredicate(expr, false);
          expect(
            parser.errorCount,
            `Invalid validator expression "${expr}" in ${filePath}: ${parser.errorText}`,
          ).toBe(0);
          expect(pred).not.toBeNull();
        }

        playgroundCount += 1;
      }
    }

    expect(playgroundCount).toBeGreaterThanOrEqual(8);
  });

  it("verifies all HELP_CONTEXT_TARGETS paths and anchors exist in DE and EN docs", () => {
    for (const [contextId, target] of Object.entries(HELP_CONTEXT_TARGETS)) {
      for (const lang of ["de", "en"] as const) {
        const mdPath = path.join(HELP_ROOT, lang, `${target.path}.md`);
        expect(fs.existsSync(mdPath), `Missing target for ${contextId} (${lang}): ${mdPath}`).toBe(true);

        if (target.anchor) {
          const content = fs.readFileSync(mdPath, "utf-8");
          const headings = extractMarkdownHeadings(content);
          expect(
            headings.some((heading) => heading.id === target.anchor),
            `Missing anchor "#${target.anchor}" for ${contextId} in ${mdPath}`,
          ).toBe(true);
        }
      }
    }
  });

  it("documents every MCP tool from toolDefinitions.json plus set_remote_session in DE and EN", () => {
    const toolDefsPath = path.resolve(process.cwd(), "src/mcp/toolDefinitions.json");
    const toolDefs = JSON.parse(fs.readFileSync(toolDefsPath, "utf-8")) as Array<{ name: string }>;
    const expectedTools = ["set_remote_session", ...toolDefs.map((tool) => tool.name)];

    expect(expectedTools.length).toBeGreaterThanOrEqual(18);

    for (const lang of ["de", "en"] as const) {
      const mdPath = path.join(HELP_ROOT, lang, "collaboration/mcp-tools-and-prompts.md");
      const content = fs.readFileSync(mdPath, "utf-8");
      for (const toolName of expectedTools) {
        expect(
          content.includes(`\`${toolName}\``),
          `Missing MCP tool \`${toolName}\` in ${mdPath}`,
        ).toBe(true);
      }
    }
  });
});
