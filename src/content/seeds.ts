import { readJson } from "../util/json.js";
import type { SeedRow } from "../db/repositories.js";

export type Seed = SeedRow;

export function loadSeedFile(filePath: string): Seed[] {
  return readJson<Seed[]>(filePath);
}

export function filterSeeds(
  seeds: Seed[],
  options: { field?: string; templateId?: string; usedSeedIds?: Set<string> },
): Seed[] {
  return seeds.filter((seed) => {
    if (options.field !== undefined && seed.field !== options.field) return false;
    if (options.templateId !== undefined && seed.topic_template_id !== options.templateId) {
      return false;
    }
    if (options.usedSeedIds?.has(seed.seed_id)) return false;
    if (seed.status === "rejected") return false;
    return true;
  });
}

export function sampleSeeds(
  seeds: Seed[],
  count = 5,
  random: () => number = Math.random,
): Seed[] {
  const copy = [...seeds];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy.slice(0, count);
}
