import fs from "node:fs";
import { describe, expect, it } from "vitest";

interface BgmAsset {
  asset_id: string;
  path: string;
  license: string;
  mood: string;
}

interface BackgroundAsset {
  asset_id: string;
  path: string;
  width: number;
  height: number;
  license: string;
}

describe("media assets", () => {
  it("FR-M-10: BGM catalog points to licensed local files", () => {
    const catalog = JSON.parse(
      fs.readFileSync("assets/bgm/catalog.json", "utf-8"),
    ) as BgmAsset[];
    expect(catalog.length).toBeGreaterThanOrEqual(4);
    expect(new Set(catalog.map((asset) => asset.mood)).size).toBe(4);
    for (const asset of catalog) {
      expect(asset.license.length).toBeGreaterThan(0);
      expect(fs.existsSync(asset.path)).toBe(true);
    }
    expect(fs.existsSync("assets/bgm/CREDITS.md")).toBe(true);
  });

  it("FR-M-10: background catalog points to 1920x1080 assets", () => {
    const catalog = JSON.parse(
      fs.readFileSync("assets/background/catalog.json", "utf-8"),
    ) as BackgroundAsset[];
    expect(catalog.length).toBeGreaterThanOrEqual(4);
    for (const asset of catalog) {
      expect(asset.width).toBe(1920);
      expect(asset.height).toBe(1080);
      expect(asset.license.length).toBeGreaterThan(0);
      expect(fs.existsSync(asset.path)).toBe(true);
    }
  });
});
