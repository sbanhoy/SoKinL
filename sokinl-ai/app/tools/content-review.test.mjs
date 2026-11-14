// Test content-review.mjs — duyệt nội dung TRƯỚC render. Không gọi LLM thật:
// mọi ca bơm `chat` giả để kiểm payload gửi đi và cách quyết định pass/fail/skip.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { reviewDraft } from "./content-review.mjs";

function fixture({ scenes, facts = [], prompt = "làm video về hesman", withScript = true, rootScript = false, intake = true } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "cr-test-"));
  mkdirSync(path.join(dir, "data"), { recursive: true });
  if (withScript) {
    const payload = JSON.stringify({ title: "Hesman", scenes }, null, 2);
    writeFileSync(path.join(dir, rootScript ? "script.json" : "data/script.json"), payload);
  }
  writeFileSync(
    path.join(dir, "data/research.json"),
    JSON.stringify({
      needed: true,
      subject: "Dũng sĩ Hesman",
      sources: [{ url: "https://vi.wikipedia.org/wiki/Hesman", title: "Wikipedia" }],
      facts: facts.map((text) => ({ text, source: { url: "https://vi.wikipedia.org/wiki/Hesman", title: "Wikipedia" } })),
    }),
  );
  if (intake) writeFileSync(path.join(dir, "data/intake.json"), JSON.stringify({ prompt, kit: "comic" }));
  return dir;
}

const SCENES = [{ id: "s01", voiceover: "Xin chào các bạn", on_screen_text: "XIN CHÀO" }];

test("blocking có phần tử → fail, chuyển object thành chuỗi", async () => {
  const dir = fixture({ scenes: SCENES });
  let seen = null;
  const out = await reviewDraft({
    dir,
    prompt: "làm video về hesman",
    kitId: "comic",
    chat: async (args) => {
      seen = args;
      return { ok: true, text: '```json\n{"blocking":[{"text":"bịa NASA"}],"minor":["nhịp chậm"]}\n```' };
    },
  });
  assert.equal(out.verdict, "fail");
  assert.deepEqual(out.blocking, ["bịa NASA"]);
  assert.deepEqual(out.minor, ["nhịp chậm"]);
  assert.ok(Number.isFinite(out.ms));
  assert.equal(seen.caller, "content-review");
  assert.equal(seen.json, true);
  assert.equal(seen.timeoutMs, 90000);
  assert.equal(seen.attempts, 2);
});

test("không blocking → pass dù LLM tự nói verdict fail", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Hesman là truyện tranh Việt Nam."] });
  const out = await reviewDraft({
    dir,
    prompt: "làm video về hesman",
    kitId: "comic",
    chat: async () => ({ ok: true, text: JSON.stringify({ verdict: "fail", blocking: [], minor: [] }) }),
  });
  assert.equal(out.verdict, "pass");
});

test("payload gửi đi có câu người dùng, lời đọc, chữ trên màn hình, sự thật có nguồn", async () => {
  const dir = fixture({
    scenes: [
      { id: "s01", voiceover: "Lời đọc đặc biệt ABC", on_screen_text: "CHỮ TRÊN MÀN HÌNH XYZ" },
    ],
    facts: ["Sự thật có nguồn QWE"],
  });
  let sent = "";
  await reviewDraft({
    dir,
    prompt: "câu người dùng riêng",
    kitId: "comic",
    chat: async ({ messages }) => {
      sent = JSON.stringify(messages);
      return { ok: true, text: '{"blocking":[],"minor":[]}' };
    },
  });
  for (const needle of ["Lời đọc đặc biệt ABC", "CHỮ TRÊN MÀN HÌNH XYZ", "Sự thật có nguồn QWE", "câu người dùng riêng"]) {
    assert.ok(sent.includes(needle), `thiếu: ${needle}`);
  }
  assert.ok(sent.length < 20000);
});

test("LLM trả ok:false → skip", async () => {
  const dir = fixture({ scenes: SCENES });
  const out = await reviewDraft({ dir, prompt: "x", kitId: "comic", chat: async () => ({ ok: false, text: "", error: "timeout" }) });
  assert.equal(out.verdict, "skip");
  assert.deepEqual(out.blocking, []);
});

test("LLM ném lỗi → skip, không ném ra ngoài", async () => {
  const dir = fixture({ scenes: SCENES });
  const out = await reviewDraft({ dir, prompt: "x", kitId: "comic", chat: async () => { throw new Error("mất mạng"); } });
  assert.equal(out.verdict, "skip");
});

test("LLM trả chữ không phải JSON → skip", async () => {
  const dir = fixture({ scenes: SCENES });
  const out = await reviewDraft({ dir, prompt: "x", kitId: "comic", chat: async () => ({ ok: true, text: "khong phai json" }) });
  assert.equal(out.verdict, "skip");
});

test("chưa có kịch bản → skip, không gọi LLM", async () => {
  const dir = fixture({ scenes: [], withScript: false });
  let called = false;
  const out = await reviewDraft({ dir, prompt: "x", kitId: "comic", chat: async () => { called = true; return { ok: true, text: '{"blocking":[]}' }; } });
  assert.equal(out.verdict, "skip");
  assert.equal(called, false);
});

test("script.json ở gốc project vẫn đọc được", async () => {
  const dir = fixture({ scenes: SCENES, rootScript: true });
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async () => ({ ok: true, text: '{"blocking":["sai dấu"],"minor":[]}' }),
  });
  assert.equal(out.verdict, "fail");
});

test("thiếu prompt truyền vào → lấy câu trong data/intake.json", async () => {
  const dir = fixture({ scenes: SCENES, prompt: "câu từ intake" });
  let sent = "";
  await reviewDraft({
    dir,
    kitId: "comic",
    chat: async ({ messages }) => {
      sent = JSON.stringify(messages);
      return { ok: true, text: '{"blocking":[]}' };
    },
  });
  assert.ok(sent.includes("câu từ intake"));
});

test("chữ hiển thị chỉ có trong storyboard cũng được gửi đi duyệt", async () => {
  const dir = fixture({ scenes: SCENES });
  writeFileSync(
    path.join(dir, "data/storyboard.json"),
    JSON.stringify({ scenes: [{ id: "s01", type: "cover", title: { text: "TIÊU ĐỀ TỪ STORYBOARD" } }] }),
  );
  let sent = "";
  await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ messages }) => {
      sent = JSON.stringify(messages);
      return { ok: true, text: '{"blocking":[]}' };
    },
  });
  assert.ok(sent.includes("TIÊU ĐỀ TỪ STORYBOARD"));
});

// ---------- Đợt 2A: kiểm TỪNG khẳng định, chặn lỗi gán sai số ----------
test("claim ok:false → fail, chuyển thành blocking và giữ claims", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Họa sĩ mất 1,5 ngày để phân cảnh kịch bản."] });
  const out = await reviewDraft({
    dir,
    prompt: "làm video về hesman",
    kitId: "comic",
    chat: async () => ({
      ok: true,
      text: JSON.stringify({
        claims: [{ text: "1,5 ngày mỗi tập", fact: 1, ok: false, why: "nguồn nói 1,5 ngày để phân cảnh" }],
        blocking: [],
        minor: [],
      }),
    }),
  });
  assert.equal(out.verdict, "fail");
  assert.equal(out.claims.length, 1);
  assert.equal(out.claims[0].fact, 1);
  assert.equal(out.claims[0].ok, false);
  assert.ok(out.blocking.some((b) => b.includes("gán sai nghĩa") && b.includes("1,5 ngày mỗi tập")), JSON.stringify(out.blocking));
});

test("claim có số nhưng không nguồn (fact:null) → fail", async () => {
  const dir = fixture({ scenes: SCENES });
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async () => ({ ok: true, text: JSON.stringify({ claims: [{ text: "97% trẻ em Mỹ", fact: null, ok: true, why: "không có nguồn" }], blocking: [], minor: [] }) }),
  });
  assert.equal(out.verdict, "fail");
  assert.equal(out.claims[0].fact, null);
  assert.ok(out.blocking.some((b) => b.includes("không có sự thật nguồn")), JSON.stringify(out.blocking));
});

test("claim khớp đúng nghĩa (kể cả viết lại 'một ngày rưỡi') → pass, không chặn oan", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Họa sĩ mất 1,5 ngày để phân cảnh kịch bản."] });
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async () => ({
      ok: true,
      text: JSON.stringify({
        claims: [
          { text: "một ngày rưỡi để phân cảnh", fact: 1, ok: true, why: "cùng việc, cùng đơn vị" },
          { text: "Hesman", fact: 0, ok: true, why: "khớp câu người dùng" },
        ],
        blocking: [],
        minor: [],
      }),
    }),
  });
  assert.equal(out.verdict, "pass");
  assert.equal(out.claims.length, 2);
  assert.deepEqual(out.blocking, []);
});

test("claim ghi fact bằng chuỗi số hoặc chép nguyên văn sự thật → quy về chỉ số", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Bộ truyện dài 160 tập.", "Mỗi tập 72 trang."] });
  let payload = "";
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ messages }) => {
      payload = JSON.stringify(messages);
      return {
        ok: true,
        text: JSON.stringify({
          claims: [
            { text: "160 tập", fact: "1", ok: true, why: "khớp" },
            { text: "72 trang", fact: "Mỗi tập 72 trang.", ok: true, why: "khớp" },
          ],
          blocking: [],
        }),
      };
    },
  });
  assert.equal(out.verdict, "pass");
  assert.deepEqual(out.claims.map((c) => c.fact), [1, 2]);
  for (const needle of ["[0] (Câu người dùng)", "[1] Bộ truyện dài 160 tập.", "Mỗi tập 72 trang.", "claims"]) {
    assert.ok(payload.includes(needle), `thiếu: ${needle}`);
  }
});

test("prompt hệ thống dạy kiểm từng khẳng định và nêu ví dụ gán sai số", async () => {
  const dir = fixture({ scenes: SCENES });
  let system = "";
  await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ messages }) => {
      system = String(messages.find((m) => m.role === "system").content);
      return { ok: true, text: '{"claims":[],"blocking":[],"minor":[]}' };
    },
  });
  for (const needle of ["TỪNG KHẲNG ĐỊNH", "cùng chủ thể, cùng đơn vị", "1,5 ngày mỗi tập", '"claims"', "DỮ LIỆU"]) {
    assert.ok(system.includes(needle), `thiếu: ${needle}`);
  }
});

test("kịch bản rất dài bị cắt, tổng nội dung gửi đi ≤ 8000 ký tự", async () => {
  const scenes = Array.from({ length: 120 }, (_, i) => ({ id: `s${i}`, voiceover: "x".repeat(300) }));
  const dir = fixture({ scenes });
  let sent = "";
  const out = await reviewDraft({
    dir,
    prompt: "dài",
    kitId: "comic",
    chat: async ({ messages }) => {
      sent = String(messages.find((m) => m.role === "user").content);
      return { ok: true, text: '{"blocking":[]}' };
    },
  });
  assert.equal(out.verdict, "pass");
  assert.ok(sent.length <= 8000, `dài ${sent.length}`);
});
