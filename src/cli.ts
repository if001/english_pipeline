#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { Command } from "commander";
import { ensureDataDirs, getConfig, type Config } from "./config.js";
import { openDb } from "./db/connection.js";
import {
  getUsedSeedIds,
  listSeeds,
  upsertSeeds,
} from "./db/repositories.js";
import { buildCoverage } from "./content/coverage.js";
import { commitSeed } from "./content/commitSeed.js";
import { createEpisode, showEpisodeList, showEpisodeStatus } from "./content/episode.js";
import { artifactPath } from "./util/paths.js";
import { loadSeedFile, filterSeeds, sampleSeeds } from "./content/seeds.js";
import { validateEpisode, type ValidationStep } from "./content/validateEpisode.js";
import { handoff } from "./content/handoff.js";
import { buildRenderPlan } from "./media/dryRun.js";
import { runEpisode } from "./media/runEpisode.js";
import { TtsClient } from "./media/ttsClient.js";
import { readJson, writeJson } from "./util/json.js";
import type { DatabaseSync } from "node:sqlite";

function print(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function fail(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${JSON.stringify({ ok: false, error: message }, null, 2)}\n`);
  process.exitCode = 1;
}

function withDb<T>(fn: (config: Config, db: DatabaseSync) => T): T {
  const config = getConfig();
  ensureDataDirs(config);
  const db = openDb(config);
  try {
    return fn(config, db);
  } finally {
    db.close();
  }
}

async function withDbAsync<T>(
  fn: (config: Config, db: DatabaseSync) => Promise<T>,
): Promise<T> {
  const config = getConfig();
  ensureDataDirs(config);
  const db = openDb(config);
  try {
    return await fn(config, db);
  } finally {
    db.close();
  }
}

function ensureSeedPool(db: DatabaseSync, config: Config): void {
  if (listSeeds(db).length > 0) return;
  if (!fs.existsSync(config.seedsPath)) {
    throw new Error(`seed file not found: ${config.seedsPath}`);
  }
  upsertSeeds(db, loadSeedFile(config.seedsPath));
}

const program = new Command();
program.name("english-pipeline").description("English podcast production pipeline").version("0.1.0");

const content = program.command("content").description("content studio support commands");

content
  .command("coverage")
  .option("--format <format>", "json or table", "json")
  .action(async (options: { format: string }) => {
    await withDbAsync(async (_config, db) => {
      const coverage = buildCoverage(db);
      if (options.format === "table") {
        print({
          fields: coverage.fields,
          topic_templates: coverage.topic_templates,
          conversation_structures: coverage.conversation_structures,
          sources: coverage.sources,
        });
      } else {
        print(coverage);
      }
    });
  });

content
  .command("seed")
  .option("--episode <episodeId>")
  .option("--field <field>")
  .option("--template <templateId>")
  .option("--structure <structureId>")
  .option("--count <count>", "number of candidates", "5")
  .action(async (options: {
    episode?: string;
    field?: string;
    template?: string;
    structure?: string;
    count: string;
  }) => {
    await withDbAsync(async (config, db) => {
      ensureSeedPool(db, config);
      const used = getUsedSeedIds(db);
      const all = listSeeds(db);
      const count = Number.parseInt(options.count, 10);
      const desired = Number.isFinite(count) ? count : 5;
      let candidates = filterSeeds(all, {
        field: options.field,
        templateId: options.template,
        usedSeedIds: used,
      });
      if (candidates.length < desired) {
        candidates = filterSeeds(all, { field: options.field, usedSeedIds: used });
      }
      if (candidates.length < desired) {
        candidates = filterSeeds(all, { usedSeedIds: used });
      }
      const seeds = sampleSeeds(candidates, desired);
      if (seeds.length === 0) {
        print({ ok: false, error: "no seed candidates" });
        process.exitCode = 1;
        return;
      }
      print({
        ok: true,
        context: {
          episode_id: options.episode ?? null,
          field: options.field ?? null,
          template_id: options.template ?? null,
          conversation_structure_id: options.structure ?? null,
        },
        seeds,
      });
    });
  });

content
  .command("commit-seed")
  .requiredOption("--episode <episodeId>")
  .requiredOption("--seed <seedId>")
  .requiredOption("--field <field>")
  .requiredOption("--template <templateId>")
  .requiredOption("--structure <structureId>")
  .option("--reason <reason>")
  .action(async (options: {
    episode: string;
    seed: string;
    field: string;
    template: string;
    structure: string;
    reason?: string;
  }) => {
    await withDbAsync(async (config, db) => {
      ensureSeedPool(db, config);
      const result = commitSeed(db, {
        episodeId: options.episode,
        seedId: options.seed,
        field: options.field,
        templateId: options.template,
        conversationStructureId: options.structure,
        reason: options.reason,
      });
      print({ ok: true, ...result });
    });
  });

content
  .command("validate")
  .requiredOption("--episode <episodeId>")
  .option("--step <step>", "brief, dossier, plot, script, spec, content, all", "all")
  .action(async (options: { episode: string; step: ValidationStep }) => {
    await withDbAsync(async (config, _db) => {
      const result = validateEpisode(config, options.episode, options.step);
      writeJson(artifactPath(config, options.episode, "validation"), result);
      print(result);
      if (!result.ok) process.exitCode = 1;
    });
  });

content
  .command("handoff")
  .requiredOption("--episode <episodeId>")
  .option("--skill-version <version>", "content-studio skill version", process.env.CONTENT_SKILL_VERSION ?? "0.1.0")
  .option("--model <model>", "LLM model name", process.env.OLLAMA_MODEL ?? "unknown")
  .action(async (options: { episode: string; skillVersion: string; model: string }) => {
    await withDbAsync(async (config, db) => {
      const result = handoff(config, db, {
        episodeId: options.episode,
        skillVersion: options.skillVersion,
        model: options.model,
      });
      print(result);
      if (!result.ok) process.exitCode = 1;
    });
  });

const episode = program.command("episode").description("episode lifecycle commands");

episode
  .command("new")
  .option("--id <episodeId>")
  .option("--title <title>")
  .action(async (options: { id?: string; title?: string }) => {
    await withDbAsync(async (config, db) => {
      const created = createEpisode(config, db, {
        episodeId: options.id,
        title: options.title,
      });
      print({ ok: true, episode: created });
    });
  });

episode
  .command("status")
  .requiredOption("--episode <episodeId>")
  .action(async (options: { episode: string }) => {
    await withDbAsync(async (config, db) => {
      print({ ok: true, ...showEpisodeStatus(config, db, options.episode) });
    });
  });

episode
  .command("list")
  .action(async () => {
    await withDbAsync(async (_config, db) => {
      print({ ok: true, episodes: showEpisodeList(db) });
    });
  });

episode
  .command("run")
  .requiredOption("--episode <episodeId>")
  .option("--dry-run", "build a render plan without rendering", false)
  .option("--tts-url <url>", "TTS server URL", process.env.TTS_URL ?? "http://127.0.0.1:8000")
  .option("--speed <speed>", "TTS speech speed", "0.95")
  .option("--bgm <assetId>")
  .option("--background <path>")
  .action(async (options: {
    episode: string;
    dryRun: boolean;
    ttsUrl: string;
    speed: string;
    bgm?: string;
    background?: string;
  }) => {
    await withDbAsync(async (config, db) => {
      if (options.dryRun) {
        const result = buildRenderPlan(config, options.episode);
        print(result);
        if (!result.ok) process.exitCode = 1;
        return;
      }
      const result = await runEpisode(config, db, {
        episodeId: options.episode,
        ttsUrl: options.ttsUrl,
        speed: Number.parseFloat(options.speed),
        bgmId: options.bgm,
        backgroundPath: options.background,
      });
      print(result);
    });
  });

const pool = program.command("pool").description("seed pool commands");
pool
  .command("fill")
  .option("--file <path>")
  .action(async (options: { file?: string }) => {
    await withDbAsync(async (config, db) => {
      const file = options.file ?? config.seedsPath;
      const seeds = loadSeedFile(file);
      upsertSeeds(db, seeds);
      print({ ok: true, path: file, count: seeds.length });
    });
  });

const db = program.command("db").description("database commands");
db.command("backup")
  .action(async () => {
    await withDbAsync(async (config, _db) => {
      const backupDir = path.join(config.dataDir, "backup");
      fs.mkdirSync(backupDir, { recursive: true });
      const stamp = new Date().toISOString().replaceAll(":", "-");
      const target = path.join(backupDir, `pipeline-${stamp}.db`);
      fs.copyFileSync(config.dbPath, target);
      print({ ok: true, path: target });
    });
  });

const tts = program.command("tts").description("local TTS server commands");

tts
  .command("health")
  .option("--url <url>", "TTS server URL", process.env.TTS_URL ?? "http://127.0.0.1:8000")
  .action(async (options: { url: string }) => {
    const client = new TtsClient(options.url);
    print(await client.health());
  });

tts
  .command("voices")
  .option("--url <url>", "TTS server URL", process.env.TTS_URL ?? "http://127.0.0.1:8000")
  .action(async (options: { url: string }) => {
    const client = new TtsClient(options.url);
    print({ ok: true, voices: await client.voices() });
  });

tts
  .command("synthesize")
  .requiredOption("--text <text>")
  .requiredOption("--out <path>")
  .option("--voice <voice>", "host_a or host_b", "host_a")
  .option("--speed <speed>", "speech speed", "1.0")
  .option("--seed <seed>")
  .option("--url <url>", "TTS server URL", process.env.TTS_URL ?? "http://127.0.0.1:8000")
  .action(async (options: {
    text: string;
    out: string;
    voice: string;
    speed: string;
    seed?: string;
    url: string;
  }) => {
    const client = new TtsClient(options.url);
    const result = await client.synthesize({
      text: options.text,
      voice: options.voice,
      speed: Number.parseFloat(options.speed),
      seed: options.seed === undefined ? undefined : Number.parseInt(options.seed, 10),
    });
    fs.mkdirSync(path.dirname(path.resolve(options.out)), { recursive: true });
    fs.writeFileSync(options.out, result.audio);
    print({
      ok: true,
      path: path.resolve(options.out),
      sample_rate: result.sampleRate,
      duration_sec: result.durationSec,
      voice: result.voice,
      backend: result.backend,
    });
  });

try {
  await program.parseAsync(process.argv);
} catch (error) {
  fail(error);
}
