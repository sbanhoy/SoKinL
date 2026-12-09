// Test hermetic cho envFor(): chọn não LLM theo key đang có, không gọi mạng.
// Luật 13/11/2026: chỉ duy nhất `deepseek/deepseek-v4.1-flash` qua Command Code; không còn nhánh FOSTA.
import { test } from "node:test";
import assert from "node:assert/strict";

const { envFor, npmCacheDir } = await import("./preflight.mjs");
const DS = "deepseek/deepseek-v4.1-flash";

function withEnv(patch, fn) {
  const saved = {};
  for (const k of Object.keys(patch)) {
    saved[k] = process.env[k];
    if (patch[k] === undefined) delete process.env[k];
    else process.env[k] = patch[k];
  }
  try {
    return fn();
  } finally {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

const CLOUD_KEYS = ["FOSTA_KEY", "CMD_API_KEY", "CLOUD_LLM_PROVIDER", "CLOUD_LLM_BASE_URL", "CLOUD_LLM_API_KEY", "CLOUD_LLM_MODEL", "COMMAND_CODE_MODEL", "REVIEW_VISION_MODEL"];

test("1. FOSTA_KEY không còn tác dụng: không bơm CLOUD_LLM_*, không có CMD_API_KEY", () => {
  const patch = { FOSTA_KEY: "test-fosta-key", SOKINL_CMD_ENV_FILE: "/khong/co/cmdcode.env" };
  for (const k of CLOUD_KEYS) if (k !== "FOSTA_KEY") patch[k] = undefined;
  withEnv(patch, () => {
    const env = envFor({ id: "farm" });
    assert.equal(env.CLOUD_LLM_API_KEY, undefined);
    assert.equal(env.CLOUD_LLM_MODEL, undefined);
    assert.equal(env.CLOUD_LLM_BASE_URL, undefined);
    assert.equal(env.CLOUD_LLM_PROVIDER, undefined);
    assert.equal(env.CMD_API_KEY, undefined);
  });
});

test("2. không có key nào thì không bơm biến LLM nào (giữ mặc định của Studio)", () => {
  const patch = { SOKINL_CMD_ENV_FILE: "/khong/co/cmdcode.env" };
  for (const k of CLOUD_KEYS) patch[k] = undefined;
  withEnv(patch, () => {
    const env = envFor({ id: "farm" });
    assert.equal(env.CLOUD_LLM_BASE_URL, undefined);
    assert.equal(env.CLOUD_LLM_MODEL, undefined);
    assert.equal(env.COMMAND_CODE_MODEL, undefined);
    assert.equal(env.REVIEW_VISION_MODEL, undefined);
    assert.equal(env.CMD_API_KEY, undefined);
  });
});

test("3. có CMD_API_KEY thì envFor giữ khoá cho tiến trình con, không phát biến model/địa chỉ", () => {
  const patch = { SOKINL_CMD_ENV_FILE: "/khong/co/cmdcode.env", CMD_API_KEY: "cmd-key-abc" };
  for (const k of ["FOSTA_KEY", "CLOUD_LLM_BASE_URL", "CLOUD_LLM_MODEL", "REVIEW_VISION_MODEL", "CLOUD_LLM_PROVIDER", "CLOUD_LLM_API_KEY", "COMMAND_CODE_MODEL"]) patch[k] = undefined;
  withEnv(patch, () => {
    const env = envFor({ id: "farm" });
    assert.equal(env.CMD_API_KEY, "cmd-key-abc");
    assert.equal(env.CLOUD_LLM_BASE_URL, undefined);
    assert.equal(env.CLOUD_LLM_MODEL, undefined);
    assert.equal(env.CLOUD_LLM_API_KEY, undefined);
    assert.equal(env.CLOUD_LLM_PROVIDER, undefined);
    assert.equal(env.COMMAND_CODE_MODEL, undefined);
    // REVIEW_VISION_MODEL đã bỏ: chỉ còn một model, không có đường đổi model cho vision.
    assert.equal(env.REVIEW_VISION_MODEL, undefined);
  });
});

test("4. env đặt tay không còn đường đổi model/địa chỉ LLM: envFor xoá sạch biến cũ", () => {
  withEnv({ SOKINL_CMD_ENV_FILE: "/khong/co/cmdcode.env", CMD_API_KEY: "cmd-key-abc", CLOUD_LLM_MODEL: "cx/gpt-6-astra[1m]", CLOUD_LLM_BASE_URL: "https://codex.test/v1", COMMAND_CODE_MODEL: "reflection/beam:free" }, () => {
    const env = envFor({ id: "farm" });
    assert.equal(env.CLOUD_LLM_MODEL, undefined);
    assert.equal(env.CLOUD_LLM_BASE_URL, undefined);
    assert.equal(env.COMMAND_CODE_MODEL, undefined);
    assert.equal(env.CMD_API_KEY, "cmd-key-abc");
  });
});

test("5. npm cache của tiến trình con nằm trong workspace, không phải $HOME/.npm (nhóm 6 EPERM)", () => {
  const env = envFor({ id: "farm" });
  const cache = env.npm_config_cache;
  assert.equal(typeof cache, "string");
  assert.equal(cache, env.NPM_CONFIG_CACHE);
  assert.ok(cache.startsWith("/Users/luongthanhvanlong/VScode/Content Creater/"), `cache ngoài workspace: ${cache}`);
  assert.equal(cache, npmCacheDir());
  assert.ok(!cache.includes("/.npm"), "không được trỏ lại cache root-owned ở $HOME");
});

test("6. PATH tiến trình con luôn có /opt/homebrew/bin dù launchd không mang PATH shell", () => {
  withEnv({ PATH: undefined }, () => {
    const env = envFor({ id: "farm" });
    const parts = env.PATH.split(":");
    assert.ok(parts.includes("/opt/homebrew/bin"), `PATH thiếu /opt/homebrew/bin: ${env.PATH}`);
    // ffprobe/ffmpeg/node đều nằm ở /opt/homebrew/bin trên máy này
    assert.ok(parts.indexOf("/opt/homebrew/bin") < parts.indexOf("/usr/bin"), "homebrew phải đứng trước PATH hệ thống");
  });
});
