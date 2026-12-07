import fs from "node:fs";
import path from "node:path";

export interface Config {
  dataDir: string;
  dbPath: string;
  seedsPath: string;
  fixturesDir: string;
}

export function getConfig(overrides: Partial<Config> = {}): Config {
  const dataDir = path.resolve(overrides.dataDir ?? process.env.DATA_DIR ?? "data");
  const fixturesDir = path.resolve(
    overrides.fixturesDir ?? process.env.FIXTURES_DIR ?? "tests/fixtures",
  );
  return {
    dataDir,
    dbPath: path.resolve(
      overrides.dbPath ?? process.env.DB_PATH ?? path.join(dataDir, "pipeline.db"),
    ),
    seedsPath: path.resolve(
      overrides.seedsPath ?? process.env.SEEDS_PATH ?? path.join(dataDir, "seeds.json"),
    ),
    fixturesDir,
  };
}

export function ensureDataDirs(config: Config): void {
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
}
