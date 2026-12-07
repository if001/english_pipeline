import fs from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import type { Config } from "../config.js";
import { artifactPath, ensureEpisodeDirs, episodeDir } from "../util/paths.js";
import { newId } from "../util/ids.js";
import {
  createEpisode as insertEpisode,
  getEpisode,
  listArtifacts,
  listEpisodes,
} from "../db/repositories.js";

export function createEpisode(
  config: Config,
  db: DatabaseSync,
  input: { episodeId?: string; title?: string },
) {
  const episodeId = input.episodeId ?? newId("ep");
  ensureEpisodeDirs(config, episodeId);
  const episode = insertEpisode(db, {
    episodeId,
    title: input.title ?? "Untitled episode",
  });
  return { ...episode, dir: episodeDir(config, episodeId) };
}

export function showEpisodeStatus(
  config: Config,
  db: DatabaseSync,
  episodeId: string,
) {
  const episode = getEpisode(db, episodeId);
  if (!episode) throw new Error(`episode not found: ${episodeId}`);
  return {
    episode,
    artifacts: listArtifacts(db, episodeId),
    files: {
      brief: fs.existsSync(artifactPath(config, episodeId, "brief")),
      dossier: fs.existsSync(artifactPath(config, episodeId, "dossier")),
      plot: fs.existsSync(artifactPath(config, episodeId, "plot")),
      script: fs.existsSync(artifactPath(config, episodeId, "script")),
      spec: fs.existsSync(artifactPath(config, episodeId, "spec")),
    },
  };
}

export function showEpisodeList(db: DatabaseSync) {
  return listEpisodes(db);
}
