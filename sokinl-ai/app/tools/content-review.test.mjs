// Test content-review.mjs — duyệt nội dung TRƯỚC render. Không gọi LLM thật:
// mọi ca bơm `chat` giả để kiểm payload gửi đi và cách quyết định pass/fail/skip.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { reviewDraft } from "./content-review.mjs";
import { BOARD_SPECS } from "./board-specs.mjs";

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
  const calls = [];
  const out = await reviewDraft({
    dir,
    prompt: "làm video về hesman",
    kitId: "comic",
    chat: async (args) => {
      calls.push(args);
      return { ok: true, text: '```json\n{"blocking":[{"text":"bịa NASA"}],"minor":["nhịp chậm"]}\n```' };
    },
  });
  assert.equal(out.verdict, "fail");
  assert.deepEqual(out.blocking, ["bịa NASA"]);
  assert.deepEqual(out.minor, ["nhịp chậm"]);
  assert.ok(Number.isFinite(out.ms));
  assert.equal(calls.length, 2);
  assert.equal(calls[0].caller, "content-review");
  assert.equal(calls[0].json, true);
  assert.equal(calls[0].timeoutMs, 75000);
  assert.equal(calls[0].attempts, 2);
  assert.equal(calls[1].caller, "content-review-2");
  assert.equal(calls[1].json, true);
  assert.deepEqual(out.passes.map((p) => [p.name, p.verdict]), [
    ["claims", "fail"],
    ["phong-dai-them-that", "pass"],
  ]);
  for (const pass of out.passes) assert.ok(Number.isFinite(pass.ms));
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
  const payloads = [];
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ messages }) => {
      payloads.push(JSON.stringify(messages));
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
  const sent1 = payloads[0];
  const sent2 = payloads[1];
  for (const needle of ["[0] (Câu người dùng)", "[1] Bộ truyện dài 160 tập.", "Mỗi tập 72 trang.", "claims"]) {
    assert.ok(sent1.includes(needle), `lượt 1 thiếu: ${needle}`);
  }
  for (const needle of ["[0] (Câu người dùng)", "[1] Bộ truyện dài 160 tập.", "Mỗi tập 72 trang.", "issues"]) {
    assert.ok(sent2.includes(needle), `lượt 2 thiếu: ${needle}`);
  }
});

test("prompt hệ thống dạy kiểm từng khẳng định và nêu ví dụ gán sai số", async () => {
  const dir = fixture({ scenes: SCENES });
  const systems = [];
  await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ messages }) => {
      systems.push(String(messages.find((m) => m.role === "system").content));
      return { ok: true, text: '{"claims":[],"blocking":[],"minor":[]}' };
    },
  });
  const system = systems[0];
  for (const needle of ["TỪNG KHẲNG ĐỊNH", "cùng chủ thể, cùng đơn vị", "1,5 ngày mỗi tập", '"claims"', "DỮ LIỆU"]) {
    assert.ok(system.includes(needle), `thiếu: ${needle}`);
  }
});

test("prompt lượt 2 dạy đúng 2 loại lỗi phóng đại/thêm thắt kèm ví dụ 180.000", async () => {
  const dir = fixture({ scenes: SCENES });
  let system = "";
  await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ messages }) => {
      system = String(messages.find((m) => m.role === "system").content);
      return { ok: true, text: '{"claims":[],"blocking":[],"issues":[]}' };
    },
  });
  for (const needle of ["PHÓNG ĐẠI", "THÊM THẮT", "có lúc lên đến 180.000", "180.000 bản mỗi tập", '"issues"', "một mình"]) {
    assert.ok(system.includes(needle), `thiếu: ${needle}`);
  }
});

// ---------- Đợt 2B: lượt 2 bắt phóng đại / thêm thắt ----------
test("lượt 2 báo phóng đại + thêm thắt → fail, ghi rõ loại và nguồn", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Con số phát hành có lúc lên đến 180.000 bản một tập."] });
  const calls = [];
  const out = await reviewDraft({
    dir,
    prompt: "làm video về hesman",
    kitId: "comic",
    chat: async (args) => {
      calls.push(args.caller);
      if (args.caller === "content-review") return { ok: true, text: '{"claims":[],"blocking":[],"minor":[]}' };
      return {
        ok: true,
        text: JSON.stringify({
          issues: [
            { text: "180.000 bản mỗi tập", type: "phong-dai", fact: 1, why: "bỏ chữ có lúc" },
            { text: "160 tập, một mình", type: "them-that", fact: null, why: "nguồn không nói một mình" },
          ],
        }),
      };
    },
  });
  assert.deepEqual(calls, ["content-review", "content-review-2"]);
  assert.equal(out.verdict, "fail");
  assert.equal(out.blocking.length, 2);
  assert.ok(out.blocking[0].startsWith('phóng đại: "180.000 bản mỗi tập" (nguồn [1])'), out.blocking[0]);
  assert.ok(out.blocking[1].startsWith('thêm thắt: "160 tập, một mình" (không có nguồn)'), out.blocking[1]);
  assert.deepEqual(out.passes.map((p) => p.verdict), ["pass", "fail"]);
});

test("lượt 2 lỗi hạ tầng (kể cả thử lại), lượt 1 ổn → skip (thiếu nửa duyệt)", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Hesman là truyện tranh Việt Nam."] });
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ caller }) => {
      if (caller === "content-review-2") return { ok: false, text: "", error: "timeout" };
      return { ok: true, text: '{"claims":[],"blocking":[],"minor":[]}' };
    },
  });
  assert.equal(out.verdict, "skip");
  assert.deepEqual(out.blocking, []);
  assert.deepEqual(out.passes.map((p) => [p.name, p.verdict]), [
    ["claims", "pass"],
    ["phong-dai-them-that", "skip"],
  ]);
});

test("lượt 1 lỗi hạ tầng nhưng lượt 2 bắt lỗi → fail, không bỏ sót", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Con số phát hành có lúc lên đến 180.000 bản một tập."] });
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async ({ caller }) => {
      if (caller === "content-review") throw new Error("mất mạng");
      return { ok: true, text: JSON.stringify({ issues: [{ text: "180.000 bản mỗi tập", type: "phong-dai", fact: 1, why: "bỏ có lúc" }] }) };
    },
  });
  assert.equal(out.verdict, "fail");
  assert.equal(out.blocking.length, 1);
  assert.deepEqual(out.passes.map((p) => p.verdict), ["skip", "fail"]);
});

test("cả 2 lượt lỗi hạ tầng → skip toàn bộ", async () => {
  const dir = fixture({ scenes: SCENES });
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async () => ({ ok: false, text: "", error: "HTTP 500" }),
  });
  assert.equal(out.verdict, "skip");
  assert.equal(out.passes.length, 2);
  assert.ok(out.reason.includes("lượt 1") && out.reason.includes("lượt 2"), out.reason);
});

test("issue type lạ hoặc không có issues → không chặn oan", async () => {
  const dir = fixture({ scenes: SCENES, facts: ["Bộ truyện dài 160 tập."] });
  const out = await reviewDraft({
    dir,
    prompt: "x",
    kitId: "comic",
    chat: async () => ({ ok: true, text: '{"claims":[],"blocking":[],"issues":[]}' }),
  });
  assert.equal(out.verdict, "pass");
  assert.deepEqual(out.blocking, []);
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

test("kit system-decode chèn EXPLAINER_RULE vào cả 2 lượt; kit thường thì không", async () => {
  const dir = fixture({ scenes: SCENES });
  const sysDecode = [];
  await reviewDraft({
    dir,
    prompt: "đồng hồ cơ tự động",
    kitId: "system-decode",
    chat: async ({ messages }) => {
      sysDecode.push(String(messages.find((m) => m.role === "system").content));
      return { ok: true, text: '{"claims":[],"blocking":[],"issues":[]}' };
    },
  });
  assert.equal(sysDecode.length, 2);
  assert.ok(sysDecode[0].includes("KIT GIẢI THÍCH CƠ CHẾ"), "lượt 1 thiếu EXPLAINER_RULE");
  assert.ok(sysDecode[1].includes("KIT GIẢI THÍCH CƠ CHẾ"), "lượt 2 thiếu EXPLAINER_RULE");

  const sysComic = [];
  await reviewDraft({
    dir,
    prompt: "hesman",
    kitId: "comic",
    chat: async ({ messages }) => {
      sysComic.push(String(messages.find((m) => m.role === "system").content));
      return { ok: true, text: '{"claims":[],"blocking":[],"issues":[]}' };
    },
  });
  assert.equal(sysComic.length, 2);
  assert.ok(!sysComic[0].includes("KIT GIẢI THÍCH CƠ CHẾ"), "comic không được có EXPLAINER_RULE ở lượt 1");
  assert.ok(!sysComic[1].includes("KIT GIẢI THÍCH CƠ CHẾ"), "comic không được có EXPLAINER_RULE ở lượt 2");
});

// 22/12/2026: 6 kit chỉ có data/storyboard.json (không có script.json) từng bị dừng oan «chưa có kịch bản để duyệt».
function boardFixture(storyboard) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "cr-board-"));
  mkdirSync(path.join(dir, "data"), { recursive: true });
  writeFileSync(path.join(dir, "data/storyboard.json"), JSON.stringify(storyboard));
  return dir;
}
const PASS_CHAT = (calls) => async (args) => {
  calls.push(args);
  return { ok: true, text: args.caller === "content-review-2" ? '{"issues":[]}' : '{"claims":[],"blocking":[],"minor":[]}' };
};
const readPath = (obj, keys) => keys.reduce((o, k) => (typeof k === "number" || typeof k === "string" ? o?.[k] : undefined), obj);
const BOARD_ONLY = {
  "kinetic-type": "../../../kits/kit-kinetic-type",
  "beat-motion": "../../../kits/kit-beat-motion",
  "app-teardown": "../../../kits/kit-app-teardown",
  "stickman-meme": "../../../kits/kit-stickman-meme",
};

for (const [kitId, rel] of Object.entries(BOARD_ONLY)) {
  test(`kit ${kitId} chỉ có phân cảnh: cả 2 lượt duyệt thấy MỌI chữ AI được điền`, async () => {
    const board = JSON.parse(readFileSync(new URL(`${rel}/data/storyboard.json`, import.meta.url), "utf8"));
    const calls = [];
    const out = await reviewDraft({ dir: boardFixture(board), prompt: "thử", kitId, chat: PASS_CHAT(calls) });
    assert.equal(out.verdict, "pass");
    assert.equal(calls.length, 2);
    const wanted = BOARD_SPECS[kitId].paths
      .map((p) => readPath(board, p.path))
      .filter((v) => (typeof v === "string" && v.trim()) || typeof v === "number")
      .map((v) => String(v).replace(/\s+/g, " ").trim())
      .filter((v) => !/^sokinl( ai| studio)?$/i.test(v));
    assert.ok(wanted.length > 0, "phân cảnh mẫu phải có chữ để kiểm");
    for (const call of calls) {
      const sent = call.messages[1].content;
      for (const text of wanted) assert.ok(sent.includes(text), `thiếu «${text}» trong ${call.caller}`);
    }
  });
}

test("chữ nằm ngoài scenes (hook/photos/stations/ket) cũng được gửi đi duyệt", async () => {
  const calls = [];
  const dir = boardFixture({
    meta: { note: "ghi chú nội bộ" },
    title: { line1: "CÁCH GA METRO", line2: "2 PHÚT" },
    photos: [{ cap: "Căn hộ 68m²", src: "photos/a.jpg" }],
    stations: [{ name: "Ga Văn Quán" }],
    ket: { ds: ["Tủ lạnh 4 cánh"] },
  });
  await reviewDraft({ dir, prompt: "thử", kitId: "property", chat: PASS_CHAT(calls) });
  const sent = calls[0].messages[1].content;
  for (const text of ["CÁCH GA METRO", "2 PHÚT", "Căn hộ 68m²", "Ga Văn Quán", "Tủ lạnh 4 cánh"]) assert.ok(sent.includes(text), text);
  for (const text of ["ghi chú nội bộ", "photos/a.jpg"]) assert.ok(!sent.includes(text), text);
});

test("phân cảnh: con số đi cùng nhãn và đơn vị; bỏ số trang, id, tên loại cảnh", async () => {
  const calls = [];
  const dir = boardFixture({
    scenes: [{ id: "kt-number", type: "kt-number", at: 7.5, kicker: "03 / 05", numbers: [{ value: 2, suffix: " LẦN", label: "tiền cho một món" }] }],
  });
  await reviewDraft({ dir, prompt: "thử", kitId: "kinetic-type", chat: PASS_CHAT(calls) });
  const sent = calls[0].messages[1].content;
  assert.match(sent, /- 2 LẦN · tiền cho một món/);
  for (const text of ["03 / 05", "kt-number", "7.5"]) assert.ok(!sent.includes(text), text);
});

test("chữ ký thương hiệu đứng một mình là chữ khuôn; nằm trong câu thì vẫn gửi duyệt", async () => {
  const calls = [];
  const dir = boardFixture({ scenes: [{ kicker: "SoKinL AI", tagline: "Mở từng lớp" }, { word: "SoKinL Studio" }, { word: "SoKinL AI đạt giải nhất" }] });
  await reviewDraft({ dir, prompt: "thử", kitId: "app-teardown", chat: PASS_CHAT(calls) });
  const sent = calls[0].messages[1].content;
  assert.match(sent, /- Mở từng lớp\n- SoKinL AI đạt giải nhất/);
  assert.ok(!sent.includes("SoKinL Studio"));
});

test("phân cảnh có lỗi vẫn bị chặn", async () => {
  const dir = boardFixture({ scenes: [{ word: "NASA CHỨNG NHẬN" }] });
  const out = await reviewDraft({
    dir,
    prompt: "thử",
    kitId: "kinetic-type",
    chat: async () => ({ ok: true, text: '{"claims":[{"text":"NASA CHỨNG NHẬN","fact":null,"ok":false,"why":"không có nguồn"}],"issues":[]}' }),
  });
  assert.equal(out.verdict, "fail");
});

test("phân cảnh không có chữ nào → vẫn skip, không gọi LLM", async () => {
  const calls = [];
  const out = await reviewDraft({ dir: boardFixture({ meta: { note: "x y" }, scenes: [{ id: "a1", type: "hook" }] }), prompt: "thử", kitId: "kinetic-type", chat: PASS_CHAT(calls) });
  assert.equal(out.verdict, "skip");
  assert.equal(calls.length, 0);
});

test("phân cảnh: meta trong cảnh lên hình nên được duyệt; meta gốc chỉ khi nguồn thuộc đúng thiết bị trong video", async () => {
  const send = async (name) => {
    const calls = [];
    const dir = boardFixture({
      meta: { note: "ghi chú nội bộ", source: { for: "Ổ cứng", text: "Số liệu hãng", plate: ["7.200 vòng/phút"] } },
      scenes: [{ type: "at-hero", name }, { type: "at-detail", meta: [{ label: "Đường kính", value: "95", unit: "mm" }] }],
    });
    await reviewDraft({ dir, prompt: "thử", kitId: "app-teardown", chat: PASS_CHAT(calls) });
    return calls[0].messages[1].content;
  };
  const same = await send("Ổ cứng");
  for (const text of ["Đường kính · 95 mm", "7.200 vòng/phút", "Số liệu hãng"]) assert.ok(same.includes(text), text);
  assert.ok(!same.includes("ghi chú nội bộ"));
  const other = await send("Tai nghe");
  assert.ok(other.includes("Đường kính · 95 mm"));
  assert.ok(!other.includes("7.200 vòng/phút"));
});

test("phân cảnh: ô số để trống thì cụm chữ trong suffix vẫn được duyệt", async () => {
  const calls = [];
  const dir = boardFixture({ scenes: [{ type: "kt-number", numbers: [{ suffix: " XEM KỸ", label: "trước khi trả tiền" }] }] });
  await reviewDraft({ dir, prompt: "thử", kitId: "kinetic-type", chat: PASS_CHAT(calls) });
  assert.match(calls[0].messages[1].content, /- XEM KỸ · trước khi trả tiền/);
});
