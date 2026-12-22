import test from "node:test";
import assert from "node:assert/strict";
import "../../web/review-card.js";
import { explainError, ALLOWED_ACTIONS } from "../error-map.mjs";

const card = globalThis.SokinlReviewCard;
const MD = "# Facts\n\n- Đề của người dùng: <b>đề</b>\n- advice: phiên âm /ədˈvaɪs/ — https://en.wiktionary.org/wiki/advice\n- «advices» → «advice»: do model viết, CHƯA đối chiếu từ điển\n";

test("thẻ duyệt tách câu chưa tra với câu có nguồn, bỏ dòng nhắc đề", () => {
  const facts = card.parseFacts(MD);
  assert.deepEqual(facts.map((f) => f.unchecked), [false, true]);
  const html = card.cardHtml({ projectId: "a-1", facts, warnings: ["<img src=x>"], version: "j1" });
  assert.match(html, /chưa tra từ điển/);
  assert.match(html, /Duyệt và xuất video/);
  assert.doesNotMatch(html, /<img src=x>/);
});

test("linkify thoát ký tự và chỉ nhận https", () => {
  assert.equal(card.linkify("<i> javascript:alert(1)"), "&lt;i&gt; javascript:alert(1)");
  assert.match(card.linkify("xem https://www.a.vn/x"), /<a href="https:\/\/www\.a\.vn\/x"[^>]*>a\.vn<\/a>/);
});

test("duyệt: ký A, B kiểu human rồi chạy tiếp; cổng từ chối thì không chạy", async () => {
  const calls = [];
  const real = globalThis.fetch;
  const reply = (ok, data) => ({ ok, status: ok ? 200 : 500, json: async () => data });
  try {
    globalThis.fetch = async (url, o) => { calls.push([url, JSON.parse(o.body)]); return reply(true, { job: { id: "j2" } }); };
    assert.equal((await card.approveAndResume("p", "j1")).id, "j2");
    assert.deepEqual(calls.map(([u, b]) => [u, b.gate || b.action, b.kind]), [["/api/projects/p/approve", undefined, undefined], ["/api/projects/p/run", "resume", undefined]]);
    calls.length = 0;
    globalThis.fetch = async (url) => { calls.push(url); return reply(false, { error: "report has errors" }); };
    await assert.rejects(card.approveAndResume("p", "j1"), /report has errors/);
    assert.equal(calls.length, 1);
  } finally { globalThis.fetch = real; }
});

test("chỉ job dừng vì needs_review mới hiện thẻ duyệt; lời giải thích không báo là hỏng", () => {
  assert.equal(card.needsReview({ state: "failed", errorCode: "needs_review" }), true);
  assert.equal(card.needsReview({ state: "failed", errorCode: "failed" }), false);
  const e = explainError("Đã dựng xong khung hình, đang chờ duyệt nội dung và hình trước khi xuất video.\ntimeout");
  assert.equal(e.code, "needs_review");
  assert.ok(e.actions.every((a) => ALLOWED_ACTIONS.has(a)));
});
