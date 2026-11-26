#!/bin/bash
# Bộ kiểm độc lập cho nhãn AI trong tools/youtube/upload.mjs. Tác giả: Claude (quản lý), 26/11/2026.
# Worker KHÔNG được sửa file này. Chạy: bash tools/night/checks/check-ai-label-upload.sh
# Kiểm bằng cách CHẠY upload.mjs với fetch giả: không gọi API YouTube thật, không đụng kit-videos.json.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$WS" || exit 2
fail=0; total=0; pass=0
ok()  { echo "PASS $1"; total=$((total+1)); pass=$((pass+1)); }
bad() { echo "FAIL $1"; total=$((total+1)); fail=1; }

node --check tools/youtube/upload.mjs 2>/dev/null && ok syntax || bad syntax

T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cat > "$T/probe.mjs" <<'JS'
import fs from "node:fs";
import path from "node:path";
const WS = process.env.WS_DIR;
const T = process.env.T_DIR;
const mod = await import(path.join(WS, "tools/youtube/upload.mjs"));
const out = {};
out.hasFn = typeof mod.resolveSyntheticMedia === "function";
if (out.hasFn) {
  out.r_default = mod.resolveSyntheticMedia({});
  out.r_undef = mod.resolveSyntheticMedia();
  out.r_off = mod.resolveSyntheticMedia({ aiLabel: false });
  out.r_on = mod.resolveSyntheticMedia({ aiLabel: true });
}
const src = path.join(T, "sample.mp4");
fs.writeFileSync(src, Buffer.from("fake-mp4"));
const jres = (b, ok = true, status = 200) => ({ ok, status, headers: { get: () => null }, json: async () => b });
function mock() {
  const st = { init: [], puts: [] };
  const fetch = async (url, init = {}) => {
    const u = String(url), m = init.method || "GET";
    if (u.includes("/upload/youtube/v3/videos?uploadType=resumable"))
      { st.init.push({ url: u, body: JSON.parse(init.body) });
        return { ok: true, status: 200, headers: { get: (k) => (k === "location" ? "https://upload.mock/s1" : null) }, json: async () => ({}) }; }
    if (u === "https://upload.mock/s1") return jres({ id: "vid1" });
    if (u.includes("/youtube/v3/videos?part=status") && m === "PUT") { st.puts.push(JSON.parse(init.body)); return jres({ id: "x", status: {} }); }
    if (u.includes("/youtube/v3/videos?part=status&id=")) return jres({ items: [{ status: { uploadStatus: "processed" } }] });
    return jres({ error: { errors: [{ reason: "unexpectedCall" }] } }, false, 404);
  };
  return { fetch, st };
}
async function run(opts, video = {}) {
  const { fetch, st } = mock();
  const videos = { k1: { kitId: "k1", title: "T", aspect: "9:16", source: src, ...video } };
  const logs = [];
  const r = await mod.uploadAll({ only: ["k1"], pollTries: 1, pollGapMs: 0, ...opts },
    { fetch, getToken: async () => "tok", videos, updateVideo: () => {}, sha256: () => "sha", readFile: async () => Buffer.from("fake-mp4"), log: (s) => logs.push(s) });
  return { r, st, logs };
}
try {
  const a = await run({});
  out.def_status = a.st.init[0]?.body?.status;
  out.def_kids = a.st.init[0]?.body?.status?.selfDeclaredMadeForKids;
  out.def_priv = a.st.init[0]?.body?.status?.privacyStatus;
  out.def_result = a.r.aiLabel;
  const b = await run({ aiLabel: false });
  out.off_status = b.st.init[0]?.body?.status;
  out.off_result = b.r.aiLabel;
  const c = await run({ aiLabel: true });
  out.on_status = c.st.init[0]?.body?.status;
  const d = await run({ dryRun: true });
  out.dry_inits = d.st.init.length;
  out.dry_result = d.r.aiLabel;
  // video đã có trên kênh, đổi unlisted -> public: PUT status không được làm rơi nhãn AI
  const e = await run({ public: true }, { youtubeId: "old1", status: "processed", privacy: "unlisted" });
  out.put_status = e.st.puts[0]?.status;
  const f = await run({ public: true, aiLabel: false }, { youtubeId: "old1", status: "processed", privacy: "unlisted" });
  out.put_off_status = f.st.puts[0]?.status;
} catch (err) { out.error = String(err && err.message || err); }
console.log(JSON.stringify(out));
JS
J=$(WS_DIR="$WS" T_DIR="$T" node "$T/probe.mjs" 2>"$T/err.txt" | tail -1)
[ -n "$J" ] || { bad "probe không chạy: $(head -c 200 "$T/err.txt")"; J='{}'; }
q() { echo "$J" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s||"{}");const v=eval("o."+process.argv[1]);console.log(v===undefined?"undefined":JSON.stringify(v))})' "$1" 2>/dev/null; }
eq() { [ "$(q "$2")" = "$3" ] && ok "$1" || bad "$1 (có $(q "$2"), cần $3)"; }

eq no-probe-error      error                              undefined
eq export-resolve      hasFn                              true
eq resolve-default-on  r_default                          true
eq resolve-undef-on    r_undef                            true
eq resolve-off         r_off                              false
eq resolve-on          r_on                               true
eq body-default-label  def_status.containsSyntheticMedia  true
eq body-kids-giu-false def_kids                           false
eq body-privacy-giu    def_priv                           '"unlisted"'
eq result-default      def_result                         true
eq body-off-label      off_status.containsSyntheticMedia  false
eq result-off          off_result                         false
eq body-on-label       on_status.containsSyntheticMedia   true
eq dry-run-no-upload   dry_inits                          0
eq dry-run-reports     dry_result                         true
eq put-giu-nhan-ai     put_status.containsSyntheticMedia  true
eq put-privacy-dung    put_status.privacyStatus           '"public"'
eq put-off-theo-co     put_off_status.containsSyntheticMedia false

# cờ CLI tồn tại (phần main chạy khi chạy trực tiếp nên chỉ kiểm bằng văn bản)
grep -q -- '--no-ai-label' tools/youtube/upload.mjs && grep -q -- '--ai-label' tools/youtube/upload.mjs && ok cli-flags || bad cli-flags
# run-shift mặc định không được tắt nhãn
grep -q -- 'no-ai-label' tools/youtube/upload-args.mjs tools/youtube/run-shift.mjs 2>/dev/null && bad run-shift-khong-tat-nhan || ok run-shift-khong-tat-nhan
# test của worker phải có thật
n=$(grep -c 'containsSyntheticMedia' tools/youtube/upload.test.mjs); [ "${n:-0}" -ge 3 ] && ok test-co-nhan-ai || bad "test-co-nhan-ai (chỉ $n chỗ, cần >= 3)"
# bộ test cũ vẫn xanh
out=$(node --test tools/youtube/upload.test.mjs tools/youtube/upload-args.test.mjs 2>&1); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}'); p=$(echo "$out" | grep -E '^ℹ pass ' | awk '{print $3}')
[ "${x:-1}" = "0" ] && [ "${p:-0}" -gt 0 ] && ok "unit-tests (pass=$p)" || bad "unit-tests (pass=${p:-?} fail=${x:-?})"

echo "KẾT LUẬN: $([ $fail -eq 0 ] && echo PASS || echo FAIL) $pass/$total"
exit $fail
