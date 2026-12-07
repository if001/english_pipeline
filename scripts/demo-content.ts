import { getConfig } from "../src/config.js";
import { openDb } from "../src/db/connection.js";
import { createEpisode } from "../src/content/episode.js";
import { upsertSeeds } from "../src/db/repositories.js";
import { loadSeedFile } from "../src/content/seeds.js";
import { commitSeed } from "../src/content/commitSeed.js";
import { writeJson } from "../src/util/json.js";
import { artifactPath } from "../src/util/paths.js";
import { handoff } from "../src/content/handoff.js";
import { validateEpisode } from "../src/content/validateEpisode.js";
import { buildRenderPlan } from "../src/media/dryRun.js";
import { makeBrief, makeDossier, makePlot, makeScript } from "../src/demo/fixtures.js";

const config = getConfig();
const db = openDb(config);
try {
  upsertSeeds(db, loadSeedFile(config.seedsPath));
  const episodeId = "ep_demo";
  try {
    createEpisode(config, db, { episodeId, title: "Why onions make people cry" });
  } catch {
    // Episode already exists; reuse it.
  }
  commitSeed(db, {
    episodeId,
    seedId: "seed_onion_tears",
    field: "knowledge",
    templateId: "everyday-science",
    conversationStructureId: "question-answer",
    reason: "demo",
  });
  const brief = makeBrief();
  const dossier = makeDossier();
  const plot = makePlot(brief);
  const script = makeScript(brief);
  writeJson(artifactPath(config, episodeId, "brief"), brief);
  writeJson(artifactPath(config, episodeId, "dossier"), dossier);
  writeJson(artifactPath(config, episodeId, "plot"), plot);
  writeJson(artifactPath(config, episodeId, "script"), script);
  console.log("brief:", validateEpisode(config, episodeId, "brief").ok);
  console.log("dossier:", validateEpisode(config, episodeId, "dossier").ok);
  console.log("plot:", validateEpisode(config, episodeId, "plot").ok);
  console.log("script:", validateEpisode(config, episodeId, "script").ok);
  const handed = handoff(config, db, {
    episodeId,
    skillVersion: "0.1.0",
    model: "demo-model",
  });
  console.log("handoff:", handed.ok, handed.specPath);
  console.log("all:", validateEpisode(config, episodeId, "all").ok);
  const plan = buildRenderPlan(config, episodeId);
  console.log("dry-run:", plan.ok, plan.plan?.outputs.video);
} finally {
  db.close();
}
