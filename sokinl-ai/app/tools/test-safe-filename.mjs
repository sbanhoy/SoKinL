import assert from "node:assert/strict";
import { safeRawFilename, filenameRejectText } from "../projects.mjs";

const ok = (input, expect) => assert.equal(safeRawFilename(input), expect, `phải nhận: ${input}`);
const bad = (input, reason) => {
  assert.throws(
    () => safeRawFilename(input),
    (e) => e.status === 400 && e.code === "FILENAME_REJECTED" && e.reason === reason,
    `phải từ chối (${reason}): ${input}`,
  );
};

ok("ảnh mắm cá lóc.jpg", "ảnh mắm cá lóc.jpg");
ok("Ảnh chụp 2026-11-04.png", "Ảnh chụp 2026-11-04.png");
ok("mắm tép (lọ 500g).jpg", "mắm tép (lọ 500g).jpg");
ok("ảnh#1 & 2, bản+'cuối'.jpg", "ảnh#1 & 2, bản+'cuối'.jpg");
ok("🏺 mắm.jpg", "🏺 mắm.jpg");
ok("  đặc sản.JPG  ", "đặc sản.JPG");
ok("a".repeat(200), "a".repeat(200));

bad("", "empty");
bad(undefined, "empty");
bad("a\u0000b.jpg", "control");
bad("../etc/passwd", "traversal");
bad("a/b.jpg", "separator");
bad("a\\b.jpg", "separator");
bad(".hidden.jpg", "leading-dot");
bad("a*b?.jpg", "reserved");
bad("ắ".repeat(80) + ".jpg", "too-long");

assert.equal(filenameRejectText("too-long"), "tên file quá dài (tối đa 200 byte)");
assert.match(filenameRejectText("control"), /ký tự/);
console.log("test-safe-filename: ok");
