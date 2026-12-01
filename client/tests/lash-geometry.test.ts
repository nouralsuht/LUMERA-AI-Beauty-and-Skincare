import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLashFibers, eyeOpenness, fiberOutline, sampleCurve, type Pt } from "../src/lib/lash-geometry";

const upperOpen: Pt[] = Array.from({ length: 9 }, (_, j) => [200 - j * 10, 100 - Math.sin(j / 8 * Math.PI) * 14]);
const lowerOpen: Pt[] = Array.from({ length: 9 }, (_, j) => [200 - j * 10, 100 + Math.sin(j / 8 * Math.PI) * 10]);
const upperClosed: Pt[] = upperOpen.map(([x], j) => [x, 100 - Math.sin(j / 8 * Math.PI) * 1]);
const lowerClosed: Pt[] = lowerOpen.map(([x], j) => [x, 100 + Math.sin(j / 8 * Math.PI) * 1]);
const styles = ["natural", "wispy", "volume", "catEye", "doll"] as const;
const rot = (p: Pt, a: number, s: number): Pt => [(p[0] * Math.cos(a) - p[1] * Math.sin(a)) * s, (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * s];

test("fibers are finite, tapered to a point, and deterministic", () => {
  for (const s of styles) {
    const a = buildLashFibers(s, upperOpen, lowerOpen, [0, -1], 400, 0);
    const b = buildLashFibers(s, upperOpen, lowerOpen, [0, -1], 400, 0);
    assert.ok(a.length > 10, s);
    assert.deepEqual(a, b, `${s} deterministic`);
    for (const f of a) {
      for (const v of Object.values(f)) assert.ok(Number.isFinite(v));
      assert.ok(f.w > 0 && f.w < 2, `${s} fine root width`);
      const o = fiberOutline(f);
      assert.deepEqual(o.tip, [f.tx, f.ty]);
      assert.ok(Math.hypot(o.lc[0] - o.rc[0], o.lc[1] - o.rc[1]) < Math.hypot(o.l[0] - o.r[0], o.l[1] - o.r[1]), "tapers");
    }
  }
});

test("smooth lid curve passes through landmarks", () => {
  assert.deepEqual(sampleCurve(upperOpen, 0), upperOpen[0]);
  const m = sampleCurve(upperOpen, 0.5);
  assert.ok(Math.abs(m[0] - upperOpen[4][0]) < 1e-9 && Math.abs(m[1] - upperOpen[4][1]) < 1e-9);
});

test("scale and roll transform fibers consistently", () => {
  const a = 0.4, k = 1.7;
  const base = buildLashFibers("natural", upperOpen, lowerOpen, [0, -1], 400, 0);
  const t = buildLashFibers("natural", upperOpen.map(p => rot(p, a, k)), lowerOpen.map(p => rot(p, a, k)), rot([0, -1], a, 1), 400 * k, 0);
  assert.equal(t.length, base.length);
  base.forEach((f, i) => {
    const r = rot([f.tx, f.ty], a, k);
    assert.ok(Math.hypot(r[0] - t[i].tx, r[1] - t[i].ty) < 1e-6);
  });
});

test("closed eyes shorten upper lashes and drop lower lashes", () => {
  assert.ok(eyeOpenness(upperOpen, lowerOpen) > 0.8);
  assert.equal(eyeOpenness(upperClosed, lowerClosed), 0);
  const open = buildLashFibers("doll", upperOpen, lowerOpen, [0, -1], 400, 0);
  const closed = buildLashFibers("doll", upperClosed, lowerClosed, [0, -1], 400, 0);
  assert.ok(closed.length < open.length, "no lower lashes when closed");
  const rise = (fs: typeof open) => Math.max(...fs.map(f => f.ry - f.ty));
  assert.ok(rise(closed) < rise(open) * 0.6, "upward lashes suppressed");
  for (const f of open.filter(f => f.ty > f.ry)) assert.ok(f.ty - f.ry < 400 * 0.02, "no huge lower spikes");
});
