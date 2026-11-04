import { test } from "node:test";
import assert from "node:assert/strict";
import { BAR, CARD, OUTRO, cardLength, computeSlots, planMusic, slamTiming } from "../lib/promo-slots.mjs";

const drive = { drop: 2.02, loop: [8.02, 16.02], energyEnd: 16.5, hit: 18.02, end: 24.04 };
const calm = { drop: 2.0, loop: [2.0, 10.0], energyEnd: 10.0, hit: null, end: 17.99 };
const sum = (segs) => segs.reduce((s, [a, b]) => s + (b - a), 0);

test("slamTiming: few words get a beat each, long lines half a beat; never below 1.5 s", () => {
  assert.deepEqual(slamTiming(3), { interval: 0.5, duration: 2 });
  assert.deepEqual(slamTiming(6), { interval: 0.25, duration: 2 });
  assert.equal(slamTiming(2).duration, 1.5);
  assert.equal(slamTiming(8).interval, 0.25);
});

test("planMusic (hit track): the hit meets the end card for any whole-bar body", () => {
  for (const body of [8, 10, 12, 14, 9.3, 11.7]) {
    const m = planMusic(drive, body);
    assert.ok(Math.abs(m.hit - (drive.drop + body + m.slack)) < 1e-3, `hit at end card for body ${body}`);
    assert.ok(m.slack >= 0 && m.slack < BAR + 1e-6);
    // the spliced bed plays the hit at the same moment: audio time of the hit = sum of the segments before it
    let played = 0;
    for (const [a, b] of m.segments) {
      if (drive.hit >= a && drive.hit <= b) { played += drive.hit - a; break; }
      played += b - a;
    }
    assert.ok(Math.abs(played - m.hit) < 1e-3, `bed hit ${played} vs end card ${m.hit}`);
    assert.ok(m.total === Math.round((m.outroAt + OUTRO) * 1000) / 1000);
  }
});

test("planMusic: too little content for the track throws", () => {
  assert.throws(() => planMusic(drive, -1), /too short/);
});

test("planMusic (no hit): energy lasts through the end card start and the impact is synthetic", () => {
  const m = planMusic(calm, 12);
  assert.equal(m.synthHit, true);
  assert.equal(m.outroAt, 14);
  const odd = planMusic(calm, 10.5); // 10.5 s of content: the end card moves to the next bar line
  assert.equal(odd.slack, 1.5);
  assert.ok(Math.abs((odd.outroAt - calm.drop) % BAR) < 1e-6);
  assert.ok(sum(m.segments) >= m.outroAt + 1);
});

test("computeSlots: scenes are contiguous, one card per product, hit == end card start", () => {
  const data = { products: [{}, {}, {}], slam: { words: ["BỨT", "MỖI", "CHÂN"] } };
  const s = computeSlots(data, drive);
  assert.deepEqual(s.scenes.map((x) => x.id), ["open", "card-1", "card-2", "card-3", "slam", "finale"]);
  let t = 0;
  for (const sc of s.scenes) { assert.ok(Math.abs(sc.start - t) < 1e-3); t += sc.duration; }
  assert.ok(Math.abs(t - s.duration) < 1e-3);
  assert.equal(s.scenes.find((x) => x.id === "card-1").duration, CARD);
  const fin = s.scenes.find((x) => x.id === "finale");
  assert.ok(Math.abs(fin.start + fin.cta - s.music.hit) < 1e-3, "the call to action starts on the hit");
});

test("computeSlots: no slam words → no slam scene; zero products throws", () => {
  const s = computeSlots({ products: [{}, {}], slam: { words: [] } }, calm);
  assert.ok(!s.scenes.some((x) => x.id === "slam"));
  assert.throws(() => computeSlots({ products: [] }, calm), /at least one product/);
});

test("soft-luxe: two-bar cards and a phrase slam; the call to action still lands on the hit", () => {
  assert.equal(cardLength("soft-luxe"), 4);
  assert.equal(cardLength("night-block"), CARD);
  assert.deepEqual(slamTiming(4, "soft-luxe"), { interval: 0.5, duration: 3 });
  const s = computeSlots({ style: "soft-luxe", products: [{}, {}, {}], slam: { words: ["a", "b", "c", "d"] } }, drive);
  assert.equal(s.scenes.find((x) => x.id === "card-1").duration, 4);
  const fin = s.scenes.find((x) => x.id === "finale");
  assert.ok(Math.abs(fin.start + fin.cta - s.music.hit) < 1e-3);
});

test("editorial-mono shares the phrase slam and two-bar cards; pop-sticker is a fast look", () => {
  assert.equal(cardLength("editorial-mono"), 4);
  assert.equal(cardLength("pop-sticker"), CARD);
  assert.deepEqual(slamTiming(4, "editorial-mono"), { interval: 0.5, duration: 3 });
  assert.deepEqual(slamTiming(4, "pop-sticker"), { interval: 0.5, duration: 2.5 });
  for (const style of ["editorial-mono", "pop-sticker"]) {
    const s = computeSlots({ style, products: [{}, {}, {}], slam: { words: ["a", "b", "c", "d"] } }, drive);
    const fin = s.scenes.find((x) => x.id === "finale");
    assert.ok(Math.abs(fin.start + fin.cta - s.music.hit) < 1e-3, style);
  }
});
