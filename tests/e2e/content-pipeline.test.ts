import fs from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { commitSeed } from "../../src/content/commitSeed.js";
import { showEpisodeStatus } from "../../src/content/episode.js";
import { handoff } from "../../src/content/handoff.js";
import { validateEpisode } from "../../src/content/validateEpisode.js";
import { buildRenderPlan } from "../../src/media/dryRun.js";
import { artifactPath } from "../../src/util/paths.js";
import {
  setupTestContext,
  writeContentArtifacts,
  type TestContext,
} from "../helpers.js";

let context: TestContext | undefined;

afterEach(() => {
  context?.cleanup();
  context = undefined;
});

function prepare(): TestContext {
  const ctx = setupTestContext();
  commitSeed(ctx.db, {
    episodeId: ctx.episodeId,
    seedId: ctx.seedId,
    field: "knowledge",
    templateId: "everyday-science",
    conversationStructureId: "question-answer",
    reason: "e2e",
  });
  writeContentArtifacts(ctx);
  return ctx;
}

describe("content pipeline", () => {
  it("FR-O-6: validates and hands off a complete episode", () => {
    context = prepare();
    const brief = validateEpisode(context.config, context.episodeId, "brief");
    const dossier = validateEpisode(context.config, context.episodeId, "dossier");
    const plot = validateEpisode(context.config, context.episodeId, "plot");
    const script = validateEpisode(context.config, context.episodeId, "script");
    expect(brief.ok).toBe(true);
    expect(dossier.ok).toBe(true);
    expect(plot.ok).toBe(true);
    expect(script.ok).toBe(true);

    const result = handoff(context.config, context.db, {
      episodeId: context.episodeId,
      skillVersion: "0.1.0",
      model: "test-model",
    });
    expect(result.ok).toBe(true);
    expect(result.specPath).toBeDefined();
    expect(fs.existsSync(artifactPath(context.config, context.episodeId, "spec"))).toBe(true);
    const all = validateEpisode(context.config, context.episodeId, "all");
    expect(all.ok).toBe(true);
    const status = showEpisodeStatus(context.config, context.db, context.episodeId);
    expect(status.artifacts.length).toBeGreaterThanOrEqual(5);
  });

  it("FR-O-3: can resume after a missing artifact is restored", () => {
    context = prepare();
    const scriptPath = artifactPath(context.config, context.episodeId, "script");
    const script = fs.readFileSync(scriptPath, "utf-8");
    fs.rmSync(scriptPath);
    expect(validateEpisode(context.config, context.episodeId, "script").ok).toBe(false);
    fs.writeFileSync(scriptPath, script);
    expect(validateEpisode(context.config, context.episodeId, "script").ok).toBe(true);
  });

  it("FR-M-8: builds a media render plan in dry-run mode", () => {
    context = prepare();
    const handed = handoff(context.config, context.db, {
      episodeId: context.episodeId,
      skillVersion: "0.1.0",
      model: "test-model",
    });
    expect(handed.ok).toBe(true);
    const plan = buildRenderPlan(context.config, context.episodeId);
    expect(plan.ok).toBe(true);
    expect(plan.plan?.steps.map((step) => step.step)).toEqual([
      "tts",
      "subtitles",
      "audio_mix",
      "render",
    ]);
    expect(fs.existsSync(artifactPath(context.config, context.episodeId, "renderPlan"))).toBe(true);
  });
});
