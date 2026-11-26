#!/bin/bash
# Bộ kiểm độc lập cho tools/trends/pull.mjs (trends-pull-2611). Tác giả: Claude (quản lý), 26/11/2026.
# Worker KHÔNG được sửa file này. Chạy: bash tools/night/checks/check-trends-pull.sh
# Không dùng mạng: fixture do bộ kiểm tự dựng trong thư mục tạm.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
P="$WS/tools/trends/pull.mjs"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }

if [ ! -f "$P" ]; then bad "pull.mjs-ton-tai ($P)"; echo "KẾT LUẬN: FAIL (chưa có pull.mjs)"; exit 1; fi
node --check "$P" 2>/dev/null && ok syntax || bad syntax
grep -qiE 'api[_-]?key|AIza[0-9A-Za-z_-]{20}' "$P" && bad no-api-key-in-code || ok no-api-key-in-code

F="$T/fx"; O="$T/out"; mkdir -p "$F" "$O"
cat > "$F/google-trends.xml" <<'X'
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:ht="https://trends.google.com/trending/rss"><channel><title>Daily Search Trends</title>
<item><title>lãi suất ngân hàng</title><ht:approx_traffic>20,000+</ht:approx_traffic><pubDate>Wed, 26 Nov 2026 02:00:00 -0800</pubDate><link>https://trends.google.com/trending?geo=VN</link></item>
<item><title>kết quả bóng đá hôm nay</title><ht:approx_traffic>200,000+</ht:approx_traffic><pubDate>Wed, 26 Nov 2026 01:00:00 -0800</pubDate></item>
<item><title>thời tiết Hà Nội</title><ht:approx_traffic>5,000+</ht:approx_traffic><pubDate>Wed, 26 Nov 2026 00:30:00 -0800</pubDate></item>
</channel></rss>
X
cat > "$F/google-news.xml" <<'X'
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Google News</title>
<item><title>Ngân hàng dùng AI thẩm định khoản vay như thế nào &amp; rủi ro</title><link>https://example.com/a</link><pubDate>Tue, 25 Nov 2026 10:00:00 GMT</pubDate></item>
<item><title>Phim chiếu rạp tuần này</title><link>https://example.com/b</link><pubDate>Tue, 25 Nov 2026 09:00:00 GMT</pubDate></item>
</channel></rss>
X

node "$P" --fixture "$F" --out "$O" --date 2026-11-26 >"$T/log" 2>&1; r=$?
[ $r -eq 0 ] && ok fixture-rc0 || { bad "fixture-rc ($r): $(tail -2 "$T/log")"; }
J="$O/2026-11-26.json"
[ -s "$J" ] && ok out-file || bad "out-file ($J)"

chk() { node -e '
const fs=require("fs");let d;try{d=JSON.parse(fs.readFileSync(process.argv[1],"utf8"))}catch(e){console.log("FAIL json-hop-le");process.exit(1)}
let f=0;const t=(n,c)=>{console.log((c?"PASS ":"FAIL ")+n);if(!c)f=1};
t("schema=trends.v1",d.schema==="trends.v1");
t("date",d.date==="2026-11-26");
t("mode=fixture",d.mode==="fixture");
t("generated_at-iso",typeof d.generated_at==="string"&&!isNaN(Date.parse(d.generated_at)));
const S=Array.isArray(d.sources)?d.sources:[];
t("sources-co-id-status",S.length>=2&&S.every(s=>s.id&&["ok","error","skipped"].includes(s.status)&&Number.isInteger(s.count)));
const g=S.find(s=>s.id==="google_trends_rss"),n=S.find(s=>s.id==="google_news_rss");
t("src-google_trends_rss-ok-3",g&&g.status==="ok"&&g.count===3);
t("src-google_news_rss-ok-2",n&&n.status==="ok"&&n.count===2);
const I=Array.isArray(d.items)?d.items:[];
t("items-5",I.length===5);
t("item-fields",I.every(i=>typeof i.source==="string"&&Number.isInteger(i.rank)&&i.rank>=1&&typeof i.title==="string"&&i.title&&Array.isArray(i.niche_hits)&&typeof i.excluded==="boolean"&&(i.excluded?typeof i.exclude_reason==="string"&&i.exclude_reason:true)));
const by=s=>I.find(i=>i.title.includes(s));
const a=by("lãi suất ngân hàng"),b=by("bóng đá"),c=by("thời tiết"),e=by("thẩm định"),p=by("Phim");
t("title-giu-dau-tieng-Viet",!!a&&!!e);
t("html-entity-giai-ma(&amp;->&)",!!e&&e.title.includes("& rủi ro"));
t("rank-theo-thu-tu-nguon",a&&a.rank===1&&b&&b.rank===2&&c&&c.rank===3);
t("traffic-so-nguyen-20000",a&&a.traffic===20000&&b&&b.traffic===200000);
t("niche-hit-lai-suat",a&&a.niche_hits.length>0&&!a.excluded);
t("niche-hit-AI-ngan-hang",e&&e.niche_hits.length>0&&!e.excluded);
t("loai-bong-da",b&&b.excluded===true);
t("loai-phim",p&&p.excluded===true);
t("thoi-tiet-khong-trung-ngach",c&&c.niche_hits.length===0&&c.excluded===false);
t("url-giu-tu-nguon",e&&e.url==="https://example.com/a");
process.exit(f)' "$1"; }
if [ -s "$J" ]; then out=$(chk "$J"); echo "$out"; echo "$out" | grep -q '^FAIL' && fail=1; fi

# chạy lại: cùng file, không nhân đôi (idempotent theo ngày)
c1=$(node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(d.items.length)' "$J" 2>/dev/null)
node "$P" --fixture "$F" --out "$O" --date 2026-11-26 >/dev/null 2>&1
c2=$(node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(d.items.length)' "$J" 2>/dev/null)
[ -n "$c1" ] && [ "$c1" = "$c2" ] && ls "$O" | wc -l | grep -q '^ *1$' && ok idempotent || bad "idempotent ($c1/$c2)"

# nguồn hỏng: một nguồn lỗi vẫn exit 0 và ghi status=error cho nguồn đó
F2="$T/fx2"; O2="$T/out2"; mkdir -p "$F2" "$O2"; cp "$F/google-trends.xml" "$F2/"; echo '<<<không phải xml>>>' > "$F2/google-news.xml"
node "$P" --fixture "$F2" --out "$O2" --date 2026-11-26 >/dev/null 2>&1; r=$?
[ $r -eq 0 ] && ok one-source-bad-rc0 || bad "one-source-bad-rc ($r)"
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const n=d.sources.find(s=>s.id==="google_news_rss");process.exit(n&&n.status==="error"&&d.items.length===3?0:1)' "$O2/2026-11-26.json" 2>/dev/null && ok one-source-bad-status || bad one-source-bad-status

# mọi nguồn hỏng/thiếu: exit 1, không ghi file ngày
F3="$T/fx3"; O3="$T/out3"; mkdir -p "$F3" "$O3"
node "$P" --fixture "$F3" --out "$O3" --date 2026-11-26 >/dev/null 2>&1; r=$?
[ $r -eq 1 ] && [ ! -e "$O3/2026-11-26.json" ] && ok all-sources-fail-rc1 || bad "all-sources-fail ($r)"

# tham số sai
node "$P" --date khong-hop-le --fixture "$F" --out "$T/o4" >/dev/null 2>&1; r=$?
[ $r -eq 2 ] && ok bad-date-rc2 || bad "bad-date-rc ($r)"

# không ghi ra ngoài --out
n_before=$(ls "$WS/.agents/state/trends" 2>/dev/null | wc -l)
node "$P" --fixture "$F" --out "$T/o5" --date 2026-11-26 >/dev/null 2>&1
[ "$(ls "$WS/.agents/state/trends" 2>/dev/null | wc -l)" = "$n_before" ] && ok respects-out || bad respects-out

if [ $fail -eq 0 ]; then echo "KẾT LUẬN: PASS"; exit 0; else echo "KẾT LUẬN: FAIL"; exit 1; fi
