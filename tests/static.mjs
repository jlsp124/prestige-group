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

test("the artwork, station, type, property film and installation photos stay within budget", () => {
  const photographs = [
    ["fonts/onest.woff2", 35],
    ["glass/arches-640.avif", 35],
    ["glass/arches-960.avif", 56],
    ["glass/arches-1440.avif", 90],
    ["glass/arches-1920.avif", 120],
    ["glass/arches-2400.avif", 160],
    ["glass/arches-640.webp", 68],
    ["glass/arches-960.webp", 115],
    ["glass/arches-1440.webp", 190],
    ["glass/arches-1920.webp", 270],
    ["glass/arches-2400.webp", 350],
    ["glass/infrared.webp", 27],
    ["glass/glint.webp", 34],
    ["glass/return-720.webp", 30],
    ["glass/return-1080.webp", 46],
    ["glass/return-1440.webp", 60],
    ["glass/return-1920.webp", 90],
    ["glass/return-2400.webp", 115],
    ["glass/return-720.avif", 23],
    ["glass/return-1080.avif", 35],
    ["glass/return-1440.avif", 47],
    ["glass/return-1920.avif", 65],
    ["glass/return-2400.avif", 84],
    ["images/apartment-compact.avif", 50],
    ["images/apartment-wide.avif", 135],
    ["images/intercom-compact.avif", 28],
    ["images/intercom-wide.avif", 60],
    ["images/intercom-compact.webp", 56],
    ["images/intercom-wide.webp", 140],
    ["station/signal-480.webp", 45],
    ["station/signal-800.webp", 95],
    ["station/signal-1200.webp", 180],
    ["images/glass-800.webp", 70],
    ["station/sphere-800.webp", 105],
    ["station/land-points.bin", 28],
    ["optics/property.mp4", 510],
    ["images/equipment-wide.webp", 180],
    ["images/equipment-compact.webp", 100],
    ["images/equipment-compact.avif", 100],
    ["images/equipment-wide.avif", 115],
    ["images/night-compact.avif", 43],
    ["images/night-wide.avif", 90],
    ["images/equipment-thumb.webp", 7],
    ["images/operator-thumb.webp", 15],
    ["images/station-thumb.webp", 14],
    ["images/worksite-thumb.webp", 17],
  ];

  for (const [path, budgetKiB] of photographs) {
    const size = statSync(join(dist, path)).size;
    assert.ok(size > 2048, `${path} is missing image data`);
    assert.ok(size <= budgetKiB * 1024, `${path} weighs ${Math.round(size / 1024)} KiB, budget ${budgetKiB} KiB`);
  }
});
