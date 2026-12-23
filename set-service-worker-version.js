"use strict";

const fs = require("node:fs");
const path = require("node:path");

const buildNumber = String(process.argv[2] || process.env.GITHUB_RUN_NUMBER || "").trim();
if (!/^\d+$/.test(buildNumber)) {
  throw new Error("A numeric GitHub Actions run number is required to version the service-worker cache.");
}

const file = path.join(__dirname, "sw.js");
const source = fs.readFileSync(file, "utf8");
const pattern = /^const CACHE = "([^"]+-)[^"]+";$/m;
if (!pattern.test(source)) {
  throw new Error("Could not find the expected DEEB19 service-worker cache declaration.");
}

const cachePrefix = source.match(pattern)?.[1];
const updated = source.replace(pattern, `const CACHE = "${cachePrefix}${buildNumber}";`);
if (updated === source) {
  console.log("Service-worker cache already matches this build number.");
} else {
  fs.writeFileSync(file, updated, "utf8");
  console.log(`Service-worker cache version set to ${cachePrefix}${buildNumber}.`);
}
