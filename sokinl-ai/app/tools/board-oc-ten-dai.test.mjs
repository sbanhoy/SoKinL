// Bảng so sánh: tên lựa chọn dài phải rút theo cụm trọn nghĩa, dòng «CHỌN NHANH» phải nói khi nào chọn,
// không lặp tên (lỗi thật 22/12/2026: «Xe đẩy cà phê» ra «XE», bảng cuối ra «XE XE», «QUÁN NG»).
// Chạy: node --test sokinl-ai/app/tools/board-oc-ten-dai.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { normalizeOptionCompareBoard, shortName } from "./board-oc.mjs";
import { validateDraft } from "./draft-validate.mjs";

const scenes = [
  { id: "s01", voiceover: "Mở quán cà phê nhỏ: xe đẩy cà phê, kiosk hay quán có chỗ ngồi?", on_screen_text: "Chọn cái nào?" },
  { id: "s02", voiceover: "Xe đẩy cà phê gọn nhất, sắm ít đồ.", on_screen_text: "Xe đẩy" },
  { id: "s03", voiceover: "Kiosk có mái che, khách mang đi.", on_screen_text: "Kiosk" },
  { id: "s04", voiceover: "Quán có chỗ ngồi giữ khách lâu hơn.", on_screen_text: "Quán" },
  { id: "s05", voiceover: "Chọn nhanh: mới thử nghề thì xe đẩy, góc đông thì kiosk, có khách quen thì mở quán.", on_screen_text: "Chọn nhanh" },
];
const options = [{ name: "Xe đẩy cà phê" }, { name: "Kiosk" }, { name: "Quán có chỗ ngồi" }];
const rows = [{ opt: 1, text: "Mới thử nghề", at: "thử" }, { opt: 2, text: "Góc đông người", at: "góc" }, { opt: 3, text: "Có khách quen", at: "quen" }];
const boards = (r) => [null, { chips: ["Sắm ít đồ"] }, { chips: ["Có mái che"] }, { chips: ["Giữ khách lâu"] }, { rows: r }];
const build = (r = rows) => normalizeOptionCompareBoard({ scenes, boards: boards(r), options, title: "Mở quán cà phê nhỏ", intent: "comparison" });

test("tên dài rút theo cụm trọn nghĩa, không cắt giữa từ", () => {
  for (const [dai, ngan] of [["Xe đẩy cà phê", "Xe đẩy"], ["Quán có chỗ ngồi", "Quán"], ["Quán cà phê vỉa hè", "Quán"], ["Cửa hàng tiện lợi", "Cửa hàng"], ["Google Workspace", "Google"], ["Kiosk", "Kiosk"]]) {
    assert.equal(shortName(dai), ngan);
  }
});

test("hai tên rút trùng nhau thì lấy phần khác nhau ở đuôi", () => {
  assert.equal(shortName("Quán cà phê vỉa hè", ["Quán"]), "vỉa hè");
});

test("bảng dựng ra giữ đủ tên và câu «khi nào chọn»", () => {
  const b = build();
  assert.deepEqual(b.options.map((o) => o.name), ["Xe đẩy", "Kiosk", "Quán"]);
  assert.deepEqual(b.scenes.at(-1).rows.map((r) => r.text), rows.map((r) => r.text));
});

test("dòng lặp lại tên đầy đủ của lựa chọn thì thay bằng ý chính của lựa chọn đó", () => {
  assert.deepEqual(build(options.map((o, i) => ({ opt: i + 1, text: o.name }))).scenes.at(-1).rows.map((r) => r.text), ["Sắm ít đồ", "Có mái che", "Giữ khách lâu"]);
});

test("bước kiểm nháp giữ nguyên dòng đúng, chỉ sửa dòng hỏng", () => {
  const b = build();
  const script = { scenes: scenes.map((s) => ({ ...s, lines: [{ text: s.voiceover }] })) };
  const pick = (sb) => validateDraft("option-compare", script, structuredClone(sb)).storyboard.scenes.at(-1).rows;
  assert.deepEqual(pick(b).map((r) => r.text), rows.map((r) => r.text));
  const hong = structuredClone(b);
  hong.scenes.at(-1).rows = [hong.scenes.at(-1).rows[1]];
  const sua = pick(hong);
  assert.deepEqual(sua.map((r) => r.opt), [1, 2, 3]);
  assert.equal(sua[1].text, "Góc đông người");
  assert.deepEqual([sua[0].text, sua[2].text], ["Sắm ít đồ", "Giữ khách lâu"]);
});
