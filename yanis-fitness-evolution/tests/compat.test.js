import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clone } from "../src/compat.js";

test("compatibilité : copie profonde fidèle, chargée avant l'appli", () => {
  const source = { a: [1, { b: "é" }], d: new Date(5), m: new Map([["x", { y: 1 }]]), s: new Set([1]), n: null, u: undefined };
  source.self = source;
  const copy = clone(source);
  assert.deepEqual(copy, source);
  assert.notEqual(copy.a[1], source.a[1]);
  assert.equal(copy.self, copy);
  assert.throws(() => clone({ f() {} }), TypeError);
  assert.match(readFileSync("src/main.jsx", "utf8"), /^import "\.\/compat\.js";/);
});
