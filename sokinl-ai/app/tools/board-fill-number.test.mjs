// Ô số đếm (kit chữ động): AI từng điền chữ "Xem" vào ô số, video hiện "NaN" giữa hình (22/12/2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BOARD_SPECS } from "./board-specs.mjs";
import { slotsOf, checkFill, applyFill, buildFillMessages } from "./board-fill.mjs";

const spec = BOARD_SPECS["kinetic-type"];
const board = JSON.parse(readFileSync(new URL("../../../kits/kit-kinetic-type/data/storyboard.json", import.meta.url), "utf8"));
const slots = slotsOf(spec, board, {});
const prompt = "Mua đồ cũ nhớ kiểm tra kỹ trước khi trả tiền";
const fill = (value, suffix) => ({
  title: "Mua đồ cũ",
  slots: { ...Object.fromEntries(slots.map((s) => [s.id, "Xem kỹ"])), "kt-number.value": value, "kt-number.suffix": suffix },
});
const numberErrors = (value, suffix = " LẦN") =>
  checkFill({ spec, slots, answer: fill(value, suffix), sourceText: prompt }).filter((e) => e.startsWith("kt-number.value:") && e.includes("phải là con số"));

test("ô số nhận chữ → báo lỗi để AI viết lại", () => {
  for (const bad of ["Xem", "một", "2x", "NaN"]) assert.equal(numberErrors(bad).length, 1, bad);
});

test("ô số nhận con số → đạt và ghi ra kiểu số", () => {
  for (const good of ["1", 1, "2"]) assert.deepEqual(numberErrors(good), [], String(good));
  const out = applyFill(slots, board, {}, fill("1", "LẦN")).storyboard;
  const cell = out.scenes.find((s) => s.type === "kt-number").numbers[0];
  assert.equal(cell.value, 1);
});

test("câu lệnh viết nói rõ ô nào chỉ nhận con số", () => {
  const text = buildFillMessages({ spec, slots, prompt }).map((m) => m.content).join("\n");
  assert.match(text, /"kt-number\.value" \(hình, CHỈ điền con số/);
  assert.doesNotMatch(text, /"kt-hook\.word" \(hình, CHỈ điền con số/);
});

test("đề không có số: để trống ô số thì đạt, phân cảnh không còn value", () => {
  const answer = fill("", "XEM KỸ");
  const errors = checkFill({ spec, slots, answer, sourceText: prompt });
  assert.deepEqual(errors.filter((e) => e.startsWith("kt-number.")), []);
  const cell = applyFill(slots, board, {}, answer).storyboard.scenes.find((x) => x.type === "kt-number").numbers[0];
  assert.equal("value" in cell, false);
  assert.equal(cell.suffix.trim(), "XEM KỸ");
});
