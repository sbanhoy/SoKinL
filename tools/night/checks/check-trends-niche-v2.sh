#!/bin/bash
# Bộ kiểm trends-niche-v2: tìm theo relevance + lọc ngách không khớp nhầm chữ "ai" tiếng Việt.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }

# 1. Tìm theo relevance, không theo viewCount
grep -qE "order: *'relevance'" tools/trends/youtube-api.mjs && ! grep -qE "order: *'viewCount'" tools/trends/youtube-api.mjs && ok order-relevance || bad order-relevance

# 2. Hàm gắn ngách: export nicheHits(title) từ keywords.mjs (hoặc build.mjs)
node --input-type=module -e '
let m; try { m = await import(process.cwd()+"/tools/trends/keywords.mjs"); } catch {}
let f = m && m.nicheHits;
if (!f) { const b = await import(process.cwd()+"/tools/trends/build.mjs"); f = b.nicheHits; }
if (typeof f !== "function") { console.log("FAIL thieu-nicheHits-export"); process.exit(1); }
const has = (t, k) => { const h = f(t).map(x => x.toLowerCase()); return k === "*" ? h.length > 0 : h.includes(k); };
const cases = [
  ["Tôi Chỉ Muốn Học Toán, Ai Ngờ Hoa Khôi Tài Phiệt", "ai", false],
  ["Tưởng Chàng Ngốc Không Ai Muốn Lấy", "ai", false],
  ["ai cũng nên biết điều này", "ai", false],
  ["Dùng AI tính lãi vay trong 3 phút", "ai", true],
  ["ChatGPT đọc hợp đồng vay có chuẩn không", "*", true],
  ["Trí tuệ nhân tạo và ngân hàng", "*", true],
  ["Lãi suất tiết kiệm tháng 12", "lãi suất", true],
];
let bad = 0;
for (const [t, k, want] of cases) { const got = has(t, k); if (got !== want) { console.log("FAIL case:", t, k, "want", want, "got", f(t)); bad++; } }
if (bad) process.exit(1); console.log("PASS niche-cases", cases.length);
' || fail=1

# 3. Video không có hit ngách nào thì không được lên top YouTube (excluded hoặc bị bỏ)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/fx"; cp tools/trends/fixtures/google-trends.xml tools/trends/fixtures/google-news.xml "$T/fx/"
cat > "$T/fx/youtube-search.json" <<'J'
{"items":[{"id":{"videoId":"aaaaaaaaaa1"},"snippet":{"title":"If You Steal a Car in GTA 6","channelTitle":"MrBeast Gaming","publishedAt":"2026-11-20T00:00:00Z"}},
{"id":{"videoId":"aaaaaaaaaa2"},"snippet":{"title":"Dùng AI tính lãi vay ngân hàng","channelTitle":"Kênh Thử","publishedAt":"2026-11-21T00:00:00Z"}}]}
J
cat > "$T/fx/youtube-videos.json" <<'J'
{"items":[{"id":"aaaaaaaaaa1","statistics":{"viewCount":"35000000"}},{"id":"aaaaaaaaaa2","statistics":{"viewCount":"1200"}}]}
J
printf 'YOUTUBE_CLIENT_ID=gia\nYOUTUBE_CLIENT_SECRET=gia\nYOUTUBE_REFRESH_TOKEN=gia\n' > "$T/yt.env"
echo '{"access_token":"tok-gia-123","expires_in":3600}' > "$T/fx/youtube-token.json"
YT_ENV_FILE="$T/yt.env" node tools/trends/pull.mjs --fixture "$T/fx" --out "$T/o" --date 2026-11-26 --yt-max-search 1 >/dev/null 2>&1
node -e '
const d=JSON.parse(require("fs").readFileSync(process.argv[1]));
const y=d.items.filter(i=>i.source==="youtube");
const mb=y.find(i=>/GTA/.test(i.title)); const ai=y.find(i=>/AI tính/.test(i.title));
if(!ai||!(ai.niche_hits||[]).length||ai.excluded){console.log("FAIL ai-item-giu", JSON.stringify(ai));process.exit(1)}
if(mb && !mb.excluded){console.log("FAIL mrbeast-phai-bi-loai");process.exit(1)}
console.log("PASS loc-ngoai-ngach")' "$T/o/2026-11-26.json" || fail=1

# 4. Không vỡ cái cũ
bash tools/night/checks/check-trends-pull.sh >/dev/null 2>&1 && ok trends-pull-cu || bad trends-pull-cu
bash tools/night/checks/check-trends-youtube.sh >/dev/null 2>&1 && ok trends-youtube-cu || bad trends-youtube-cu
node --test tools/trends/ >/dev/null 2>&1 && ok unit-test || bad unit-test

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"; exit $fail
