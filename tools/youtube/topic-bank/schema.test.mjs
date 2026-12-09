import test from "node:test";
import assert from "node:assert/strict";
import { validateTopic, validateKitTopics, countWords, hasVietnamese, TOPIC } from "./schema.mjs";

const good = () => ({
  title: "Shop thời trang ra mắt bộ sưu tập thu đông cho dân văn phòng",
  demo: { sanPham: "Bộ sưu tập thu đông của shop Mây", chiTiet: ["áo khoác dạ màu be", "quần ống suông đen"] },
  beats: ["Mở bằng nỗi lo mặc sai tiết trời", "Chốt 3 món dễ phối", "Mời ghé thử trong tuần này"],
  keywords: ["thời trang thu đông", "áo khoác dạ", "shop Mây"],
});

test("topic đúng chuẩn thì qua", () => {
  assert.deepEqual(validateTopic(good(), { kitId: "comic" }), { ok: true, errors: [] });
});

test("thiếu nhịp hoặc thừa từ khoá thì báo lỗi đọc được", () => {
  const t = { ...good(), beats: ["một nhịp"], keywords: ["a", "b", "c", "d", "e", "f"] };
  const r = validateTopic(t, { kitId: "comic" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => /3 nhịp/.test(e)), r.errors.join("; "));
  assert.ok(r.errors.some((e) => /3-5 từ khoá/.test(e)), r.errors.join("; "));
});

test("nội dung chứa chữ kit là hỏng", () => {
  const t = { ...good(), title: "Kit comic ra mắt bộ sưu tập thu đông cho dân văn phòng" };
  const r = validateTopic(t, { kitId: "comic" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => /"kit"/i.test(e)));
});

test("đề bài phải có dấu tiếng Việt và đúng 8-20 từ", () => {
  assert.equal(hasVietnamese("Shop thoi trang ra mat"), false);
  assert.equal(hasVietnamese("Shop thời trang ra mắt"), true);
  assert.equal(countWords("  một   hai ba "), 3);
  const short = { ...good(), title: "Shop ra mắt đồ mới" };
  assert.equal(validateTopic(short, { kitId: "comic" }).ok, false);
});

test("trùng đề bài với kho hiện có là hỏng", () => {
  const r = validateTopic(good(), { kitId: "comic", seenTitles: [good().title] });
  assert.equal(r.ok, false);
});

test("một kit phải đủ 3 chủ đề và không trùng nhau", () => {
  assert.equal(validateKitTopics([good(), good(), good()], { kitId: "comic" }).ok, false);
  assert.equal(validateKitTopics([good(), good(), good()], { kitId: "comic" }).errors.some((e) => /trùng/.test(e)), true);
});

test("title quá 80 ký tự bị chặn: biên 80 không lỗi ký tự, 81 mới lỗi", () => {
  assert.equal(TOPIC.MAX_CHARS, 80);

  // Câu 80 ký tự thật (15 từ) nên chỉ được soi ở luật ký tự, không soi luật số từ.
  const ok80 = "Thương hiệu mỹ phẩm nội địa chọn chiến dịch TikTok chuyên nghiệp nhóm khách hàng";
  const bad81 = "Thương hiệu mỹ phẩm nội địa chọn chiến dịch TikTok chuyên nghiệp nhóm khách nhanh";
  assert.equal(ok80.length, 80);
  assert.equal(bad81.length, 81);

  const r80 = validateTopic({ ...good(), title: ok80 }, { kitId: "comic" });
  assert.equal(r80.errors.some((e) => /80 ký tự/.test(e)), false, r80.errors.join("; "));

  const r81 = validateTopic({ ...good(), title: bad81 }, { kitId: "comic" });
  assert.equal(r81.ok, false);
  assert.ok(r81.errors.some((e) => /80 ký tự/.test(e)), r81.errors.join("; "));
});

test("title quá 18 từ bị chặn", () => {
  const title = "Shop hoa bán bó cúc cưới cho dân văn phòng ở quận ba sáng thứ hai tuần này đông";
  assert.ok(countWords(title) > 18, String(countWords(title)));
  assert.ok(title.length <= 80);

  const r = validateTopic({ ...good(), title }, { kitId: "comic" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => /8-18 từ/.test(e)), r.errors.join("; "));
});
