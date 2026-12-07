import { afterEach, describe, expect, it } from "vitest";
import { commitSeed } from "../../src/content/commitSeed.js";
import { buildCoverage } from "../../src/content/coverage.js";
import { validateEpisode } from "../../src/content/validateEpisode.js";
import { getUsedSeedIds, listSeeds } from "../../src/db/repositories.js";
import { filterSeeds, sampleSeeds } from "../../src/content/seeds.js";
import { setupTestContext, type TestContext } from "../helpers.js";

let context: TestContext | undefined;

afterEach(() => {
  context?.cleanup();
  context = undefined;
});

describe("content CLI support", () => {
  it("FR-T-9: records field, template, structure, and seed usage", () => {
    context = setupTestContext();
    commitSeed(context.db, {
      episodeId: context.episodeId,
      seedId: context.seedId,
      field: "knowledge",
      templateId: "everyday-science",
      conversationStructureId: "question-answer",
      reason: "test",
    });
    const coverage = buildCoverage(context.db);
    expect(coverage.fields).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: "knowledge", count: 1 })]),
    );
    expect(coverage.seeds).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: context.seedId })]),
    );
  });

  it("FR-T-12: excludes used seeds from candidates", () => {
    context = setupTestContext();
    commitSeed(context.db, {
      episodeId: context.episodeId,
      seedId: context.seedId,
      field: "knowledge",
      templateId: "everyday-science",
      conversationStructureId: "question-answer",
    });
    const used = getUsedSeedIds(context.db);
    const candidates = filterSeeds(listSeeds(context.db), { usedSeedIds: used });
    expect(candidates.some((seed) => seed.seed_id === context?.seedId)).toBe(false);
    expect(sampleSeeds(candidates, 3)).toHaveLength(3);
  });

  it("FR-Q-1: reports a missing artifact", () => {
    context = setupTestContext();
    const result = validateEpisode(context.config, context.episodeId, "brief");
    expect(result.ok).toBe(false);
    expect(result.errors[0]?.code).toBe("missing_artifact");
  });
});
