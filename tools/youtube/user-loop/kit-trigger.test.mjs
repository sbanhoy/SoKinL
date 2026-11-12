// Test quyết định "bấm vào đâu để mở trang kit" — hàm thuần, không mở Chrome.
// Chạy: node --test tools/youtube/user-loop/kit-trigger.test.mjs
//
// Bối cảnh: trang chủ Studio chỉ vẽ 5 thẻ lưới (button.vcard). 36 kit còn lại nằm sau
// nút "Danh sách" dưới dạng article.krow. Ca 6h/17h phải mở được cả hai kiểu, nếu không
// sẽ chết ở kit đầu tiên ngoài 5 thẻ lưới (11/11 lộ ra với kit comic).
import test from "node:test";
import assert from "node:assert/strict";
import { chooseKitTrigger, describeMissingKit, KIT_LIST_TOGGLE_TEXT } from "./kit-trigger.mjs";

const vcard = (kitId) => ({ kind: "vcard", kitId });
const row = (kitId) => ({ kind: "row", kitId });

test("1. kit có thẻ lưới -> bấm thẻ lưới, không cần bấm Danh sách", () => {
  const t = chooseKitTrigger("farm", [vcard("farm"), vcard("tech")]);
  assert.deepEqual(t, { kind: "vcard", selector: 'button.vcard[data-open="farm"]' });
});

test("2. kit chỉ có trong Danh sách -> bấm dòng .krow (đúng lỗi kit comic 11/11)", () => {
  const t = chooseKitTrigger("comic", [vcard("farm"), vcard("tech")]);
  assert.equal(t, null);
  const t2 = chooseKitTrigger("comic", [vcard("farm"), vcard("tech"), row("comic")]);
  assert.deepEqual(t2, { kind: "row", selector: '.krow[data-open="comic"]' });
});

test("3. kit có cả hai kiểu -> ưu tiên thẻ lưới (một cú bấm, không phải đổi chế độ xem)", () => {
  const t = chooseKitTrigger("tech", [row("tech"), vcard("tech")]);
  assert.equal(t.kind, "vcard");
});

test("4. không có kit nào khớp -> null, kèm lý do đọc được", () => {
  assert.equal(chooseKitTrigger("comic", []), null);
  assert.equal(chooseKitTrigger("", [vcard("farm")]), null);
  const msg = describeMissingKit("comic", [vcard("farm"), vcard("tech")]);
  assert.match(msg, /không có thẻ kit "comic"/);
  assert.match(msg, /farm/);
  assert.match(msg, /tech/);
});

test("5. nhãn nút chuyển sang Danh sách là chữ người dùng thấy", () => {
  assert.equal(KIT_LIST_TOGGLE_TEXT, "Danh sách");
});
