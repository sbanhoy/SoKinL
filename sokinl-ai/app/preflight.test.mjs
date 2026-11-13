// Test hermetic cho envFor(): chọn não LLM theo key đang có, không gọi mạng.
import { test } from "node:test";
import assert from "node:assert/strict";

const { envFor, npmCacheDir } = await import("./preflight.mjs");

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

const CLOUD_KEYS = ["FOSTA_KEY", "CMD_API_KEY", "CLOUD_LLM_PROVIDER", "CLOUD_LLM_BASE_URL", "CLOUD_LLM_API_KEY", "CLOUD_LLM_MODEL", "REVIEW_VISION_MODEL"];

test("1. có FOSTA_KEY thì não là codex.fosta.app + cx/gpt-6.1-sol", () => {
  withEnv(
    {
      FOSTA_KEY: "test-fosta-key",
      CMD_API_KEY: undefined,
      CLOUD_LLM_PROVIDER: undefined,
      CLOUD_LLM_BASE_URL: undefined,
      CLOUD_LLM_API_KEY: undefined,
      CLOUD_LLM_MODEL: undefined,
      REVIEW_VISION_MODEL: undefined,
    },
    () => {
      const env = envFor({ id: "farm" });
      assert.equal(env.CLOUD_LLM_PROVIDER, "openai");
      assert.equal(env.CLOUD_LLM_BASE_URL, "https://codex.fosta.app/v1");
      assert.equal(env.CLOUD_LLM_API_KEY, "test-fosta-key");
      assert.equal(env.CLOUD_LLM_MODEL, "cx/gpt-6.1-sol");
      assert.equal(env.REVIEW_VISION_MODEL, "cx/gpt-6.1-sol");
    },
  );
});

test("2. không có key nào thì không bơm CLOUD_LLM_* (giữ mặc định của Studio)", () => {
  const patch = { SOKINL_FOSTA_ENV_FILE: "/khong/co/fosta.env", SOKINL_CMD_ENV_FILE: "/khong/co/cmdcode.env" };
  for (const k of CLOUD_KEYS) patch[k] = undefined;
  withEnv(patch, () => {
    const env = envFor({ id: "farm" });
    assert.equal(env.CLOUD_LLM_BASE_URL, undefined);
    assert.equal(env.CLOUD_LLM_MODEL, undefined);
  });
});

test("3. chỉ có CMD_API_KEY thì vẫn dùng Command-Code như cũ", () => {
  const patch = { FOSTA_KEY: undefined, SOKINL_FOSTA_ENV_FILE: "/khong/co/fosta.env", SOKINL_CMD_ENV_FILE: "/khong/co/cmdcode.env", CMD_API_KEY: "cmd-key-abc" };
  for (const k of ["CLOUD_LLM_BASE_URL", "CLOUD_LLM_MODEL", "REVIEW_VISION_MODEL", "CLOUD_LLM_PROVIDER", "CLOUD_LLM_API_KEY"]) patch[k] = undefined;
  withEnv(patch, () => {
    const env = envFor({ id: "farm" });
    assert.equal(env.CLOUD_LLM_BASE_URL, "https://api.commandcode.ai/provider/v1");
    assert.equal(env.CLOUD_LLM_MODEL, "deepseek/deepseek-v4.1-flash");
    assert.equal(env.CLOUD_LLM_API_KEY, "cmd-key-abc");
  });
});

test("4. env đặt tay thắng mặc định (CLOUD_LLM_MODEL)", () => {
  withEnv({ FOSTA_KEY: "test-fosta-key", CLOUD_LLM_MODEL: "cx/gpt-6-astra[1m]" }, () => {
    const env = envFor({ id: "farm" });
    assert.equal(env.CLOUD_LLM_MODEL, "cx/gpt-6-astra[1m]");
    assert.equal(env.CLOUD_LLM_BASE_URL, "https://codex.fosta.app/v1");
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
