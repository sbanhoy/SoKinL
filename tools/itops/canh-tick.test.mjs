// Test cho tools/itops/canh-tick.mjs (node:test). Không gọi tools/tg.sh thật, không gọi mạng ngoài:
// mọi lần chạy đều bơm `notify` giả; House là node:http trên 127.0.0.1 cổng ngẫu nhiên.
// Dùng: node --test tools/itops/canh-tick.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { canhTick, docTick, kiemHouse } from "./canh-tick.mjs";

const PHUT = 60_000;
const T0 = Date.parse("2026-12-01T10:00:00Z");
const iso = (ms) => new Date(ms).toISOString();
const dong = (ms) => `${JSON.stringify({ at: iso(ms), mode: "shadow", stop: false })}\n`;

const TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "canh-tick-test-")));
process.on("exit", () => {
  try {
    fs.rmSync(TMP, { recursive: true, force: true });
  } catch {}
});

let dem = 0;
function boCanh(tickNoiDung) {
  dem++;
  const tickFile = path.join(TMP, `tick-${dem}.jsonl`);
  if (tickNoiDung !== null) fs.writeFileSync(tickFile, tickNoiDung);
  return { tickFile, stateFile: path.join(TMP, `state-${dem}`, "canh.json") };
}

let daGui = [];
let cheDo = "ok";
const notify = async (text) => {
  daGui.push(String(text));
  if (cheDo === "throw") throw new Error("gui loi gia");
  return cheDo === "ok";
};

function reset() {
  daGui = [];
  cheDo = "ok";
}

// House giả
const house = { status: 200, body: { polling: true, connected: true }, raw: null, delayMs: 0 };
const srv = http.createServer((req, res) => {
  setTimeout(() => {
    res.writeHead(house.status, { "content-type": "application/json" });
    res.end(house.raw ?? JSON.stringify(house.body));
  }, house.delayMs);
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const URL_OK = `http://127.0.0.1:${srv.address().port}/api/telegram/status`;
const URL_DEAD = "http://127.0.0.1:9/api/telegram/status";
test.after(() => srv.close());

const datHouse = (polling, connected) => {
  house.status = 200;
  house.raw = null;
  house.delayMs = 0;
  house.body = { polling, connected };
};

async function chay(f, nowMs, over = {}) {
  return canhTick({ tickFile: f.tickFile, stateFile: f.stateFile, houseUrl: URL_OK, now: iso(nowMs), notify, timeoutMs: 800, ...over });
}

test("mọi thứ ổn thì im lặng và ghi state", async () => {
  reset();
  datHouse(true, true);
  const f = boCanh(dong(T0 - 5 * PHUT));
  const r = await chay(f, T0);
  assert.equal(r.tick.ok, true);
  assert.equal(r.house.ok, true);
  assert.equal(r.gui.length, 0);
  assert.equal(daGui.length, 0);
  assert.ok(JSON.parse(fs.readFileSync(f.stateFile, "utf8")));
});

test("tick cũ 31 phút: báo 1 lần, không lặp, có lại thì báo hồi phục 1 lần", async () => {
  reset();
  datHouse(true, true);
  const f = boCanh(dong(T0 - 31 * PHUT));
  const r = await chay(f, T0);
  assert.equal(r.tick.ok, false);
  assert.equal(r.tick.tuoi_phut, 31);
  assert.equal(daGui.length, 1);
  assert.match(daGui[0], /\[Canh gác\]/);
  assert.match(daGui[0], /tick/i);
  assert.match(daGui[0], /31\s*phút/);
  assert.equal(r.gui[0].nguon, "tick");
  assert.equal(r.gui[0].loai, "su-co");
  assert.equal(r.gui[0].ok, true);

  await chay(f, T0 + 5 * PHUT);
  await chay(f, T0 + 20 * PHUT);
  assert.equal(daGui.length, 1, "không được báo lặp");

  fs.appendFileSync(f.tickFile, dong(T0 + 21 * PHUT));
  const r2 = await chay(f, T0 + 22 * PHUT);
  assert.equal(daGui.length, 2);
  assert.match(daGui[1], /hồi phục/i);
  assert.equal(r2.gui[0].loai, "hoi-phuc");

  await chay(f, T0 + 23 * PHUT);
  assert.equal(daGui.length, 2, "hồi phục chỉ 1 lần");
});

test("tick 29 phút chưa báo", async () => {
  reset();
  datHouse(true, true);
  const f = boCanh(dong(T0 - 29 * PHUT));
  const r = await chay(f, T0);
  assert.equal(r.tick.ok, true);
  assert.equal(daGui.length, 0);
});

test("thiếu file tick: chỉ báo khi hỏng liên tục > 30 phút, có lại thì hồi phục", async () => {
  reset();
  datHouse(true, true);
  const f = boCanh(null);
  const r = await chay(f, T0);
  assert.equal(r.tick.ok, false);
  await chay(f, T0 + 29 * PHUT);
  assert.equal(daGui.length, 0, "chưa đủ 30 phút liên tục");
  await chay(f, T0 + 31 * PHUT);
  assert.equal(daGui.length, 1);
  assert.match(daGui[0], /tick/i);

  fs.writeFileSync(f.tickFile, dong(T0 + 32 * PHUT));
  await chay(f, T0 + 33 * PHUT);
  assert.equal(daGui.length, 2);
  assert.match(daGui[1], /hồi phục/i);
});

test("dòng cuối dở dang thì lấy dòng hợp lệ trước đó", async () => {
  reset();
  datHouse(true, true);
  const f = boCanh(dong(T0 - 40 * PHUT) + dong(T0 - 5 * PHUT) + '{"at":"2026-12-01T1');
  const r = await chay(f, T0);
  assert.equal(r.tick.ok, true);
  assert.equal(daGui.length, 0);
});

test("House polling=false: chỉ báo khi hỏng liên tục > 30 phút, 1 lần, rồi hồi phục", async () => {
  reset();
  datHouse(false, true);
  const f = boCanh(dong(T0));
  const r = await chay(f, T0);
  assert.equal(r.house.ok, false);
  fs.writeFileSync(f.tickFile, dong(T0 + 29 * PHUT));
  await chay(f, T0 + 29 * PHUT);
  assert.equal(daGui.length, 0, "chưa quá 30 phút");

  fs.writeFileSync(f.tickFile, dong(T0 + 31 * PHUT));
  const r2 = await chay(f, T0 + 31 * PHUT);
  assert.equal(daGui.length, 1);
  assert.match(daGui[0], /\[Canh gác\]/);
  assert.match(daGui[0], /house/i);
  assert.equal(r2.gui[0].nguon, "house");

  fs.writeFileSync(f.tickFile, dong(T0 + 40 * PHUT));
  await chay(f, T0 + 40 * PHUT);
  assert.equal(daGui.length, 1, "không báo lặp");

  datHouse(true, true);
  fs.writeFileSync(f.tickFile, dong(T0 + 41 * PHUT));
  await chay(f, T0 + 41 * PHUT);
  assert.equal(daGui.length, 2);
  assert.match(daGui[1], /hồi phục/i);
  assert.match(daGui[1], /house/i);
});

test("House chập chờn: đếm lại từ lần hỏng mới nhất", async () => {
  reset();
  const f = boCanh("");
  const dat = (ms) => fs.writeFileSync(f.tickFile, dong(ms));
  datHouse(true, false);
  dat(T0);
  await chay(f, T0);
  datHouse(true, true);
  dat(T0 + 10 * PHUT);
  await chay(f, T0 + 10 * PHUT);
  datHouse(true, false);
  dat(T0 + 15 * PHUT);
  await chay(f, T0 + 15 * PHUT);
  dat(T0 + 44 * PHUT);
  await chay(f, T0 + 44 * PHUT);
  assert.equal(daGui.length, 0, "chưa đủ 30 phút liên tục");
  dat(T0 + 46 * PHUT);
  await chay(f, T0 + 46 * PHUT);
  assert.equal(daGui.length, 1);
  assert.match(daGui[0], /house/i);
});

test("House hỏng kiểu gì cũng tính là hỏng: từ chối kết nối, 500, JSON hỏng, thiếu trường, quá hạn", async () => {
  for (const [ten, chuanBi, url] of [
    ["từ chối kết nối", () => datHouse(true, true), URL_DEAD],
    ["HTTP 500", () => { datHouse(true, true); house.status = 500; }, URL_OK],
    ["JSON hỏng", () => { datHouse(true, true); house.raw = "<html>"; }, URL_OK],
    ["thiếu trường", () => { datHouse(true, true); house.raw = JSON.stringify({ enabled: true }); }, URL_OK],
  ]) {
    reset();
    chuanBi();
    const f = boCanh(dong(T0));
    const r = await chay(f, T0, { houseUrl: url });
    assert.equal(r.house.ok, false, ten);
    assert.ok(r.house.ly_do, `${ten}: phải có ly_do`);
    fs.writeFileSync(f.tickFile, dong(T0 + 31 * PHUT));
    await chay(f, T0 + 31 * PHUT, { houseUrl: url });
    assert.equal(daGui.length, 1, `${ten}: phải báo 1 lần`);
  }

  reset();
  datHouse(true, true);
  house.delayMs = 5000;
  const f = boCanh(dong(T0));
  const t = Date.now();
  const r = await chay(f, T0, { timeoutMs: 300 });
  assert.equal(r.house.ok, false, "quá hạn phải là hỏng");
  assert.ok(Date.now() - t < 3000, "phải cắt theo timeoutMs");
  assert.equal(daGui.length, 0, "quá hạn 1 lần chưa báo");
});

test("gửi hỏng: chưa tính đã báo, thử lại sau 10 phút, không thử mỗi vòng", async () => {
  reset();
  cheDo = "fail";
  datHouse(true, true);
  const f = boCanh(dong(T0 - 40 * PHUT));
  const r = await chay(f, T0);
  assert.equal(daGui.length, 1);
  assert.equal(r.gui[0].ok, false);

  await chay(f, T0 + 5 * PHUT);
  assert.equal(daGui.length, 1, "chưa đủ 10 phút thì không thử lại");

  cheDo = "ok";
  await chay(f, T0 + 11 * PHUT);
  assert.equal(daGui.length, 2, "sau 10 phút phải thử lại");
  await chay(f, T0 + 12 * PHUT);
  assert.equal(daGui.length, 2, "gửi được rồi thì thôi");
});

test("notify ném lỗi thì không vỡ, ghi ok=false", async () => {
  reset();
  cheDo = "throw";
  datHouse(true, true);
  const f = boCanh(dong(T0 - 40 * PHUT));
  const r = await chay(f, T0);
  assert.equal(r.gui.length, 1);
  assert.equal(r.gui[0].ok, false);
});

test("state hỏng thì coi như rỗng, vẫn canh", async () => {
  reset();
  datHouse(true, true);
  const f = boCanh(dong(T0 - 40 * PHUT));
  fs.mkdirSync(path.dirname(f.stateFile), { recursive: true });
  fs.writeFileSync(f.stateFile, "{hong");
  const r = await chay(f, T0);
  assert.equal(r.tick.ok, false);
  assert.equal(daGui.length, 1);
});

test("docTick/kiemHouse trả lý do ngắn, không ném", async () => {
  const r = docTick(path.join(TMP, "khong-co.jsonl"));
  assert.equal(r.ok, false);
  assert.ok(r.ly_do);
  const h = await kiemHouse(URL_DEAD, 300);
  assert.equal(h.ok, false);
  assert.ok(h.ly_do);
});
