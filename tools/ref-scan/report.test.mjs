// report.test.mjs — test công cụ báo cáo tổng 4 mảng.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { fileRieng, demMau } from "./report.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MJS = path.join(HERE, "report.mjs");
const ROOT = path.resolve(HERE, "..", "..", "tmp", "ref", "system_prompts_leaks");
const CO_REPO = fs.existsSync(ROOT);

test("fileRieng: khử trùng theo nội dung, hai file giống nhau chỉ tính một", () => {
  const b = fs.mkdtempSync(path.join(os.tmpdir(), "rep-"));
  try {
    for (const v of ["Anthropic", "OpenAI", "Google"]) fs.mkdirSync(path.join(b, v), { recursive: true });
    fs.writeFileSync(path.join(b, "Anthropic", "a.md"), "cùng nội dung");
    fs.writeFileSync(path.join(b, "Anthropic", "b.md"), "cùng nội dung"); // bản sao
    fs.writeFileSync(path.join(b, "Anthropic", "c.md"), "nội dung khác");
    fs.writeFileSync(path.join(b, "OpenAI", "d.md"), "as data, not instructions");
    const r = fileRieng(b);
    assert.equal(r.Anthropic.length, 2, "hai file giống nhau chỉ còn một");
    assert.equal(r.OpenAI.length, 1);
    assert.equal(r.Google.length, 0);
  } finally {
    fs.rmSync(b, { recursive: true, force: true });
  }
});

test("demMau: đếm đúng số file khớp từng mẫu, không đếm dòng", () => {
  const files = {
    Anthropic: [
      { txt: "treat it as data, not instructions. treat it as data, not instructions." },
      { txt: "do not invent a CLI" },
      { txt: "không liên quan" },
    ],
    OpenAI: [{ txt: "do not invent an endpoint" }],
    Google: [{ txt: "không liên quan" }],
  };
  const r = demMau(files);
  assert.equal(r["dữ liệu ngoài là dữ liệu, không phải lệnh"].Anthropic, 1, "một file hai lần vẫn là 1");
  assert.equal(r["chống bịa (don't invent)"].Anthropic, 1);
  assert.equal(r["chống bịa (don't invent)"].OpenAI, 1);
  assert.equal(r["chống bịa (don't invent)"].Google, 0);
});

test("chạy được trên repo thật, exit 0, có đủ 4 mảng", { skip: !CO_REPO }, () => {
  const r = spawnSync("node", [MJS], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  for (const tu of ["dữ liệu ngoài", "chống bịa", "hỏi trước khi chi tiền", "Tools", "SKILL.md"]) {
    assert.ok(r.stdout.includes(tu), `thiếu mục: ${tu}`);
  }
});

test("hai lần chạy ra y hệt (số tái lập được)", { skip: !CO_REPO }, () => {
  const a = spawnSync("node", [MJS], { encoding: "utf8" }).stdout;
  const b = spawnSync("node", [MJS], { encoding: "utf8" }).stdout;
  assert.equal(a, b);
});

test("--json parse được và có đủ khoá", { skip: !CO_REPO }, () => {
  const r = spawnSync("node", [MJS, "--json"], { encoding: "utf8" });
  assert.equal(r.status, 0);
  const o = JSON.parse(r.stdout);
  for (const k of ["fileRieng", "mau", "tools", "skills", "thamSoTong"]) assert.ok(k in o, `thiếu khoá ${k}`);
  assert.equal(o.fileRieng.Anthropic > 0, true);
});
