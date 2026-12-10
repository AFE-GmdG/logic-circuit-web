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
import { evaluateQuest } from "../help/quests/questEvaluator";
import { validateQuestDefinition } from "../help/quests/questLoader";
import { extractQuestMarkersFromCircuit } from "../help/quests/questMarkers";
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
  let targetFenceLen = 3;
  let outerFenceLen = 0;
  let current: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    const fenceMatch = /^(`{3,})(.*)$/.exec(trimmed);

    if (outerFenceLen > 0) {
      if (fenceMatch && fenceMatch[1].length >= outerFenceLen && !fenceMatch[2].trim()) {
        outerFenceLen = 0;
      }
      continue;
    }

    if (!inTargetBlock) {
      if (fenceMatch) {
        const lang = fenceMatch[2].trim();
        if (lang === targetLang) {
          inTargetBlock = true;
          targetFenceLen = fenceMatch[1].length;
          current = [];
        } else if (fenceMatch[1].length >= 4 || lang.length > 0) {
          outerFenceLen = fenceMatch[1].length;
        }
      }
      continue;
    }

    if (fenceMatch && fenceMatch[1].length >= targetFenceLen && !fenceMatch[2].trim()) {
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

  it("verifies all quest definitions, @quest markers, starter failures, and circuit-quest/quest-overview blocks", () => {
    const questsDir = path.join(HELP_ROOT, "quests");
    const questFiles = fs.readdirSync(questsDir).filter((name) => name.endsWith(".quest.json"));
    expect(questFiles.length).toBeGreaterThanOrEqual(12);

    for (const fileName of questFiles) {
      const questPath = path.join(questsDir, fileName);
      const rawQuest: unknown = JSON.parse(fs.readFileSync(questPath, "utf-8"));
      const quest = validateQuestDefinition(rawQuest);

      const starterPath = path.join(HELP_ROOT, quest.starterSrc);
      expect(fs.existsSync(starterPath), `Missing starter circuit ${quest.starterSrc} for ${quest.id}`).toBe(true);

      const project = parseProjectFileText(fs.readFileSync(starterPath, "utf-8")).project;
      const targetId = resolveInitialCircuitId(project, quest.circuitId);
      const circuit = project.logicalCircuits.find((lc) => lc.logicalCircuitId === targetId) ?? project.logicalCircuits[0];
      expect(circuit, `Missing target circuit in ${quest.starterSrc}`).toBeDefined();

      const markers = extractQuestMarkersFromCircuit(circuit!);
      const inputPorts = new Set<string>();
      const outputPorts = new Set<string>();
      for (const marker of markers.values()) {
        if (marker.role === "in") {
          expect(inputPorts.has(marker.name), `Duplicate @quest:in:${marker.name} in ${quest.starterSrc}`).toBe(false);
          inputPorts.add(marker.name);
        } else if (marker.role === "out") {
          expect(outputPorts.has(marker.name), `Duplicate @quest:out:${marker.name} in ${quest.starterSrc}`).toBe(false);
          outputPorts.add(marker.name);
        }
      }

      if (quest.tests.mode === "combinational" && quest.tests.vectors) {
        for (const vec of quest.tests.vectors) {
          for (const inName of Object.keys(vec.inputs)) {
            expect(inputPorts.has(inName), `Missing @quest:in:${inName} in ${quest.starterSrc}`).toBe(true);
          }
          for (const outName of Object.keys(vec.expected)) {
            expect(outputPorts.has(outName), `Missing @quest:out:${outName} in ${quest.starterSrc}`).toBe(true);
          }
        }
      } else if (quest.tests.mode === "sequential") {
        for (const step of quest.tests.steps) {
          for (const inName of Object.keys(step.inputs)) {
            expect(inputPorts.has(inName), `Missing @quest:in:${inName} in ${quest.starterSrc}`).toBe(true);
          }
          if (step.clock) {
            expect(inputPorts.has(step.clock), `Missing @quest:in:${step.clock} in ${quest.starterSrc}`).toBe(true);
          }
          if (step.expected) {
            for (const outName of Object.keys(step.expected)) {
              expect(outputPorts.has(outName), `Missing @quest:out:${outName} in ${quest.starterSrc}`).toBe(true);
            }
          }
        }
      }

      // Keine Starter-Schaltung darf die Quest bereits im Ausgangszustand bestehen
      const starterEval = evaluateQuest(circuit!, quest, project);
      expect(starterEval.passed, `Starter ${quest.id} must fail initially`).toBe(false);
    }

    // Alle circuit-quest- und quest-overview-Blöcke in DE und EN müssen gültig sein
    let questBlockCount = 0;
    for (const lang of ["de", "en"] as const) {
      const mdFiles = collectMarkdownFiles(path.join(HELP_ROOT, lang));
      for (const filePath of mdFiles) {
        const markdown = fs.readFileSync(filePath, "utf-8");

        for (const rawBlock of extractFencedBlocks(markdown, "circuit-quest")) {
          const params = parsePluginParams(rawBlock);
          expect(params.quest, `Missing quest param in ${filePath}`).toBeTruthy();
          const questFile = path.join(HELP_ROOT, params.quest!);
          expect(fs.existsSync(questFile), `Missing quest file ${params.quest} referenced in ${filePath}`).toBe(true);
          questBlockCount += 1;
        }

        for (const rawBlock of extractFencedBlocks(markdown, "quest-overview")) {
          const lines = rawBlock.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
          expect(lines.length).toBeGreaterThanOrEqual(12);
          for (const line of lines) {
            const [questRel, docRel] = line.split("|").map((s) => s.trim());
            expect(fs.existsSync(path.join(HELP_ROOT, questRel!)), `Missing quest ${questRel} in ${filePath}`).toBe(true);
            expect(
              fs.existsSync(path.join(HELP_ROOT, lang, `${docRel}.md`)),
              `Missing quest doc ${docRel}.md (${lang}) in ${filePath}`,
            ).toBe(true);
          }
        }
      }
    }

    expect(questBlockCount).toBeGreaterThanOrEqual(24);
  });
});
