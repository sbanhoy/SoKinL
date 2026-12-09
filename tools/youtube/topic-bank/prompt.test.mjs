import test from "node:test";
import assert from "node:assert/strict";
import { chunkKits, buildBatchPrompt, parseBatchResponse } from "./prompt.mjs";

// 6 kit thật, lấy đúng trường từ KITS trong sokinl-ai/app/kits.mjs.
const BATCH = [
  {
    id: "farm",
    name: "Farm market",
    subtitle: "Video bán nông sản 25–45s từ ảnh + clip điện thoại của người bán",
    kind: "product",
    aspect: "9:16",
    inputs: ["description", "photos", "clip"],
    outputLength: "25–45 s",
    skillName: "agentvid-motion-farm-market-9x16",
  },
  {
    id: "tech",
    name: "Tech brief",
    subtitle: "Video giải thích 1 tin/chủ đề công nghệ 60–240s trên bảng vẽ dần",
    kind: "topic",
    aspect: "9:16",
    inputs: ["topic", "sources", "screenshots"],
    outputLength: "60–240 s",
    skillName: "agentvid-motion-tech-brief-9x16",
  },
  {
    id: "comic",
    name: "Comic hype",
    subtitle: "Video hype 20–60s kiểu truyện tranh halftone: ra mắt sản phẩm, tính năng, kho tài nguyên",
    kind: "launch",
    aspect: "9:16",
    inputs: ["description", "release notes / changelog", "screenshots"],
    outputLength: "20–60 s",
    skillName: "agentvid-motion-comic-hype-9x16",
  },
  {
    id: "option-compare",
    name: "Option compare",
    subtitle: "Video 40–56s so sánh 3–4 lựa chọn dễ nhầm, cuối cùng chốt nên chọn cái nào",
    kind: "compare",
    aspect: "9:16",
    inputs: ["3–4 options", "facts + nguồn từng option"],
    outputLength: "40–56 s",
    skillName: "agentvid-motion-option-compare-basic-9x16",
  },
  {
    id: "explainer",
    name: "Explainer AI",
    subtitle: "Video 60–90s giải thích một việc làm tay → AI agent làm thay (không voice, chỉ nhạc nền)",
    kind: "explainer",
    aspect: "9:16",
    inputs: ["1 quy trình thủ công", "số liệu trước/sau có nguồn"],
    outputLength: "60–90 s",
    skillName: "explainer-ai-for-business-music",
  },
  {
    id: "profile-intro",
    name: "Profile intro",
    subtitle: "Showreel giới thiệu một người 30–45s khổ ngang 16:9, dựng từ website của chính họ (không voice, chỉ nhạc)",
    kind: "profile",
    aspect: "16:9",
    inputs: ["website của chính người đó", "ảnh chân dung + ảnh sự kiện", "số liệu sự nghiệp có nguồn"],
    outputLength: "30–45 s",
    skillName: "agentvid-motion-profile-intro-16x9",
  },
];

function topic(kitId, n) {
  return {
    title: "Một buổi sáng ở chợ quê và cách người bán chốt đơn",
    demo: {
      sanPham: `Sản phẩm ${kitId} ${n}`,
      chiTiet: ["chi tiết nhìn thấy một", "chi tiết nhìn thấy hai"],
    },
    beats: ["nhịp mở giữ chân", "nhịp thân cho thông tin", "nhịp chốt mời làm"],
    keywords: ["chợ quê", "bán hàng", "buổi sáng"],
  };
}

function responseFor(kits) {
  return kits.map((kit) => ({
    kitId: kit.id,
    topics: [1, 2, 3].map((n) => topic(kit.id, n)),
  }));
}

test("chunkKits chia 13 id thành lô 6/6/1", () => {
  const ids = Array.from({ length: 13 }, (_, i) => `k${i + 1}`);
  const chunks = chunkKits(ids);
  assert.deepEqual(
    chunks.map((c) => c.length),
    [6, 6, 1],
  );
  assert.deepEqual(chunks.flat(), ids);
  // Không làm đổi mảng gốc.
  assert.equal(ids.length, 13);
});

test("chunkKits nhận size khác và trả mảng rỗng với đầu vào rỗng", () => {
  const ids = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m"];
  assert.deepEqual(
    chunkKits(ids, 5).map((c) => c.length),
    [5, 5, 3],
  );
  assert.deepEqual(chunkKits([]), []);
});

test("buildBatchPrompt gửi đủ 6 kit, đủ trường và 4 câu bắt buộc", () => {
  const p = buildBatchPrompt(BATCH);

  for (const kit of BATCH) {
    assert.ok(p.includes(kit.name), `thiếu tên ${kit.name}`);
    assert.ok(p.includes(kit.subtitle), `thiếu subtitle ${kit.id}`);
    assert.ok(p.includes(kit.kind), `thiếu kind ${kit.id}`);
    assert.ok(p.includes(kit.aspect), `thiếu aspect ${kit.id}`);
    for (const input of kit.inputs) {
      assert.ok(p.includes(input), `thiếu input "${input}" của ${kit.id}`);
    }
    assert.ok(p.includes(kit.outputLength), `thiếu outputLength ${kit.id}`);
    assert.ok(p.includes(kit.skillName), `thiếu skillName ${kit.id}`);
  }

  for (const question of [
    "Ai xem video này",
    "Sản phẩm/dịch vụ demo nào",
    "3 nhịp nội dung",
    "Vì sao chủ đề này chỉ",
  ]) {
    assert.ok(p.includes(question), `thiếu câu bắt buộc: ${question}`);
  }
});

test("buildBatchPrompt nêu luật tiếng Việt, cấm chữ kit, độ dài đề bài, 3-5 từ khoá và định dạng JSON", () => {
  const p = buildBatchPrompt(BATCH);

  assert.ok(/tiếng Việt có dấu/.test(p), p);
  assert.ok(/chữ "kit"/.test(p), p);
  assert.ok(/8-18 từ/.test(p), p);
  assert.ok(/3-5 từ khoá/.test(p), p);
  assert.ok(p.includes('"kitId"'), p);
  assert.ok(p.includes('"topics"'), p);
  assert.ok(p.includes('"sanPham"'), p);
  assert.ok(p.includes('"chiTiet"'), p);
  assert.ok(p.includes('"beats"'), p);
  assert.ok(p.includes('"keywords"'), p);
  assert.ok(!/undefined/.test(p), p);
});

test("buildBatchPrompt chặn khuôn '<sản phẩm> với <số> cách' và đòi ba vế kết khác kiểu trong một kit", () => {
  const p = buildBatchPrompt(BATCH);

  // Câu hỏng phải hiện nguyên văn để model thấy cái cần tránh.
  assert.ok(p.includes("GitHub Copilot với 3 cách viết code"), p);
  assert.ok(/CẤM khuôn '<tên sản phẩm> với <số>/.test(p), p);
  // Trong một kit, ba vế kết phải khác kiểu.
  assert.ok(/Ba chủ đề của CÙNG MỘT kit phải kết bằng ba vế khác kiểu/.test(p), p);
  assert.ok(/Không lặp cùng một vế kết trong cùng một kit/.test(p), p);
  // Ba mẫu giọng của anh Long vẫn còn nguyên.
  assert.ok(p.includes("3 điều hay từ cà chua bi Đà Lạt mà dân văn phòng không nên bỏ qua"), p);
  assert.ok(p.includes("Google passkey! Mẹo nhớ mật khẩu mà bạn nên biết"), p);
  assert.ok(p.includes("Hai điều phải thử khi dùng tai nghe chống ồn Sony"), p);
});

test("parseBatchResponse đọc được khối ```json bọc ngoài, đủ 6 kit", () => {
  const payload = responseFor(BATCH);
  const text = [
    "Đây là kết quả:",
    "```json",
    JSON.stringify(payload, null, 2),
    "```",
    "Hết.",
  ].join("\n");

  const { topicsByKit, errors } = parseBatchResponse(
    text,
    BATCH.map((k) => k.id),
  );

  assert.deepEqual(errors, []);
  assert.deepEqual(
    Object.keys(topicsByKit).sort(),
    BATCH.map((k) => k.id).sort(),
  );
  for (const kit of BATCH) {
    assert.equal(topicsByKit[kit.id].length, 3, kit.id);
    assert.deepEqual(topicsByKit[kit.id], responseFor([kit])[0].topics, kit.id);
  }
});

test("parseBatchResponse với chuỗi rác trả topicsByKit rỗng và có lỗi", () => {
  const { topicsByKit, errors } = parseBatchResponse(
    "Xin lỗi, tôi chưa viết được gì cho lô này.",
    ["farm", "tech"],
  );
  assert.deepEqual(topicsByKit, {});
  assert.ok(errors.length > 0);
  assert.ok(errors.some((e) => /JSON/.test(e)), errors.join(" | "));
});

test("parseBatchResponse báo lỗi nêu tên kit bị thiếu", () => {
  const missing = "comic";
  const payload = responseFor(BATCH.filter((k) => k.id !== missing));
  const { topicsByKit, errors } = parseBatchResponse(
    JSON.stringify(payload),
    BATCH.map((k) => k.id),
  );

  assert.ok(Object.keys(topicsByKit).length === BATCH.length - 1);
  assert.ok(
    errors.some((e) => e.includes(missing)),
    `lỗi không nêu tên kit thiếu: ${errors.join(" | ")}`,
  );
});

test("parseBatchResponse bỏ kit lạ và gắn đúng kitId dù JSON đảo thứ tự", () => {
  const payload = [
    ...responseFor([...BATCH].reverse()),
    { kitId: "kit-la-khong-co", topics: [topic("la", 1)] },
  ];
  const { topicsByKit, errors } = parseBatchResponse(
    `Kết quả:\n${JSON.stringify(payload)}`,
    BATCH.map((k) => k.id),
  );

  assert.deepEqual(errors, []);
  assert.ok(!Object.hasOwn(topicsByKit, "kit-la-khong-co"));
  assert.deepEqual(
    Object.keys(topicsByKit).sort(),
    BATCH.map((k) => k.id).sort(),
  );
  for (const kit of BATCH) {
    assert.equal(topicsByKit[kit.id][0].demo.sanPham, `Sản phẩm ${kit.id} 1`, kit.id);
  }
});

test("buildBatchPrompt: title viết như tiêu đề YouTube, 8-18 từ, tối đa 80 ký tự", () => {
  const p = buildBatchPrompt(BATCH);

  assert.ok(/8-18 từ/.test(p), p.slice(0, 900));
  assert.ok(/80 ký tự/.test(p), p.slice(0, 900));
  assert.ok(/YouTube/.test(p), p.slice(0, 900));
  assert.ok(/không hashtag/i.test(p), p.slice(0, 900));
  assert.ok(!/8-20 từ/.test(p), "luật cũ 8-20 từ phải bị thay");
});

test("buildBatchPrompt: có mẫu giọng tiêu đề của anh Long (mách nhau, không mô tả sản phẩm)", () => {
  const p = buildBatchPrompt(BATCH);

  // 3 mẫu giọng anh Long đưa, giữ nguyên nhịp câu.
  assert.ok(/3 điều hay từ cà chua bi Đà Lạt mà dân văn phòng không nên bỏ qua/.test(p), p.slice(0, 900));
  assert.ok(/Google passkey! Mẹo nhớ mật khẩu mà bạn nên biết/.test(p), p.slice(0, 900));
  assert.ok(/Hai điều phải thử khi dùng tai nghe chống ồn Sony/.test(p), p.slice(0, 900));
  assert.ok(/MẪU GIỌNG/.test(p), p.slice(0, 900));
  assert.ok(/không nên bỏ qua/.test(p), p.slice(0, 900));
  // Cấm khuôn mô tả sản phẩm kiểu cũ.
  assert.ok(/CẤM/.test(p), p.slice(0, 900));
});
