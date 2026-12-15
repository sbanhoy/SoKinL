// tools/brain/now.test.mjs — test cho now.mjs và card-size.mjs.
// Dữ liệu giả trong os.tmpdir(); không gọi mạng, không đụng workspace thật.
// Chạy: node --test tools/brain/now.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BRAIN = __dirname;
const NOW = path.join(BRAIN, "now.mjs");
const CARD_SIZE = path.join(BRAIN, "card-size.mjs");

function mkTmp(prefix = "now-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function tsAgo(ms) {
  const d = new Date(Date.now() - ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
}

// Dựng workspace giả: ledger, runs, queue, proposals, map mốc.
function makeWorkspace(root, { bulk = 0 } = {}) {
  for (const d of [".agents/state", ".agents/runs", ".agents/night-queue", ".agents/proposals", "map/kenh"]) {
    fs.mkdirSync(path.join(root, d), { recursive: true });
  }
  const H = 3600 * 1000;
  const rows = [
    "id,started,finished,sec,exit,result,qcPass,qcTotal,note",
    `fx-done-1,${tsAgo(2 * H)},${tsAgo(1 * H)},300,0,done,3,3,ok`,
    `fx-fail-2,${tsAgo(3 * H)},${tsAgo(2 * H)},100,1,failed,1,3,x`,
    `fx-run-3,${tsAgo(0.5 * H)},,,,,,,`,
    `fx-old-9,${tsAgo(72 * H)},${tsAgo(71 * H)},10,0,done,1,1,old`,
  ];
  for (let i = 0; i < bulk; i++) rows.push(`fx-bulk-${i},${tsAgo(H + i * 1000)},${tsAgo(H)},5,0,done,1,1,bulk`);
  write(path.join(root, ".agents/state/run-ledger.csv"), rows.join("\n") + "\n");

  write(path.join(root, ".agents/runs/fx-fail-2/QC.json"), JSON.stringify({ failed: 2, total: 3 }));
  write(path.join(root, ".agents/night-queue/q1.md"), "# q1\n");
  write(path.join(root, ".agents/night-queue/q2.md"), "# q2\n");
  write(path.join(root, ".agents/night-queue/.blocked/blk.md"), "# blk\n");
  write(path.join(root, ".agents/proposals/prop.md"), "# prop\n");

  write(
    path.join(root, "map/kenh/lo-trinh.md"),
    [
      "# Lộ trình",
      "",
      "## Mốc",
      "| ID | Mốc | Bộ máy | Kênh |",
      "|---|---|---|---|",
      "| `M1208-TAP1` | 08/12 | — | tập 1 |",
      "| `M2412-NIGHT10` | 24/12 | — | night |",
      "| `M-NEN` | liên tục | — | nền |",
      "| — | 22/02/2027 | — | xét ngách |",
      "",
      "## Ghi chú",
      "| `KHONG-PHAI-MOC` | x | — | — |",
    ].join("\n") + "\n",
  );
}

function runNow(root, { out, extra = [] } = {}) {
  const outFile = out || path.join(root, "NOW.md");
  const args = [NOW, "--root", root, "--out", outFile, "--no-net", ...extra];
  const stdout = execFileSync(process.execPath, args, { encoding: "utf8", timeout: 60_000 });
  const text = fs.readFileSync(outFile, "utf8");
  return { stdout, text, lines: text.replace(/\n$/, "").split("\n") };
}

function readOut(root) {
  return fs.readFileSync(path.join(root, "NOW.md"), "utf8");
}

test("NOW.md ≤ 40 dòng khi dữ liệu lớn", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root, { bulk: 200 });
    for (let i = 0; i < 50; i++) {
      write(path.join(root, `.agents/night-queue/t${i}.md`), "# t\n");
      write(path.join(root, `.agents/night-queue/.blocked/b${i}.md`), "# b\n");
      write(path.join(root, `.agents/proposals/p${i}.md`), "# p\n");
      write(path.join(root, `.agents/runs/r${i}/QC.json`), JSON.stringify({ failed: 1, total: 2 }));
    }
    const { lines } = runNow(root);
    assert.ok(lines.length <= 40, `phải ≤ 40 dòng, đang ${lines.length}`);
    // Nếu có cắt thì dòng cuối đúng chữ; nếu không cần cắt thì không được có dòng cắt.
    if (lines.length === 40) assert.equal(lines.at(-1), "… (cắt bớt, xem brief)");
    else assert.ok(!lines.includes("… (cắt bớt, xem brief)"));
    for (const l of lines) assert.ok(!l.includes("\n"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("5 dòng đầu đúng thứ tự và đúng chữ", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root);
    const { lines } = runNow(root);
    assert.match(lines[0], /^# NOW \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    assert.equal(lines[1], "STOP: không");
    assert.equal(lines[2], "Gậy: trống");
    assert.equal(lines[3], "Mốc: M1208-TAP1 M2412-NIGHT10 M-NEN");
    assert.equal(lines[4], "Hàng đợi: 2 task chờ");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("STOP bật → STOP: có", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root);
    write(path.join(root, ".agents/STOP"), "");
    const { lines } = runNow(root);
    assert.equal(lines[1], "STOP: có");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("gậy còn hạn → in holder và giờ HH:MM", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root);
    const until = new Date(Date.now() + 20 * 60 * 1000);
    write(path.join(root, ".agents/state/baton.json"), JSON.stringify({ holder: "chi-huy", until: until.toISOString() }));
    const { lines } = runNow(root);
    assert.match(lines[2], /^Gậy: chi-huy tới \d{2}:\d{2}$/);
    const expect = `${pad(until.getHours())}:${pad(until.getMinutes())}`;
    assert.equal(lines[2], `Gậy: chi-huy tới ${expect}`);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("gậy hết hạn → Gậy: trống", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root);
    write(
      path.join(root, ".agents/state/baton.json"),
      JSON.stringify({ holder: "chi-huy", until: new Date(Date.now() - 60_000).toISOString() }),
    );
    const { lines } = runNow(root);
    assert.equal(lines[2], "Gậy: trống");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("baton.json hỏng → báo lỗi, vẫn exit 0", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root);
    write(path.join(root, ".agents/state/baton.json"), "{hong");
    const { lines } = runNow(root);
    assert.equal(lines[2], "Gậy: lỗi đọc baton.json");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("workspace rỗng không chết", () => {
  const root = mkTmp();
  try {
    const { lines } = runNow(root);
    assert.equal(lines[1], "STOP: không");
    assert.equal(lines[2], "Gậy: trống");
    assert.equal(lines[3], "Mốc: (không đọc được map/kenh/lo-trinh.md)");
    assert.equal(lines[4], "Hàng đợi: 0 task chờ");
    assert.ok(lines.length <= 40);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("ledger cũ hơn 24h không hiện", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root);
    const { text } = runNow(root);
    assert.ok(text.includes("fx-done-1"), "run trong 24h phải hiện");
    assert.ok(!text.includes("fx-old-9"), "run 72h không được hiện");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("mặc định ghi <root>/NOW.md; tham số lạ exit 2", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root);
    execFileSync(process.execPath, [NOW, "--root", root, "--no-net"], { encoding: "utf8", timeout: 60_000 });
    const lines = readOut(root).replace(/\n$/, "").split("\n");
    assert.equal(lines[3], "Mốc: M1208-TAP1 M2412-NIGHT10 M-NEN");
    assert.throws(
      () => execFileSync(process.execPath, [NOW, "--root", root, "--la-co"], { stdio: "pipe" }),
      (err) => err.status === 2,
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("card-size đếm BYTE với tiếng Việt có dấu", () => {
  const root = mkTmp("card-size-");
  try {
    const dir = path.join(root, "roles");
    // 3000 ký tự "ệ" = 9000 byte UTF-8: quá trần 8000 dù số ký tự < 8000.
    write(path.join(dir, "c/CARD.md"), "ệ".repeat(3000));
    write(path.join(dir, "a/CARD.md"), "x".repeat(100));
    let out = "";
    try {
      out = execFileSync(process.execPath, [CARD_SIZE, "--dir", dir, "--max-bytes", "8000", "--require", "a,c"], {
        encoding: "utf8",
      });
    } catch (err) {
      assert.equal(err.status, 1);
      out = String(err.stdout || "");
    }
    assert.match(out, /^PASS a 100$/m);
    assert.match(out, /^FAIL c 9000 > 8000$/m);
    assert.match(out, /KẾT LUẬN: FAIL/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("card-size: bằng trần là qua; quá 1 byte là FAIL", () => {
  const root = mkTmp("card-size-");
  try {
    const dir = path.join(root, "roles");
    write(path.join(dir, "a/CARD.md"), "y".repeat(8000));
    const out = execFileSync(process.execPath, [CARD_SIZE, "--dir", dir, "--max-bytes", "8000", "--require", "a"], {
      encoding: "utf8",
    });
    assert.match(out, /^PASS a 8000$/m);
    assert.match(out, /KẾT LUẬN: PASS/);

    write(path.join(dir, "b/CARD.md"), "y".repeat(8001));
    assert.throws(
      () =>
        execFileSync(process.execPath, [CARD_SIZE, "--dir", dir, "--max-bytes", "8000", "--require", "b"], {
          stdio: "pipe",
        }),
      (err) => err.status === 1,
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("card-size: thiếu CARD.md trong --require là FAIL, tham số sai exit 2", () => {
  const root = mkTmp("card-size-");
  try {
    const dir = path.join(root, "roles");
    write(path.join(dir, "a/CARD.md"), "ok");
    fs.mkdirSync(path.join(dir, "it-ops"), { recursive: true });
    let out = "";
    try {
      out = execFileSync(process.execPath, [CARD_SIZE, "--dir", dir, "--max-bytes", "8000", "--require", "a,khong-co"], {
        encoding: "utf8",
      });
    } catch (err) {
      assert.equal(err.status, 1);
      out = String(err.stdout || "");
    }
    assert.match(out, /^FAIL khong-co thiếu CARD\.md$/m);
    assert.ok(!out.includes("it-ops"), "thư mục con không có CARD.md và không trong --require thì bỏ qua");
    assert.throws(
      () => execFileSync(process.execPath, [CARD_SIZE, "--max-bytes", "abc"], { stdio: "pipe" }),
      (err) => err.status === 2,
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("hàng đợi chỉ có README.md → 0 task chờ (p42)", () => {
  const root = mkTmp();
  try {
    for (const d of [".agents/state", ".agents/night-queue", "map/kenh"]) fs.mkdirSync(path.join(root, d), { recursive: true });
    write(path.join(root, ".agents/night-queue/README.md"), "# README\n");
    const { lines } = runNow(root);
    assert.equal(lines[4], "Hàng đợi: 0 task chờ");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("hàng đợi bỏ file ẩn và nháp, chỉ đếm *.md thật (p42)", () => {
  const root = mkTmp();
  try {
    for (const d of [".agents/state", ".agents/night-queue", "map/kenh"]) fs.mkdirSync(path.join(root, d), { recursive: true });
    const Q = path.join(root, ".agents/night-queue");
    for (const f of ["README.md", "a-that.md", "b-that.md", "_nhap.md", ".an.md", "ghi-chu.txt"]) {
      write(path.join(Q, f), "x\n");
    }
    // .blocked là thư mục, không phải file → không đếm.
    fs.mkdirSync(path.join(Q, ".blocked"), { recursive: true });
    write(path.join(Q, ".blocked/trong.md"), "x\n");
    const { lines } = runNow(root);
    assert.equal(lines[4], "Hàng đợi: 2 task chờ");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("có .agents/state/tai-nguyen-mo.md thì NOW.md in mục 8, tối đa 5 dòng", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root, {});
    const items = Array.from({ length: 8 }, (_, i) => `- tài nguyên ${i} → nhận: Pro`).join("\n");
    write(path.join(root, ".agents/state/tai-nguyen-mo.md"), `# ghi chú\n${items}\n`);
    const { lines } = runNow(root);
    const i = lines.indexOf("## 8. Tài nguyên mở (đã xong, chưa dùng hết)");
    assert.ok(i >= 0, "thiếu mục 8");
    assert.equal(lines.filter((l) => l.startsWith("- tài nguyên")).length, 5);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("không có tai-nguyen-mo.md thì không in mục 8", () => {
  const root = mkTmp();
  try {
    makeWorkspace(root, {});
    const { lines } = runNow(root);
    assert.ok(!lines.some((l) => l.startsWith("## 8.")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
