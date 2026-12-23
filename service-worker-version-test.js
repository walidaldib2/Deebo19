"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = fs.mkdtempSync(path.join(os.tmpdir(), "deeb-sw-version-"));
try {
  for (const name of ["sw.js", "set-service-worker-version.js"]) {
    fs.copyFileSync(path.join(__dirname, name), path.join(root, name));
  }
  const initial = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const cachePrefix = initial.match(/^const CACHE = "([^"]+-)[^"]+";$/m)?.[1];
  assert.ok(cachePrefix, "Service worker must declare a versioned cache name.");
  for (const build of ["3456", "3457"]) {
    const result = spawnSync(process.execPath, ["set-service-worker-version.js", build], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, BUILD_NUMBER: build }
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const source = fs.readFileSync(path.join(root, "sw.js"), "utf8");
    assert.ok(source.includes(`const CACHE = "${cachePrefix}${build}";`),
      "Each Android build must receive a distinct service-worker cache name.");
  }
  console.log("PASS: service-worker cache version changes deterministically for every build.");
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
