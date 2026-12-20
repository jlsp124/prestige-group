/**
 * Generate the point cloud and progressive still from Natural Earth land 1:110m.
 * Data: https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
 * Terms: https://www.naturalearthdata.com/about/terms-of-use/ (public domain).
 * With Chrome or Playwright Chromium installed, run:
 * node scripts/build-station-assets.mjs path/to/ne_110m_land.geojson
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import ts from "typescript";

const input = process.argv[2] ?? "references/captures/clarity/land.geojson";
const output = new URL("../public/station/", import.meta.url);
const document = JSON.parse(await readFile(input, "utf8"));
const polygons = document.features.flatMap(({ geometry }) =>
  geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates,
);
const points = [];
const spacing = 1.39;
const radians = Math.PI / 180;

function landAt(latitude) {
  const limits = [];
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let step = 0, last = ring.length - 1; step < ring.length; last = step++) {
        const [ax, ay] = ring[last];
        const [bx, by] = ring[step];
        if ((ay > latitude) === (by > latitude)) continue;
        limits.push(ax + (latitude - ay) * (bx - ax) / (by - ay));
      }
    }
  }
  return limits.sort((a, b) => a - b);
}

for (let latitude = -83, row = 0; latitude < 83; latitude += spacing, row++) {
  const circumference = Math.cos(latitude * radians);
  const step = spacing / Math.max(circumference, .24);
  const limits = landAt(latitude);
  const offset = row % 2 === 0 ? 0 : .5;
  for (let range = 0; range + 1 < limits.length; range += 2) {
    const first = Math.ceil((limits[range] + 180) / step - offset);
    const last = Math.floor((limits[range + 1] + 180) / step - offset);
    for (let i = first; i <= last; i++) {
      points.push(Math.round(((i + offset) * step - 180) * 100), Math.round(latitude * 100));
    }
  }
}
const bytes = Buffer.alloc(points.length * 2);
points.forEach((point, i) => bytes.writeInt16LE(point, i * 2));

const source = await readFile(new URL("../src/scripts/station-render.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" });
try {
  const page = await browser.newPage();
  const result = await page.evaluate(async ({ outputText, data }) => {
    const source = URL.createObjectURL(new Blob([outputText], { type: "application/javascript" }));
    try {
      const { decodePoints, paintStation, stationPlot } = await import(source);
      const canvas = window.document.createElement("canvas");
      canvas.width = stationPlot.width * 2;
      canvas.height = stationPlot.height * 2;
      const pen = canvas.getContext("2d");
      pen.scale(2, 2);
      const dots = decodePoints(new Uint8Array(data).buffer);
      paintStation(pen, dots, {baseOnly:true});
      const plate = canvas.toDataURL("image/png").split(",")[1];
      const endpoint = paintStation(pen, dots);
      return { endpoint, plate, image: canvas.toDataURL("image/png").split(",")[1] };
    } finally {
      URL.revokeObjectURL(source);
    }
  }, { outputText, data: [...bytes] });
  await mkdir(output, { recursive: true });
  await writeFile(new URL("land-points.bin", output), bytes);
  await sharp(Buffer.from(result.plate, "base64")).resize(800).webp({quality:90, alphaQuality:95, effort:6})
    .toFile(fileURLToPath(new URL("sphere-800.webp", output)));
  const original = Buffer.from(result.image, "base64");
  await Promise.all([480, 800, 1200].map((width) =>
    sharp(original).resize(width).webp({ quality: 87, alphaQuality: 90, effort: 6 })
      .toFile(fileURLToPath(new URL("signal-" + width + ".webp", output))),
  ));
  console.log("Station stills | " + points.length / 2 + " land points | default pin", result.endpoint);
} finally {
  await browser.close();
}
