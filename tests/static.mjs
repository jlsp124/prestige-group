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
    assert.doesNotMatch(file, /^(station\/|glass\/|images\/(?:apartment-|glass-800)|(?:optics\/|share\/)?shield[.-])/);
    if (file.endsWith(".html")) {
      const html = readOutput(file);
      assert.doesNotMatch(html, /Prestige-Group-Website-REVIEW\.html|client-brief\/(?:original|extracted|internal)\//i, file);
    }
  }
});

test("the artwork, type, property film and installation photos stay within budget", () => {
  const photographs = [
    ["fonts/geist.woff2", 32],
    ["fonts/manrope.woff2", 25],
    ["images/valley-portrait.avif", 105],
    ["images/valley-portrait.webp", 165],
    ["images/valley-640.avif", 30],
    ["images/valley-960.avif", 50],
    ["images/valley-1440.avif", 90],
    ["images/valley-1920.avif", 135],
    ["images/valley-2400.avif", 200],
    ["images/valley-640.webp", 40],
    ["images/valley-960.webp", 70],
    ["images/valley-1440.webp", 130],
    ["images/valley-1920.webp", 205],
    ["images/valley-2400.webp", 300],
    ["images/residence-compact.avif", 50],
    ["images/residence-wide.avif", 130],
    ["images/residence-compact.webp", 72],
    ["images/residence-wide.webp", 205],
    ["images/window-compact.avif", 30],
    ["images/window-wide.avif", 90],
    ["images/window-compact.webp", 40],
    ["images/window-wide.webp", 120],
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

test("removed artwork, demos and content pinning stay out of the export", () => {
  for (const file of listOutputFiles()) {
    assert.doesNotMatch(file, /^(?:streets|places|passes|water|dials|plan)\/|^optics\/intercom|^images\/(?:intercom-|.*-(?:224|288)\.webp|equipment-window)/);
    if (!/\.(?:html|css|js)$/.test(file)) continue;
    const source = readOutput(file);
    if (file.endsWith(".html")) {
      assert.equal(source.includes("data-fob"), file === "404.html", file);
      assert.equal((source.match(/class="menu-photo"/g) ?? []).length, 4, file);
    }
    assert.doesNotMatch(source,
      /data-(?:pinned|street|city-lens|city-preview|call-order|conversation)|choice-photo|followFrames|shop-plan|side-plan|pass-fan|plan-switch|street-thumb|equipment-view|Show the side door|>Door opens<|>Heat fails</i, file);
  }
});
