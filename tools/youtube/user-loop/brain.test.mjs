// Test não LLM (offline): chỉ đọc file env giả, không gọi mạng, không in key.
// Chạy: node --test tools/youtube/user-loop/brain.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { brainEnv, parseEnvText, redact } from "./brain.mjs";

function envFile(lines) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "userloop-brain-"));
  const file = path.join(dir, "fosta.env");
  fs.writeFileSync(file, lines.join("\n") + "\n");
  return { dir, file };
}

test("1. có FOSTA_KEY -> trả đúng 4 khoá CLOUD_LLM_*, model và base URL của SoKinL", () => {
  const { dir, file } = envFile(["FOSTA_KEY=abc"]);
  try {
    const env = brainEnv({ envFile: file });
    assert.deepEqual(Object.keys(env).sort(), [
      "CLOUD_LLM_API_KEY",
      "CLOUD_LLM_BASE_URL",
      "CLOUD_LLM_MODEL",
      "CLOUD_LLM_PROVIDER",
    ]);
    assert.equal(env.CLOUD_LLM_MODEL, "cx/gpt-6.1-sol");
    assert.equal(env.CLOUD_LLM_BASE_URL, "https://codex.fosta.app/v1");
    assert.equal(env.CLOUD_LLM_PROVIDER, "openai");
    assert.equal(env.CLOUD_LLM_API_KEY, "abc");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("2. file không có key -> {} (giữ nguyên não mặc định của Studio)", () => {
  const { dir, file } = envFile(["SOMETHING_ELSE=1"]);
  try {
    assert.deepEqual(brainEnv({ envFile: file }), {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("3. file không tồn tại -> {}, không ném", () => {
  assert.deepEqual(brainEnv({ envFile: "/tmp/khong-co-file-fosta-userloop.env" }), {});
});

test("4. FOSTA_KEY rỗng -> {}", () => {
  const { dir, file } = envFile(["FOSTA_KEY="]);
  try {
    assert.deepEqual(brainEnv({ envFile: file }), {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("5. parseEnvText bỏ qua comment, dòng trống, và cắt nháy hai đầu", () => {
  const parsed = parseEnvText(['# não mới', '', 'FOSTA_KEY="k-123"', "OTHER=x=y"].join("\n"));
  assert.equal(parsed.FOSTA_KEY, "k-123");
  assert.equal(parsed.OTHER, "x=y");
  assert.equal(Object.keys(parsed).length, 2);
});

test("6. key không bao giờ lọt vào chuỗi log: redact che sạch", () => {
  const secret = "sk-toi-mat-123456";
  const out = redact(`gọi não bằng ${secret} và key=${secret}`);
  assert.equal(out.includes(secret), false);
  assert.match(out, /REDACTED/);
  assert.equal(redact(""), "");
});

test("7. brainEnv không bao giờ in key ra stdout/stderr", () => {
  const { dir, file } = envFile(["FOSTA_KEY=sk-in-thi-chet"]);
  const write = process.stdout.write;
  const ewrite = process.stderr.write;
  let captured = "";
  process.stdout.write = (c) => ((captured += String(c)), true);
  process.stderr.write = (c) => ((captured += String(c)), true);
  try {
    brainEnv({ envFile: file });
  } finally {
    process.stdout.write = write;
    process.stderr.write = ewrite;
    fs.rmSync(dir, { recursive: true, force: true });
  }
  assert.equal(captured.includes("sk-in-thi-chet"), false, "không được in key");
});
