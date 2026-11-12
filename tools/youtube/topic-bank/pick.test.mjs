import test from "node:test";
import assert from "node:assert/strict";
import { pickTopic, markTopicUsed, topicPrompt } from "./pick.mjs";

const topic = (title, status, usedAt) => {
  const t = { title, status };
  if (usedAt) t.usedAt = usedAt;
  return t;
};

const bank = {
  schemaVersion: 1,
  updatedAt: "x",
  kits: {
    comic: {
      kitId: "comic",
      generation: 1,
      topics: [topic("A", "used"), topic("B", "new"), topic("C", "new")],
    },
  },
};

const entry = () => ({
  title: "Shop thời trang ra mắt bộ sưu tập thu đông cho dân văn phòng",
  demo: {
    sanPham: "Bộ sưu tập thu đông của shop Mây",
    chiTiet: ["áo khoác dạ màu be", "quần ống suông đen"],
  },
  beats: ["Mở bằng nỗi lo mặc sai tiết trời", "Chốt 3 món dễ phối", "Mời ghé thử trong tuần này"],
  keywords: ["thời trang thu đông", "áo khoác dạ", "shop Mây"],
  status: "new",
});

test("pick lấy chủ đề chưa dùng đầu tiên, tất định", () => {
  const first = pickTopic(bank, "comic");
  assert.equal(first.entry.title, "B");
  assert.equal(first.index, 1);
  assert.equal(first.exhausted, false);
  assert.equal(pickTopic(bank, "comic").index, first.index);
});

test("dùng hết cả 3 thì exhausted = true và trả chủ đề dùng lâu nhất", () => {
  const full = {
    schemaVersion: 1,
    updatedAt: "x",
    kits: {
      comic: {
        kitId: "comic",
        generation: 1,
        topics: [
          topic("A", "used", "2026-11-03T00:00:00.000Z"),
          topic("B", "used", "2026-11-01T00:00:00.000Z"),
          topic("C", "used", "2026-11-02T00:00:00.000Z"),
        ],
      },
    },
  };
  const r = pickTopic(full, "comic");
  assert.equal(r.exhausted, true);
  assert.equal(r.entry.title, "B");
  assert.equal(r.index, 1);
});

test("markTopicUsed ghi usedAt/shift/videoPath và không sửa bank gốc", () => {
  const before = structuredClone(bank);
  const next = markTopicUsed(bank, "comic", 1, {
    at: "2026-11-12T06:00:00.000Z",
    shift: "06h",
    videoPath: "out/comic-0612.mp4",
  });
  assert.deepEqual(bank, before, "bank gốc bị sửa");
  assert.notEqual(next, bank);
  assert.notEqual(next.kits.comic, bank.kits.comic);

  const used = next.kits.comic.topics[1];
  assert.equal(used.status, "used");
  assert.equal(used.usedAt, "2026-11-12T06:00:00.000Z");
  assert.deepEqual(used.usedShifts, ["06h"]);
  assert.deepEqual(used.videoPaths, ["out/comic-0612.mp4"]);
  assert.equal(next.kits.comic.topics[0].usedAt, undefined);

  const again = markTopicUsed(next, "comic", 1, {
    at: "2026-11-12T17:00:00.000Z",
    shift: "17h",
    videoPath: "out/comic-1712.mp4",
  });
  assert.deepEqual(again.kits.comic.topics[1].usedShifts, ["06h", "17h"]);
  assert.deepEqual(again.kits.comic.topics[1].videoPaths, [
    "out/comic-0612.mp4",
    "out/comic-1712.mp4",
  ]);
  assert.equal(pickTopic(again, "comic").entry.title, "C");
});

test("kit không có trong kho trả null", () => {
  assert.equal(pickTopic(bank, "farm"), null);
});

test("topicPrompt ghép đề bài, đối tượng demo, 3 nhịp, từ khoá và không chứa key", () => {
  const e = entry();
  const prompt06 = topicPrompt(e, { shift: "06h", dayIndex: 1 });
  const prompt17 = topicPrompt(e, { shift: "17h", dayIndex: 1 });

  for (const p of [prompt06, prompt17]) {
    assert.ok(p.includes(e.title), p);
    assert.ok(p.includes(e.demo.sanPham), p);
    for (const detail of e.demo.chiTiet) assert.ok(p.includes(detail), p);
    for (const beat of e.beats) assert.ok(p.includes(beat), p);
    for (const keyword of e.keywords) assert.ok(p.includes(keyword), p);
    assert.ok(!/\b(sanPham|chiTiet|usedAt|videoPaths|usedShifts)\b/.test(p), p);
    assert.ok(!/status/.test(p), p);
  }

  assert.notEqual(prompt06, prompt17);
  assert.ok(/kể chuyện/.test(prompt06), prompt06);
  assert.ok(/lợi ích/.test(prompt17), prompt17);
  assert.ok(/(hành động|CTA)/.test(prompt17), prompt17);
});
