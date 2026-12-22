// Test kit-playbooks-styles.mjs: bảng màu riêng của kit phải tới được người dùng.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildKitStyles, resolveStyleById } from "./kit-playbooks-styles.mjs";

const theme = JSON.parse(readFileSync(new URL("../../../kits/kit-app-teardown/data/theme.json", import.meta.url), "utf8"));

test("app-teardown: màu Studio gán đúng bằng màu trong theme.json của kit", () => {
  const styles = buildKitStyles("app-teardown");
  assert.deepEqual(styles.map((s) => s.shortId), Object.keys(theme.styles));
  for (const st of styles) {
    const own = theme.styles[st.shortId].palette;
    assert.deepEqual(
      st.palette,
      { bg: own.bg, surface: own.surface, ink: own.ink, muted: own.mute, accent: own.accent, accent2: own.accent2 },
      st.shortId,
    );
    assert.ok(st.guide.includes(own.bg), "hướng dẫn phong cách phải nêu đúng màu nền");
    assert.deepEqual(resolveStyleById(st.id).palette, st.palette);
  }
});

test("kit không khai màu riêng giữ nguyên bảng màu theo nhóm", () => {
  const [first] = buildKitStyles("tech");
  assert.equal(first.palette.bg, "#050811");
  assert.equal(first.palette.accent, "#06B6D4");
});
