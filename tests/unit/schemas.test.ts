import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { validateBrief, validateDossier, validatePlot, validateScript } from "../../src/validation/content.js";
import { makeBrief, makeDossier, makePlot, makeScript } from "../helpers.js";

describe("content schemas", () => {
  it("FR-C-2: accepts a valid brief", () => {
    expect(validateBrief(makeBrief()).ok).toBe(true);
  });

  it("FR-C-2: rejects a brief with too few sub questions", () => {
    const brief = makeBrief();
    brief.sub_questions = brief.sub_questions.slice(0, 2);
    const result = validateBrief(brief);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "schema")).toBe(true);
  });

  it("FR-C-4: accepts a research dossier with web sources", () => {
    expect(validateDossier(makeDossier()).ok).toBe(true);
  });

  it("FR-C-22: requires at least two source types", () => {
    const dossier = makeDossier();
    for (const claim of dossier.claims) {
      claim.source_type = "wikipedia";
    }
    const result = validateDossier(dossier);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "source_type_diversity")).toBe(true);
  });

  it("FR-C-23: requires at least three source domains", () => {
    const dossier = makeDossier();
    dossier.claims = dossier.claims.slice(0, 2);
    const result = validateDossier(dossier);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "domain_diversity")).toBe(true);
  });

  it("FR-Q-13: rejects a plot longer than 30 minutes", () => {
    const brief = makeBrief();
    const plot = makePlot(brief);
    plot.total_duration_sec = 1900;
    const result = validatePlot(plot, brief);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "schema")).toBe(true);
  });

  it("FR-C-9: accepts a bilingual script with balanced speakers", () => {
    expect(validateScript(makeScript(makeBrief()), makeBrief()).ok).toBe(true);
  });

  it("FR-C-9: rejects a script without Japanese text", () => {
    const brief = makeBrief();
    const script = makeScript(brief);
    const first = script.utterances[0];
    if (first) {
      delete (first as { text_ja?: string }).text_ja;
    }
    const result = validateScript(script, brief);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "schema")).toBe(true);
  });

  it("FR-Q-15: rejects a plot without question moves", () => {
    const brief = makeBrief();
    const plot = makePlot(brief);
    const extraBeat = {
      ...plot.beats[0]!,
      beat_id: "b6",
      moves: plot.beats[0]!.moves.map((move, index) => ({
        ...move,
        move_id: `m6_${index}`,
        move: "reveal" as const,
      })),
    };
    plot.beats.push(extraBeat);
    for (const beat of plot.beats) {
      for (const move of beat.moves) {
        move.move = "reveal";
      }
    }
    plot.total_duration_sec = plot.beats.reduce(
      (sum, beat) => sum + beat.duration_sec,
      0,
    );
    const result = validatePlot(plot, brief);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "conversation_questions")).toBe(true);
  });

  it("FR-Q-16: rejects three consecutive reveal moves", () => {
    const brief = makeBrief();
    const script = makeScript(brief);
    script.utterances = Array.from({ length: 8 }, (_, index) => ({
      utterance_id: `u${index + 1}`,
      speaker: index % 2 === 0 ? ("host_a" as const) : ("host_b" as const),
      text_en: `This is explanation number ${index + 1}.`,
      text_ja: `説明${index + 1}です。`,
      function: "explanation" as const,
      move: "reveal" as const,
      target_expressions: [],
      estimated_duration_sec: 60,
    }));
    script.total_duration_sec = 480;
    const result = validateScript(script, brief);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "conversation_reveal_run")).toBe(true);
  });

  it("FR-Q-16: rejects an utterance longer than 60 words", () => {
    const brief = makeBrief();
    const script = makeScript(brief);
    script.utterances[0]!.text_en = Array.from(
      { length: 70 },
      (_, index) => `word${index}`,
    ).join(" ");
    const result = validateScript(script, brief);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.code === "utterance_length")).toBe(true);
  });

  it("AC-20: accepts a plot and script that satisfy conversation gates", () => {
    const brief = makeBrief();
    expect(validatePlot(makePlot(brief), brief).ok).toBe(true);
    expect(validateScript(makeScript(brief), brief).ok).toBe(true);
  });

  it("FR-C-7: conversation structures define usable move patterns", () => {
    const structures = JSON.parse(
      fs.readFileSync("data/conversation-structures.json", "utf-8"),
    ) as Array<{ structure_id: string; move_pattern: string[] }>;
    expect(structures.length).toBe(12);
    expect(new Set(structures.map((item) => item.structure_id)).size).toBe(12);
    for (const structure of structures) {
      expect(structure.move_pattern).toContain("open");
      expect(structure.move_pattern).toContain("close");
      expect(
        structure.move_pattern.some((move) => move === "wonder" || move === "probe"),
      ).toBe(true);
      expect(structure.move_pattern).toContain("react");
      expect(structure.move_pattern.length).toBeGreaterThanOrEqual(6);
    }
  });
});
