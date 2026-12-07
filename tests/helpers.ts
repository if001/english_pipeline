import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { getConfig, type Config } from "../src/config.js";
import { openDb } from "../src/db/connection.js";
import { upsertSeeds } from "../src/db/repositories.js";
import { loadSeedFile } from "../src/content/seeds.js";
import { createEpisode } from "../src/content/episode.js";
import { writeJson } from "../src/util/json.js";
import { artifactPath } from "../src/util/paths.js";
import type { Brief } from "../src/schemas/brief.js";
import type { Dossier } from "../src/schemas/dossier.js";
import type { Plot } from "../src/schemas/plot.js";
import type { Script } from "../src/schemas/script.js";

export interface TestContext {
  dir: string;
  config: Config;
  db: DatabaseSync;
  episodeId: string;
  seedId: string;
  cleanup: () => void;
}

export function setupTestContext(): TestContext {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "english-pipeline-"));
  const config = getConfig({
    dataDir: dir,
    dbPath: path.join(dir, "pipeline.db"),
    seedsPath: path.resolve("data/seeds.json"),
    fixturesDir: path.resolve("tests/fixtures"),
  });
  const db = openDb(config);
  upsertSeeds(db, loadSeedFile(config.seedsPath));
  const episode = createEpisode(config, db, {
    episodeId: "ep_test",
    title: "Test episode",
  });
  return {
    dir,
    config,
    db,
    episodeId: episode.episode_id,
    seedId: "seed_onion_tears",
    cleanup: () => {
      db.close();
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

import { makeBrief, makeDossier, makePlot, makeScript } from "../src/demo/fixtures.js";
export { makeBrief, makeDossier, makePlot, makeScript };

export function writeContentArtifacts(context: TestContext): {
  brief: Brief;
  dossier: Dossier;
  plot: Plot;
  script: Script;
} {
  const brief = makeBrief();
  const dossier = makeDossier();
  const plot = makePlot(brief);
  const script = makeScript(brief);
  writeJson(artifactPath(context.config, context.episodeId, "brief"), brief);
  writeJson(artifactPath(context.config, context.episodeId, "dossier"), dossier);
  writeJson(artifactPath(context.config, context.episodeId, "plot"), plot);
  writeJson(artifactPath(context.config, context.episodeId, "script"), script);
  return { brief, dossier, plot, script };
}
