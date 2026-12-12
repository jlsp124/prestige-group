import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { expectedRoutes, sourceRoutes } from "./route-inventory.ts";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));

function listOutputFiles() {
  return readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dist, join(entry.parentPath, entry.name)).split(sep).join("/"));
}

function readOutput(path) {
  return readFileSync(join(dist, path), "utf8");
}

test("the review manifest accounts for 23 source pages and includes the utility routes", () => {
  assert.equal(sourceRoutes.length, 23);
  assert.equal(new Set(expectedRoutes).size, 30);

  const htmlOutput = listOutputFiles().filter((file) => file.endsWith(".html"));
  const routeFiles = expectedRoutes.map((path) => `${path.slice(1)}index.html`);

  for (const file of [...routeFiles, "404.html"]) {
    assert.ok(htmlOutput.includes(file), `Missing built page: ${file}`);
  }
  assert.equal(htmlOutput.length, routeFiles.length + 1, "Unexpected HTML in the static export");
});

test("the concept export has no client brief, source bundle or reference-capture material", () => {
  const files = listOutputFiles();
  const forbidden = /(^|\/)(?:client-brief|references|cook|experiments|\.git|\.env[^/]*)(?:\/|$)|prestige-group-website-review\.html$/i;

  for (const file of files) {
    assert.doesNotMatch(file, forbidden);
    if (file.endsWith(".html")) {
      const html = readOutput(file);
      assert.doesNotMatch(html, /Prestige-Group-Website-REVIEW\.html|client-brief\/(?:original|extracted|internal)\//i, file);
    }
  }
});

test("the responsive camera, lens crops and installation photos stay within budget", () => {
  const photographs = [
    ["optics/still-640.webp", 40],
    ["optics/still-1024.webp", 80],
    ["optics/still-1600.webp", 140],
    ["optics/lens-640.webp", 32],
    ["optics/lens-1024.webp", 65],
    ["optics/lens-1600.webp", 110],
    ["optics/light-640.webp", 32],
    ["optics/light-1120.webp", 66],
    ["station/signal-480.webp", 45],
    ["station/signal-800.webp", 95],
    ["station/signal-1200.webp", 180],
    ["images/glass-800.webp", 70],
    ["station/sphere-800.webp", 105],
    ["station/land-points.bin", 28],
    ["optics/door.mp4", 140],
    ["optics/property.mp4", 510],
    ["images/equipment-wide.webp", 180],
    ["images/equipment-compact.webp", 100],
    ["images/equipment-compact.avif", 100],
  ];

  for (const [path, budgetKiB] of photographs) {
    const size = statSync(join(dist, path)).size;
    assert.ok(size > 2048, `${path} is missing image data`);
    assert.ok(size <= budgetKiB * 1024, `${path} weighs ${Math.round(size / 1024)} KiB, budget ${budgetKiB} KiB`);
  }
});
