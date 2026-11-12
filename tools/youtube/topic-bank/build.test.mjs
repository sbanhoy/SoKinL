// Test offline cho CLI build kho chủ đề: tiêm deps giả, không gọi mạng, không ghi đĩa thật.
import test from "node:test";
import assert from "node:assert/strict";
import { runBuild } from "./build.mjs";

const NOW = "2026-11-12T09:00:00.000Z";
const now = () => new Date(NOW);
const OLD_BANK_TIME = "2026-11-01T00:00:00.000Z";

function makeKits(ids) {
  return ids.map((id) => ({
    id,
    name: `Video ${id}`,
    subtitle: `Video dọc bán hàng cho ${id}`,
    kind: "product",
    aspect: "9:16",
    outputLength: "30 s",
    inputs: ["photos"],
    skillName: `skill-${id}`,
  }));
}

const KITS3 = makeKits(["farm", "tech", "comic"]);

// Chủ đề hợp lệ theo schema.mjs: 8-20 từ, tiếng Việt có dấu, không chứa "kit".
function topicFor(tag, n) {
  return {
    title: `Shop hoa ${tag} bán bó cúc mùa cưới cho dân văn phòng ở quận ba sáng thứ ${n}`,
    demo: {
      sanPham: `Bó cúc mùa cưới của shop ${tag}`,
      chiTiet: ["bó hai mươi cành cúc vàng", "giá một trăm tám mươi nghìn đồng"],
    },
    beats: [
      `Mở bằng cảnh shop ${tag} gói hoa lúc sáng sớm`,
      "Thân là ba kiểu bó cho tiệc cưới nhỏ",
      "Chốt mời đặt trước trong tuần này",
    ],
    keywords: [`hoa cúc ${tag}`, "bó hoa cưới", "đặt hoa sớm"],
  };
}

// callCodex giả: trả đúng các kit xuất hiện trong prompt, mỗi kit 3 chủ đề.
function responder(ids, { makeTopics = topicFor, skip = [] } = {}) {
  const calls = [];
  const fn = async (prompt) => {
    calls.push(prompt);
    const present = ids.filter((id) => prompt.includes(`kitId: ${id}`) && !skip.includes(id));
    const payload = present.map((id) => ({
      kitId: id,
      topics: [1, 2, 3].map((n) => makeTopics(id, n)),
    }));
    return JSON.stringify(payload);
  };
  fn.calls = calls;
  return fn;
}

function baseBank(kits = {}) {
  return { schemaVersion: 1, updatedAt: OLD_BANK_TIME, kits };
}

function bankEntry(kitId, generation, titles, extra = {}) {
  return {
    kitId,
    generation,
    topics: titles.map((title, i) => ({ title, status: "new", usedShifts: [] , n: i })),
    ...extra,
  };
}

function oldTopic(tag, n) {
  return `Chủ đề cũ của ${tag} số ${n} về việc mở tiệm hoa ở quận ba buổi sáng`;
}

function makeDeps(overrides = {}) {
  const writes = [];
  const logs = [];
  const errs = [];
  return {
    deps: {
      kits: KITS3,
      callCodex: responder(["farm", "tech", "comic"]),
      readBank: () => baseBank({}),
      writeBank: (file, bank) => writes.push({ file, bank }),
      now,
      log: (line) => logs.push(line),
      err: (line) => errs.push(line),
      ...overrides,
    },
    writes,
    logs,
    errs,
  };
}

test("1. --all: đủ 3 chủ đề mỗi kit, ghi kho đúng một lần", async () => {
  const { deps, writes, logs } = makeDeps();

  const result = await runBuild({ argv: ["--all"], deps });

  assert.equal(result.ok, true);
  assert.equal(result.written, 9);
  assert.deepEqual(result.errors, []);
  assert.equal(writes.length, 1);

  const bank = writes[0].bank;
  assert.equal(bank.updatedAt, NOW);
  for (const id of ["farm", "tech", "comic"]) {
    assert.equal(bank.kits[id].generation, 1);
    assert.equal(bank.kits[id].topics.length, 3);
    assert.equal(bank.kits[id].topics[0].title, topicFor(id, 1).title);
  }
  assert.deepEqual(logs, ["TOPIC-BANK ok=true kits=3 topics=9 errors=0"]);
});

test("2. lô thiếu kit: không ghi gì, ok=false, lỗi nêu tên kit, gọi lại kèm lỗi", async () => {
  const calls = [];
  const callCodex = async (prompt) => {
    calls.push(prompt);
    const present = ["farm", "tech"].filter((id) => prompt.includes(`kitId: ${id}`));
    return JSON.stringify(present.map((id) => ({ kitId: id, topics: [1, 2, 3].map((n) => topicFor(id, n)) })));
  };
  const { deps, writes } = makeDeps({ callCodex });

  const result = await runBuild({ argv: ["--all"], deps });

  assert.equal(result.ok, false);
  assert.equal(result.written, 0);
  assert.equal(writes.length, 0, "lô hỏng thì không ghi gì");
  assert.equal(calls.length, 3, "1 lần đầu + tối đa 2 lần gửi lại");
  assert.ok(
    result.errors.some((line) => line.includes("comic")),
    "lỗi phải nêu tên kit thiếu",
  );
  assert.match(calls[1], /thiếu kit "comic"/, "lần gửi lại phải kèm danh sách lỗi");
});

test("3. --missing: chỉ gọi kit chưa đủ 3 chủ đề", async () => {
  const callCodex = responder(["farm", "tech", "comic"]);
  const { deps, logs } = makeDeps({
    callCodex,
    readBank: () =>
      baseBank({
        farm: bankEntry("farm", 1, [oldTopic("farm", 1), oldTopic("farm", 2), oldTopic("farm", 3)]),
        tech: bankEntry("tech", 1, [oldTopic("tech", 1)]),
      }),
  });

  const result = await runBuild({ argv: ["--missing"], deps });

  assert.equal(result.ok, true);
  assert.equal(result.written, 6);
  assert.equal(callCodex.calls.length, 1);
  assert.ok(!callCodex.calls[0].includes("kitId: farm"), "kit đã đủ thì không gọi lại");
  assert.ok(callCodex.calls[0].includes("kitId: tech"));
  assert.deepEqual(logs, ["TOPIC-BANK ok=true kits=2 topics=6 errors=0"]);
});

test("4. --dry-run: kiểm đủ nhưng không ghi kho", async () => {
  const { deps, writes } = makeDeps();

  const result = await runBuild({ argv: ["--all", "--dry-run"], deps });

  assert.equal(result.ok, true);
  assert.equal(result.written, 9);
  assert.equal(writes.length, 0);
});

test("5. --kit <id> --next: generation + 1, nạp title cũ để không lặp, xoá cờ", async () => {
  const oldTitles = [oldTopic("farm", 1), oldTopic("farm", 2), oldTopic("farm", 3)];
  const callCodex = responder(["farm"], { makeTopics: (id, n) => topicFor(id, n + 3) });
  const { deps, writes } = makeDeps({
    callCodex,
    readBank: () =>
      baseBank({
        farm: bankEntry("farm", 2, oldTitles, { needsNextGeneration: true }),
      }),
  });

  const result = await runBuild({ argv: ["--kit", "farm", "--next"], deps });

  assert.equal(result.ok, true);
  assert.equal(result.written, 3);
  assert.equal(writes.length, 1);

  const entry = writes[0].bank.kits.farm;
  assert.equal(entry.generation, 3);
  assert.equal("needsNextGeneration" in entry, false);
  assert.deepEqual(
    entry.topics.map((t) => t.title),
    [4, 5, 6].map((n) => topicFor("farm", n).title),
  );
  assert.ok(callCodex.calls[0].includes(oldTitles[0]), "title cũ phải nằm trong prompt để khỏi lặp");
});

test("6. --next mà codex lặp lại title cũ thì bỏ, không ghi", async () => {
  const oldTitles = [oldTopic("farm", 1), oldTopic("farm", 2), oldTopic("farm", 3)];
  const reused = [
    { title: oldTitles[0], demo: topicFor("farm", 4).demo, beats: topicFor("farm", 4).beats, keywords: topicFor("farm", 4).keywords },
    topicFor("farm", 5),
    topicFor("farm", 6),
  ];
  const calls = [];
  const callCodex = async (prompt) => {
    calls.push(prompt);
    return JSON.stringify([{ kitId: "farm", topics: reused }]);
  };
  const { deps, writes } = makeDeps({
    callCodex,
    readBank: () => baseBank({ farm: bankEntry("farm", 2, oldTitles, { needsNextGeneration: true }) }),
  });

  const result = await runBuild({ argv: ["--kit", "farm", "--next"], deps });

  assert.equal(result.ok, false);
  assert.equal(result.written, 0);
  assert.equal(writes.length, 0);
  assert.equal(calls.length, 3);
  assert.ok(result.errors.some((line) => line.includes("trùng")));
});

test("7. lô đầu hỏng, lô sau tốt: chỉ ghi lô tốt, ghi một lần, ok=false", async () => {
  const kits7 = makeKits(["k1", "k2", "k3", "k4", "k5", "k6", "k7"]);
  const callCodex = responder(["k1", "k2", "k3", "k4", "k5", "k6", "k7"], { skip: ["k7"] });
  const { deps, writes } = makeDeps({ kits: kits7, callCodex });

  const result = await runBuild({ argv: ["--all"], deps });

  assert.equal(result.ok, false);
  assert.equal(result.written, 18);
  assert.equal(writes.length, 1);
  assert.equal(Object.keys(writes[0].bank.kits).length, 6);
  assert.ok(result.errors.some((line) => line.includes("k7")));
});

test("8. --kit lạ thì báo lỗi, không gọi codex, không ghi", async () => {
  const callCodex = responder(["farm", "tech", "comic"]);
  const { deps, writes } = makeDeps({ callCodex });

  const result = await runBuild({ argv: ["--kit", "nope"], deps });

  assert.equal(result.ok, false);
  assert.equal(result.written, 0);
  assert.equal(callCodex.calls.length, 0);
  assert.equal(writes.length, 0);
  assert.ok(result.errors.some((line) => line.includes("nope")));
});

test("9. --next thiếu --kit là lỗi dùng, không ghi", async () => {
  const { deps, writes } = makeDeps();

  const result = await runBuild({ argv: ["--all", "--next"], deps });

  assert.equal(result.ok, false);
  assert.equal(writes.length, 0);
  assert.ok(result.errors.some((line) => line.includes("--next")));
});

test("10. không có selector: lỗi cú pháp exit 2, không đọc kho, không gọi codex, không ghi", async () => {
  let readCalls = 0;
  const callCodex = responder(["farm", "tech", "comic"]);
  const { deps, writes, logs, errs } = makeDeps({
    callCodex,
    readBank: () => {
      readCalls += 1;
      return baseBank({});
    },
  });

  const result = await runBuild({ argv: [], deps });

  assert.equal(result.exitCode, 2);
  assert.equal(result.ok, false);
  assert.equal(result.written, 0);
  assert.equal(readCalls, 0, "lỗi cú pháp thì không đọc kho");
  assert.equal(callCodex.calls.length, 0, "lỗi cú pháp thì không gọi gateway");
  assert.equal(writes.length, 0, "lỗi cú pháp thì không ghi kho");
  assert.deepEqual(logs, [], "không in dòng tổng kết khi lỗi cú pháp");
  assert.ok(
    errs.some((line) => line.includes("selector")),
    "phải in lỗi cú pháp ra stderr",
  );
});

test("11. selector xung đột (--all + --kit, --all + --missing, --missing + --kit): lỗi cú pháp exit 2", async () => {
  for (const argv of [
    ["--all", "--kit", "comic"],
    ["--all", "--missing"],
    ["--missing", "--kit", "farm"],
  ]) {
    const callCodex = responder(["farm", "tech", "comic"]);
    const { deps, writes, logs } = makeDeps({ callCodex });

    const result = await runBuild({ argv, deps });

    assert.equal(result.exitCode, 2, `${argv.join(" ")} phải exit 2`);
    assert.equal(result.ok, false, `${argv.join(" ")} phải fail`);
    assert.equal(callCodex.calls.length, 0, `${argv.join(" ")} không được gọi gateway`);
    assert.equal(writes.length, 0, `${argv.join(" ")} không được ghi kho`);
    assert.deepEqual(logs, [], `${argv.join(" ")} không in dòng tổng kết`);
    assert.ok(result.errors.some((line) => line.includes("selector")), `${argv.join(" ")} phải báo xung đột selector`);
  }
});

test("12. --missing và --all riêng lẻ vẫn chạy như cũ (exit 0)", async () => {
  for (const argv of [["--missing"], ["--all"]]) {
    const callCodex = responder(["farm", "tech", "comic"]);
    const { deps, writes } = makeDeps({ callCodex });

    const result = await runBuild({ argv, deps });

    assert.equal(result.exitCode, 0, `${argv.join(" ")} vẫn phải chạy được`);
    assert.equal(result.ok, true);
    assert.equal(result.written, 9);
    assert.equal(writes.length, 1);
  }
});
