import { test } from "node:test";
import assert from "node:assert/strict";
import { STYLES, checkProduct, normaliseProducts } from "../lib/check-product.mjs";
import { cardComposition, onAccent } from "../lib/promo-inject.mjs";

test("normaliseProducts: extractor draft shape -> image, imageKind, photos (cut-out for packshots, photo otherwise)", () => {
  const d = normaliseProducts({ products: [{ images: [
    { file: "a.jpg", kind: "packshot", cutout: "a-cut.png", suspect: false },
    { file: "b.jpg", kind: "lifestyle", cutout: null },
    { file: "c.jpg", kind: "packshot", cutout: "c-cut.png", suspect: true }] }] });
  const p = d.products[0];
  assert.equal(p.image, "a-cut.png");
  assert.equal(p.imageKind, "cutout");
  assert.deepEqual(p.photos.map((x) => [x.src, x.kind]), [["a-cut.png", "cutout"], ["b.jpg", "photo"], ["c.jpg", "photo"]]);
});

test("normaliseProducts: images marked skip never reach the scenes", () => {
  const p = normaliseProducts({ products: [{ images: [{ file: "a.jpg", kind: "lifestyle" }, { file: "info.jpg", kind: "packshot", cutout: "info-cut.png", skip: true }] }] }).products[0];
  assert.deepEqual(p.photos.map((x) => x.src), ["a.jpg"]);
});

test("normaliseProducts: a hand-filled image wins and its kind is read from the name", () => {
  const p = normaliseProducts({ products: [{ image: "x-cut.png", photos: ["y.jpg"] }] }).products[0];
  assert.equal(p.imageKind, "cutout");
  assert.deepEqual(p.photos.map((x) => x.kind), ["cutout", "photo"]);
});

test("checkProduct: required fields and limits", () => {
  const bad = checkProduct({ style: "nope", accent: "red", shop: {}, products: [], slam: { words: ["a"] }, outro: {} }, ".");
  for (const re of [/style "nope"/, /accent/, /shop\.name/, /at least one product/, /slam\.words/, /outro\.line/, /outro\.contact/])
    assert.ok(bad.errors.some((e) => re.test(e)), `expected an error matching ${re}`);
});

test("cardComposition fills the id and index everywhere; onAccent picks readable ink", () => {
  const html = cardComposition("#__ID__ { } id=\"__ID__\" Number(\"__INDEX__\") __timelines[\"__ID__\"]", 2);
  assert.ok(!html.includes("__ID__") && !html.includes("__INDEX__"));
  assert.ok(html.includes("pp-card-3") && html.includes('"2"'));
  assert.equal(onAccent("#ffffff"), "#101412");
  assert.equal(onAccent("#10204a"), "#ffffff");
});

test("checkProduct accepts every shipped look and rejects an unknown one", () => {
  const base = { shop: { name: "S" }, products: [{ name: "P", image: "x.jpg" }], outro: { line: "L", contact: { value: "u" } } };
  for (const style of STYLES) assert.ok(!checkProduct({ ...base, style }, ".").errors.some((e) => /style/.test(e)), style);
  assert.deepEqual(STYLES, ["night-block", "pastel-band", "soft-luxe", "pop-sticker", "editorial-mono"]);
  assert.ok(checkProduct({ ...base, style: "retro" }, ".").errors.some((e) => /style "retro"/.test(e)));
});
