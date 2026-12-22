// Kit bung máy: đề ngắn từng ra 5 lớp «Bộ phận»/«Bên trong» (Studio, 22/12/2026, dự án bung-may-pha-ca-phe-espresso-2 và -3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { BOARD_SPECS } from "./board-specs.mjs";
import { slotsOf, checkFill, fillProject } from "./board-fill.mjs";
import { buildCommonKnowledgeBlock } from "./sell-facts.mjs";

const spec = BOARD_SPECS["app-teardown"];
const board = JSON.parse(readFileSync(new URL("../../../kits/kit-app-teardown/data/storyboard.json", import.meta.url), "utf8"));
const slots = slotsOf(spec, board, null);
const prompt = "Bung máy pha cà phê espresso gia đình, xem từng bộ phận bên trong làm việc gì";
const PARTS = [["Vỏ máy", "che chắn"], ["Bơm nước", "đẩy nước"], ["Nồi đun", "làm nóng nước"], ["Bộ pha", "ép nước qua bột"], ["Bo mạch", "điều khiển"]];
const good = () => {
  const s = { "at-hero.name": "Máy pha espresso", "at-hero.category": "mở ra xem bên trong", "at-hero.price": "", "at-hud.readout": "Ai làm việc gì", "at-outro.badge": "BUNG MÁY", "at-outro.tagline": "Mở từng lớp, hiểu từng phần." };
  PARTS.forEach(([n, v], i) => Object.assign(s, { [`at-exploded.layers.${i}.label`]: `${n} ${v}`, [`at-exploded.layers.${i}.short`]: n }));
  PARTS.slice(1).forEach(([n, v], i) => Object.assign(s, { [`at-hud.specs.${i}.label`]: n, [`at-hud.specs.${i}.value`]: v, [`at-hud.specs.${i}.unit`]: "" }));
  [1, 3].forEach((k, i) => Object.assign(s, { [`at-detail.cuts.${i}.title`]: PARTS[k][0], [`at-detail.cuts.${i}.desc`]: PARTS[k][1] }));
  return { title: "Bung máy pha espresso", slots: s };
};
const check = (patch = {}) => { const a = good(); Object.assign(a.slots, patch); return checkFill({ spec, slots, answer: a, sourceText: prompt }); };

test("mỗi ô chỉ sinh một lần, giới hạn theo spec chứ không theo chữ mẫu ổ cứng", () => {
  assert.equal(new Set(slots.map((s) => s.id)).size, slots.length);
  assert.equal(slots.find((s) => s.id === "at-hud.specs.0.value").maxChars, 18);
});

test("kịch bản gọi đúng tên bộ phận → không lỗi", () => assert.deepEqual(check(), []));

test("chữ giữ chỗ thật của Studio 22/12 bị bắt lỗi", () => {
  for (const v of ["BỘ PHẬN", "BÊN TRONG", "Bộ phận máy", "Bên trong máy", "Bộ phận trong máy", "Linh kiện 1"]) {
    assert.ok(check({ "at-exploded.layers.2.label": v }).some((e) => e.includes("chung chung")), v);
  }
  assert.ok(check({ "at-hud.specs.0.value": "bên trong" }).some((e) => e.includes("chung chung")));
});

test("tên thật có chữ dễ nhầm không bị bắt oan", () => {
  for (const v of ["Bộ pha", "Máy bơm", "Bộ nguồn", "Lớp cách nhiệt", "Máy nén", "Phần ứng"]) {
    assert.deepEqual(check({ "at-exploded.layers.2.short": v }).filter((e) => e.includes("chung chung")), [], v);
  }
});

test("hai lớp trùng tên bị bắt lỗi", () => {
  assert.ok(check({ "at-exploded.layers.2.short": "bơm nước" }).some((e) => e.includes("trùng chữ")));
});

test("nhãn phải mở đầu bằng tên bộ phận rồi mới tới việc nó làm", () => {
  assert.ok(check({ "at-exploded.layers.4.label": "Mạch điều khiển xử lý tín hiệu" }).some((e) => e.includes("phải bắt đầu")));
  assert.ok(check({ "at-exploded.layers.4.label": "Bo mạch" }).some((e) => e.includes("phải bắt đầu")));
});

test("vẫn cấm số liệu không có trong đề", () => {
  assert.ok(check({ "at-hud.specs.0.value": "ép 15 bar" }).length > 0);
});

test("khối luật: cho kiến thức phổ thông, vẫn cấm số liệu và thương hiệu, không còn luật «không có thì KHÔNG nói»", () => {
  for (const block of [buildCommonKnowledgeBlock([]), buildCommonKnowledgeBlock(["vỏ nhôm"])]) {
    assert.match(block, /TỰ điền bộ phận/);
    assert.match(block, /KHÔNG số liệu.*thương hiệu/);
    assert.doesNotMatch(block, /Không có trong danh sách/);
  }
});

test("lượt đầu trả chữ giữ chỗ thì AI được báo lỗi và viết lại", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "bung-may-"));
  mkdirSync(path.join(dir, "data"));
  const seen = [];
  const bad = good();
  bad.slots["at-exploded.layers.2.short"] = "BỘ PHẬN";
  try {
    const out = await fillProject({ dir, kit: "app-teardown", prompt, generate: async (m) => { seen.push(m[1].content); return JSON.stringify(seen.length === 1 ? bad : good()); } });
    assert.equal(out.calls, 2);
    assert.match(seen[0], /LUẬT KIẾN THỨC PHỔ THÔNG/);
    assert.match(seen[1], /chung chung/);
    assert.equal(JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8")).scenes[1].layers[2].short, "Nồi đun");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
