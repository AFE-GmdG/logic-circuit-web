import { renderToStaticMarkup } from "react-dom/server";

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import CircuitTestSocket from "../simulation/truthTable/circuitTestSocket";
import ExpressionParser from "../simulation/truthTable/expressionParser";
import { parseProjectFileText } from "../utils/storage/projectFileUtils";

import TruthTablePlaygroundView from "../help/components/truthTablePlaygroundView";
import {
  parsePlaygroundPresets,
  parseTruthTablePlaygroundConfig,
  type TruthTablePlaygroundConfig,
} from "../help/plugins/truthTablePlaygroundPlugin";

const ANALYSIS_DIR = path.resolve(process.cwd(), "public/help/lcweb/analysis");

function loadAnalysisProject(fileName: string) {
  const raw = fs.readFileSync(path.join(ANALYSIS_DIR, fileName), "utf-8");
  return parseProjectFileText(raw).project;
}

function countTableBodyRows(html: string): number {
  const tbodyMatch = /<tbody>([\s\S]*?)<\/tbody>/.exec(html);
  if (!tbodyMatch) {
    return 0;
  }
  return tbodyMatch[1]!.match(/<tr[\s>]/g)?.length ?? 0;
}

describe("truth-table-playground plugin (US-037 / T-121)", () => {
  describe("config & preset parsing", () => {
    it("requires src and rejects empty src", () => {
      const missing = parseTruthTablePlaygroundConfig({});
      expect(missing.ok).toBe(false);

      const ok = parseTruthTablePlaygroundConfig({
        src: "lcweb/analysis/full-adder.lcweb",
        filter: "Carry == 1",
        invert: "true",
        maxRows: "32",
        caption: "Full Adder Filter",
      });
      expect(ok.ok).toBe(true);
      if (ok.ok) {
        expect(ok.config.src).toBe("lcweb/analysis/full-adder.lcweb");
        expect(ok.config.filter).toBe("Carry == 1");
        expect(ok.config.invert).toBe(true);
        expect(ok.config.maxRows).toBe(32);
        expect(ok.config.caption).toBe("Full Adder Filter");
      }
    });

    it("parses repeatable preset lines with and without labels", () => {
      const presets = parsePlaygroundPresets([
        "src: lcweb/analysis/decoder-2to4.lcweb",
        "preset: Aktiviert | Enable == 1",
        "preset: Hilfsfunktion | expected: A + B\\nexpected == Sum",
        "preset: \"Y2 == 1\"",
        "# comment",
      ].join("\n"));

      expect(presets).toEqual([
        { label: "Aktiviert", expression: "Enable == 1" },
        { label: "Hilfsfunktion", expression: "expected: A + B\nexpected == Sum" },
        { label: "Y2 == 1", expression: "Y2 == 1" },
      ]);
    });
  });

  describe("derived analysis .lcweb circuits", () => {
    it("evaluates half-adder.lcweb with pins and validators", () => {
      const project = loadAnalysisProject("half-adder.lcweb");
      const circuit = project.logicalCircuits[0]!;
      const socket = new CircuitTestSocket(circuit, project);

      expect(socket.inputs.map((i) => i.pin.name)).toEqual(["A", "B"]);
      expect(socket.outputs.map((o) => o.pin.name)).toEqual(["Sum", "Carry"]);
      expect(socket.analyzeCombinationalPurity().isPurelyCombinational).toBe(true);

      const parser = new ExpressionParser(socket);
      const pred = parser.parsePredicate("Sum == (A ^ B) && Carry == (A & B)", false);
      expect(parser.errorCount).toBe(0);
      expect(pred).not.toBeNull();

      const res = socket.buildTruthTable({ include: pred });
      expect(res.oscillation).toBe(false);
      expect(res.rows?.length).toBe(4);
    });

    it("evaluates full-adder.lcweb with quoted pin name C In", () => {
      const project = loadAnalysisProject("full-adder.lcweb");
      const circuit = project.logicalCircuits[0]!;
      const socket = new CircuitTestSocket(circuit, project);

      expect(socket.inputs.map((i) => i.pin.name)).toEqual(["A", "B", "C In"]);
      expect(socket.outputs.map((o) => o.pin.name)).toEqual(["Sum", "Carry"]);
      expect(socket.analyzeCombinationalPurity().isPurelyCombinational).toBe(true);

      const parser = new ExpressionParser(socket);
      const pred = parser.parsePredicate("A + B + \"C In\" == Sum + (Carry << 1)", false);
      expect(parser.errorCount).toBe(0);

      const res = socket.buildTruthTable({ include: pred });
      expect(res.oscillation).toBe(false);
      expect(res.rows?.length).toBe(8);
    });

    it("evaluates decoder-2to4.lcweb with Enable and one-hot outputs Y0..Y3", () => {
      const project = loadAnalysisProject("decoder-2to4.lcweb");
      const circuit = project.logicalCircuits[0]!;
      const socket = new CircuitTestSocket(circuit, project);

      expect(socket.inputs.map((i) => i.pin.name)).toEqual(["A0", "A1", "Enable"]);
      expect(socket.outputs.map((o) => o.pin.name)).toEqual(["Y0", "Y1", "Y2", "Y3"]);
      expect(socket.analyzeCombinationalPurity().isPurelyCombinational).toBe(true);

      const parser = new ExpressionParser(socket);
      const disabledPred = parser.parsePredicate("Enable == 0 && (Y0 + Y1 + Y2 + Y3) == 0", false);
      expect(parser.errorCount).toBe(0);
      expect(socket.buildTruthTable({ include: disabledPred }).rows?.length).toBe(4);

      const enabledOneHotPred = parser.parsePredicate("Enable == 1 && (Y0 + Y1 + Y2 + Y3) == 1", false);
      expect(parser.errorCount).toBe(0);
      expect(socket.buildTruthTable({ include: enabledOneHotPred }).rows?.length).toBe(4);
    });

    it("detects non-combinational feedback loops in d-flip-flop.lcweb", () => {
      const project = loadAnalysisProject("d-flip-flop.lcweb");
      const circuit = project.logicalCircuits[0]!;
      const socket = new CircuitTestSocket(circuit, project);

      expect(socket.inputs.map((i) => i.pin.name)).toEqual(["D", "CLK"]);
      expect(socket.outputs.map((o) => o.pin.name)).toEqual(["Q", "nQ"]);

      const purity = socket.analyzeCombinationalPurity();
      expect(purity.isPurelyCombinational).toBe(false);
      expect(purity.hasFeedbackLoops).toBe(true);
      expect(purity.reasons.length).toBeGreaterThan(0);
    });
  });

  describe("TruthTablePlaygroundView UI", () => {
    it("renders unfiltered, filtered, inverted, and parser-error states for full-adder.lcweb", () => {
      const project = loadAnalysisProject("full-adder.lcweb");
      const circuitId = project.logicalCircuits[0]!.logicalCircuitId;
      const baseConfig: TruthTablePlaygroundConfig = {
        src: "lcweb/analysis/full-adder.lcweb",
        filter: "",
        invert: false,
        presets: [
          { label: "Carry = 1", expression: "Carry == 1" },
        ],
        maxRows: 64,
        caption: "Volladdierer-Test",
      };

      const unfilteredHtml = renderToStaticMarkup(
        <TruthTablePlaygroundView
          project={project}
          initialCircuitId={circuitId}
          config={baseConfig}
          helpLanguage="de"
        />,
      );
      expect(countTableBodyRows(unfilteredHtml)).toBe(8);
      expect(unfilteredHtml).toContain("Carry = 1");
      expect(unfilteredHtml).toContain("Volladdierer-Test");
      expect(unfilteredHtml).toContain("class=\"pg-sort-btn\"");
      expect(unfilteredHtml).toContain("aria-sort=\"none\"");

      const multilineHtml = renderToStaticMarkup(
        <TruthTablePlaygroundView
          project={project}
          initialCircuitId={circuitId}
          config={{ ...baseConfig, filter: "expected: A + B + \"C In\"\nexpected == (Carry << 1 | Sum)" }}
          helpLanguage="de"
        />,
      );
      expect(multilineHtml).toContain("<textarea");
      expect(countTableBodyRows(multilineHtml)).toBe(8);

      const filteredHtml = renderToStaticMarkup(
        <TruthTablePlaygroundView
          project={project}
          initialCircuitId={circuitId}
          config={{ ...baseConfig, filter: "A & B & \"C In\"" }}
          helpLanguage="de"
        />,
      );
      expect(countTableBodyRows(filteredHtml)).toBe(1);

      const invertedHtml = renderToStaticMarkup(
        <TruthTablePlaygroundView
          project={project}
          initialCircuitId={circuitId}
          config={{ ...baseConfig, filter: "A & B & \"C In\"", invert: true }}
          helpLanguage="de"
        />,
      );
      expect(countTableBodyRows(invertedHtml)).toBe(7);

      const invalidHtml = renderToStaticMarkup(
        <TruthTablePlaygroundView
          project={project}
          initialCircuitId={circuitId}
          config={{ ...baseConfig, filter: "UnknownPin == 1" }}
          helpLanguage="de"
        />,
      );
      expect(invalidHtml).toContain("role=\"alert\"");
    });

    it("shows the non-combinational warning banner for d-flip-flop.lcweb", () => {
      const project = loadAnalysisProject("d-flip-flop.lcweb");
      const config: TruthTablePlaygroundConfig = {
        src: "lcweb/analysis/d-flip-flop.lcweb",
        filter: "",
        invert: false,
        presets: [],
        maxRows: 64,
      };

      const html = renderToStaticMarkup(
        <TruthTablePlaygroundView
          project={project}
          initialCircuitId={project.logicalCircuits[0]!.logicalCircuitId}
          config={config}
          helpLanguage="de"
        />,
      );

      expect(html).toContain("Warnung: Schaltung ist nicht rein kombinatorisch");
    });
  });
});
