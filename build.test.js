import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import * as icons from "simple-icons";

const script = fileURLToPath(new URL("./build.js", import.meta.url));

function workspace(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "simple-icons-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return {
    run: (args, env = {}) =>
      execFileSync(process.execPath, [script, ...args], { cwd, env, stdio: "pipe" }),
    read: (file) => {
      const xml = fs.readFileSync(path.join(cwd, file), "utf8");
      return JSON.parse(xml.match(/^<mxlibrary title="[^"]+">(.*)<\/mxlibrary>$/)[1]);
    },
  };
}

test("library dimensions and shape geometry are both 64 × 64", (t) => {
  const { run, read } = workspace(t);
  run(["--custom"], { SI_DRAWIO_SLUGS_FILTER: "deno" });
  const [entry] = read("dist/custom.xml");
  assert.equal(entry.w, 64);
  assert.equal(entry.h, 64);
  const xml = inflateRawSync(Buffer.from(entry.xml, "base64")).toString();
  assert.match(decodeURIComponent(xml), /<mxGeometry width="64" height="64"/);
});

test("partial libraries partition the full library by slug", (t) => {
  const { run, read } = workspace(t);
  run([]);
  run(["--partials"]);
  const full = read("simple-icons.xml");
  const all = Object.values(icons);
  assert.equal(full.length, all.length);
  for (const key of ["0-9", ..."abcdefghijklmnopqrstuvwxyz"]) {
    const expected = full.filter((_, i) =>
      key === "0-9" ? /^\d/.test(all[i].slug) : all[i].slug.startsWith(key)
    );
    assert.deepEqual(read(`dist/partials/${key}.xml`), expected);
  }
});

test("custom builds intersect filters and reject invalid or empty selections", (t) => {
  const { run, read } = workspace(t);
  const custom = (slugs, initials) => run(["--custom"], {
    SI_DRAWIO_SLUGS_FILTER: slugs,
    SI_DRAWIO_ALPHABET_FILTER: initials,
  });
  custom("deno, simpleicons,deno", "D");
  assert.deepEqual(read("dist/custom.xml").map((entry) => entry.title), ["Deno"]);
  assert.throws(() => custom("unknown-slug", "d"), /Unknown icon slug/);
  assert.throws(() => custom("deno", "."), /Invalid initial/);
  assert.throws(() => custom("deno", "a"), /No icons match/);
});
