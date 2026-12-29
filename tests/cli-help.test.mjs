import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../scripts/cli.mjs", import.meta.url));
function run(...args) {
  const result = spawnSync(process.execPath, [cli, ...args], {
    encoding: "utf8",
    windowsHide: true,
  });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

test("bare CLI and all help aliases print usage and exit successfully", () => {
  for (const args of [[], ["--help"], ["-h"], ["help"]]) {
    const result = run(...args);
    assert.equal(result.status, 0, args.join(" "));
    assert.match(result.stdout, /Usage: ocelin <command>/);
    assert.equal(result.stderr, "");
  }
});

test("unknown commands name the unrecognised argument and print usage", () => {
  for (const command of ["strat", "constructor", "toString"]) {
    const result = run(command);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`Unknown command "${command}"`), result.stderr);
    assert.match(result.stdout, /Usage: ocelin <command>/);
  }
});

test("full help describes worktree setup and services, not a foreground panel", () => {
  const result = run();
  assert.equal(result.status, 0);
  assert.match(result.stdout, /^  full\s+Run worktree setup\/services if found, then open the dashboard$/m);
  assert.doesNotMatch(result.stdout, /foreground/);
});
