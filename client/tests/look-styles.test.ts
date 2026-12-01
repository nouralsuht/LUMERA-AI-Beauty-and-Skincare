import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeLook, EXTRA_DEFAULTS } from "../src/lib/look-settings.ts";
import { COVERAGE, LINER, LASH, BROW, lashLength } from "../src/lib/look-styles.ts";

const legacy = { lipColor: "#ac6371", blushColor: "#d99498", eyeColor: "#9f7d72", intensity: 0.6, lipEnabled: true, blushEnabled: true, eyeEnabled: true };

test("legacy looks get new defaults", () => {
  const l = normalizeLook(legacy);
  assert.equal(l.foundationCoverage, "medium");
  assert.equal(l.eyelinerStyle, "classic");
  assert.equal(l.lashesStyle, "natural");
  assert.equal(l.browsEnabled, false);
  assert.equal(l.browsColor, "#5e4034");
  assert.equal(l.browsStyle, "natural");
  assert.equal(l.browsIntensity, 0.5);
  assert.equal(Object.keys(l).length, Object.keys(EXTRA_DEFAULTS).length + 7 + 9);
  assert.equal(l.lipIntensity, 0.6, "legacy global intensity is inherited");
});
test("invalid values fall back, metadata dropped", () => {
  const l = normalizeLook({ ...legacy, eyelinerStyle: "bogus", browsIntensity: 4, id: 3, name: "x" } as never);
  assert.equal(l.eyelinerStyle, "classic");
  assert.equal(l.browsIntensity, 1);
  assert.ok(!("id" in l) && !("name" in l));
});
test("coverage increases", () => { assert.ok(COVERAGE.light.alpha < COVERAGE.medium.alpha && COVERAGE.medium.alpha < COVERAGE.full.alpha); });
test("liner styles differ", () => {
  const sig = Object.values(LINER).map((p) => JSON.stringify(p));
  assert.equal(new Set(sig).size, sig.length);
  assert.equal(LINER.thin.wingLen, 0);
  assert.ok(LINER.catEye.wingLen > LINER.winged.wingLen);
  assert.ok(LINER.smoky.blur > LINER.classic.blur * 5);
});
test("lash styles differ in density and distribution", () => {
  assert.ok(LASH.volume.perSeg > LASH.natural.perSeg);
  assert.ok(lashLength("catEye", 0, 0) > lashLength("catEye", 1, 0) * 2);
  assert.ok(lashLength("doll", 0.5, 0) > lashLength("doll", 0, 0));
  assert.notEqual(lashLength("wispy", 0.5, 0), lashLength("wispy", 0.5, 1));
});
test("brow styles differ", () => { assert.ok(BROW.defined.fill > BROW.natural.fill && BROW.feathered.hairs > BROW.natural.hairs); });
