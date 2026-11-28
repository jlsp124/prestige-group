import { readFileSync } from "node:fs";

const coverage = readFileSync(new URL("../docs/page-coverage.md", import.meta.url), "utf8");

export const sourceRoutes = [...coverage.matchAll(/^\| `prestige-[^|]+` \| `([^|]+)` \|/gm)]
  .map((entry) => entry[1]);

export const utilityRoutes = [
  "/security/",
  "/monitoring/",
  "/worker-safety/",
  "/our-companies/",
  "/contact/",
  "/support/",
  "/quote/",
];

export const expectedRoutes = [...sourceRoutes, ...utilityRoutes];
