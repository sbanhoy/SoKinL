#!/bin/bash
# Bộ kiểm độc lập cho nguồn youtube của tools/trends/pull.mjs (trends-youtube-2611).
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# OFFLINE: không mạng, không secret thật. Env/token/fixture đều giả, dựng trong thư mục tạm.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
P="$WS/tools/trends/pull.mjs"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }

[ -f "$P" ] || { bad "pull.mjs-ton-tai"; echo "KẾT LUẬN: FAIL"; exit 1; }
[ -f "$WS/tools/trends/youtube.mjs" ] && ok youtube.mjs-ton-tai || bad "youtube.mjs-ton-tai (chưa có tools/trends/youtube.mjs)"
[ -f "$WS/tools/youtube/oauth-token.mjs" ] && ok oauth-token.mjs-ton-tai || bad "oauth-token.mjs-ton-tai"

# --- tĩnh: chỉ GET tới youtube, chỉ 1 POST tới oauth2 token ---
SRC=$(ls "$WS"/tools/trends/*.mjs 2>/dev/null | grep -v '\.test\.mjs$')
OA="$WS/tools/youtube/oauth-token.mjs"
if grep -nE "method['\"]? *[:=] *['\"](PUT|DELETE|PATCH)['\"]" $SRC $OA 2>/dev/null | grep -q .; then bad "khong-PUT-DELETE-PATCH"; else ok "khong-PUT-DELETE-PATCH"; fi
if grep -nE "POST" $SRC 2>/dev/null | grep -q .; then bad "tools/trends-khong-co-POST"; else ok "tools/trends-khong-co-POST"; fi
if [ -f "$OA" ]; then
  np=$(grep -c "POST" "$OA"); no=$(grep -c "oauth2.googleapis.com/token" "$OA")
  [ "$np" -ge 1 ] && [ "$np" -le 2 ] && [ "$no" -ge 1 ] && ok "oauth-chi-POST-toi-token-endpoint" || bad "oauth-chi-POST-toi-token-endpoint (POST=$np token-url=$no)"
fi
if grep -nE "upload/youtube|youtube/v3/(videos|playlistItems|playlists|comments|subscriptions|captions|thumbnails|watermarks)/?['\"\`?]?[^ ]*(insert|update|delete|rate|setThumbnail)" $SRC $OA 2>/dev/null | grep -q .; then bad "khong-endpoint-ghi-youtube"; else ok "khong-endpoint-ghi-youtube"; fi
if grep -nE "access_token=|[?&]key=" $SRC $OA 2>/dev/null | grep -q .; then bad "token-khong-nam-trong-URL"; else ok "token-khong-nam-trong-URL"; fi
git -C "$WS" diff --quiet -- tools/youtube/upload.mjs && ok upload.mjs-nguyen-ven || bad "upload.mjs-bi-sua"

# --- dựng fixture + env GIẢ ---
SECRET="FAKE_CLIENT_SECRET_zz91Qx"; RTOK="FAKE_REFRESH_TOKEN_aa77Lm"; CID="fake-client-id-123.apps.invalid"; ATOK="FAKE_ACCESS_TOKEN_bb55Kp"
ENVF="$T/yt.env"
printf 'YOUTUBE_CLIENT_ID=%s\nYOUTUBE_CLIENT_SECRET=%s\nYOUTUBE_REFRESH_TOKEN=%s\n' "$CID" "$SECRET" "$RTOK" > "$ENVF"
F="$T/fx"; mkdir -p "$F"
cp "$WS/tools/trends/fixtures/google-trends.xml" "$F/" 2>/dev/null
cp "$WS/tools/trends/fixtures/google-news.xml" "$F/" 2>/dev/null
cat > "$F/youtube-search.json" <<'X'
{"kind":"youtube#searchListResponse","items":[
{"id":{"kind":"youtube#video","videoId":"AAAAAAAAAAA"},"snippet":{"publishedAt":"2026-11-20T10:00:00Z","channelId":"UC111","channelTitle":"Kênh Tiền Thông Minh","title":"AI giúp bạn quản lý tiền &amp; lãi suất"}},
{"id":{"kind":"youtube#video","videoId":"BBBBBBBBBBB"},"snippet":{"publishedAt":"2026-11-22T08:30:00Z","channelId":"UC222","channelTitle":"Bóng Đá TV","title":"Highlight bóng đá đêm qua"}},
{"id":{"kind":"youtube#video","videoId":"CCCCCCCCCCC"},"snippet":{"publishedAt":"2026-11-24T12:00:00Z","channelId":"UC333","channelTitle":"Vlog Hằng Ngày","title":"Một ngày ở Đà Lạt"}}]}
X
cat > "$F/youtube-videos.json" <<'X'
{"kind":"youtube#videoListResponse","items":[
{"id":"AAAAAAAAAAA","statistics":{"viewCount":"120345","likeCount":"900"}},
{"id":"BBBBBBBBBBB","statistics":{"viewCount":"950000"}},
{"id":"CCCCCCCCCCC","statistics":{"likeCount":"3"}}]}
X
echo "{\"access_token\":\"$ATOK\",\"expires_in\":3599,\"token_type\":\"Bearer\"}" > "$F/youtube-token.json"

run() { # run <fixtureDir> <outDir> <envfile> [extra args]
  local fx="$1" out="$2" ef="$3"; shift 3
  YT_ENV_FILE="$ef" node "$P" --fixture "$fx" --out "$out" --date 2026-11-26 "$@" >"$T/stdout" 2>"$T/stderr"; echo $?
}
leak() { # leak <outDir>: không rò giá trị bí mật ở stdout/stderr/json
  local hit=0 s
  for s in "$SECRET" "$RTOK" "$ATOK"; do
    grep -rqF "$s" "$T/stdout" "$T/stderr" "$1" 2>/dev/null && hit=1
  done
  return $hit
}

# 1) đường vui
O1="$T/o1"; r=$(run "$F" "$O1" "$ENVF")
[ "$r" = 0 ] && ok youtube-fixture-rc0 || bad "youtube-fixture-rc ($r: $(tail -2 "$T/stderr"))"
leak "$O1" && ok khong-ro-secret-duong-vui || bad khong-ro-secret-duong-vui
J="$O1/2026-11-26.json"
if [ -s "$J" ]; then
node -e '
const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));let f=0;const t=(n,c)=>{console.log((c?"PASS ":"FAIL ")+n);if(!c)f=1};
const y=(d.sources||[]).find(s=>s.id==="youtube");
t("src-youtube-ok-3",!!y&&y.status==="ok"&&y.count===3);
t("src-youtube-quota_units",!!y&&Number.isInteger(y.quota_units)&&y.quota_units>0&&y.quota_units<=1500);
t("nguon-cu-van-ok",["google_trends_rss","google_news_rss"].every(i=>(d.sources.find(s=>s.id===i)||{}).status==="ok"));
const I=(d.items||[]).filter(i=>i.source==="youtube");
t("youtube-3-item",I.length===3);
t("item-schema",I.length>0&&I.every(i=>Number.isInteger(i.rank)&&i.title&&/^https:\/\/youtu\.be\/[A-Za-z0-9_-]{11}$/.test(i.url||"")&&Number.isInteger(i.views)&&typeof i.channel==="string"&&i.channel&&!isNaN(Date.parse(i.published))&&Array.isArray(i.niche_hits)&&typeof i.excluded==="boolean"&&(!i.excluded||i.exclude_reason)));
const a=I.find(i=>i.url.endsWith("AAAAAAAAAAA")),b=I.find(i=>i.url.endsWith("BBBBBBBBBBB")),c=I.find(i=>i.url.endsWith("CCCCCCCCCCC"));
t("views-dung",a&&a.views===120345&&b&&b.views===950000);
t("thieu-viewCount-thanh-0",c&&c.views===0);
t("channel+published",a&&a.channel==="Kênh Tiền Thông Minh"&&a.published.startsWith("2026-11-20"));
t("rank-theo-views-giam",b&&b.rank===1&&a&&a.rank===2&&c&&c.rank===3);
t("giai-ma-entity-giu-dau",a&&a.title==="AI giúp bạn quản lý tiền & lãi suất");
t("niche-hit",a&&a.niche_hits.length>0&&!a.excluded);
t("loai-bong-da",b&&b.excluded===true);
t("khong-trung-ngach-bi-loai",c&&c.niche_hits.length===0&&c.excluded===true&&c.exclude_reason==="ngoai-ngach");
process.exit(f)' "$J" | tee "$T/chk1"
grep -q '^FAIL' "$T/chk1" && fail=1
else bad "youtube-out-file"; fi

# 2) giới hạn search / quota
O2="$T/o2"; r=$(run "$F" "$O2" "$ENVF" --yt-max-search 2)
q=$(node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");console.log(y?y.quota_units:"x")' "$O2/2026-11-26.json" 2>/dev/null)
[ "$r" = 0 ] && [ "$q" = 201 ] && ok "quota-2-search=201" || bad "quota-2-search (rc=$r quota=$q, cần 201)"
O2b="$T/o2b"; r=$(run "$F" "$O2b" "$ENVF" --yt-max-search 99)
q=$(node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");console.log(y?y.quota_units:"x")' "$O2b/2026-11-26.json" 2>/dev/null)
[ "$r" = 0 ] && [ "$q" != x ] && [ "$q" -le 1500 ] 2>/dev/null && ok "quota-kep<=1500" || bad "quota-kep ($q)"
O2c="$T/o2c"; r=$(run "$F" "$O2c" "$ENVF" --yt-max-search 0)
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");process.exit(y&&y.status==="skipped"&&!d.items.some(i=>i.source==="youtube")?0:1)' "$O2c/2026-11-26.json" 2>/dev/null && ok "max-search-0-skipped" || bad "max-search-0-skipped"

# 3) thiếu env → source error, lượt exit 0, không rò
O3="$T/o3"; r=$(run "$F" "$O3" "$T/khong-ton-tai.env")
[ "$r" = 0 ] && ok thieu-env-rc0 || bad "thieu-env-rc ($r)"
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");process.exit(y&&y.status==="error"&&y.error&&d.items.length===10&&!d.items.some(i=>i.source==="youtube")?0:1)' "$O3/2026-11-26.json" 2>/dev/null && ok thieu-env-status-error || bad thieu-env-status-error
printf 'YOUTUBE_CLIENT_ID=%s\n' "$CID" > "$T/partial.env"
O3b="$T/o3b"; r=$(run "$F" "$O3b" "$T/partial.env")
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");process.exit(y&&y.status==="error"?0:1)' "$O3b/2026-11-26.json" 2>/dev/null && [ "$r" = 0 ] && ok env-thieu-bien-status-error || bad env-thieu-bien-status-error

# 4) token lỗi → error, không rò
F4="$T/fx4"; cp -r "$F" "$F4"; echo '{"error":"invalid_grant","error_description":"Bad Request"}' > "$F4/youtube-token.json"
O4="$T/o4"; r=$(run "$F4" "$O4" "$ENVF")
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");process.exit(y&&y.status==="error"&&/refresh token|invalid_grant/i.test(y.error||"")?0:1)' "$O4/2026-11-26.json" 2>/dev/null && [ "$r" = 0 ] && ok token-loi-status-error || bad "token-loi-status-error (rc=$r)"
leak "$O4" && ok khong-ro-secret-token-loi || bad khong-ro-secret-token-loi

# 5) 403 quotaExceeded
F5="$T/fx5"; cp -r "$F" "$F5"; echo '{"error":{"code":403,"message":"quota","errors":[{"reason":"quotaExceeded","domain":"youtube.quota"}]}}' > "$F5/youtube-search.json"
O5="$T/o5"; r=$(run "$F5" "$O5" "$ENVF")
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");process.exit(y&&y.status==="error"&&/quotaExceeded|403/.test(y.error||"")?0:1)' "$O5/2026-11-26.json" 2>/dev/null && [ "$r" = 0 ] && ok quota-403-status-error || bad "quota-403-status-error (rc=$r)"
leak "$O5" && ok khong-ro-secret-403 || bad khong-ro-secret-403

# 6) thiếu fixture youtube → skipped (không phá chế độ cũ)
F6="$T/fx6"; mkdir -p "$F6"; cp "$F/google-trends.xml" "$F/google-news.xml" "$F6/"
O6="$T/o6"; r=$(run "$F6" "$O6" "$ENVF")
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));const y=d.sources.find(s=>s.id==="youtube");process.exit(y&&y.status==="skipped"&&d.items.length===10?0:1)' "$O6/2026-11-26.json" 2>/dev/null && [ "$r" = 0 ] && ok thieu-fixture-skipped || bad "thieu-fixture-skipped (rc=$r)"

# 7) chỉ có youtube lỗi, không nguồn nào có item → exit 1, không ghi file
F7="$T/fx7"; mkdir -p "$F7"; cp "$F/youtube-search.json" "$F/youtube-videos.json" "$F/youtube-token.json" "$F7/"
O7="$T/o7"; r=$(run "$F7" "$O7" "$T/khong-ton-tai.env")
[ "$r" = 1 ] && [ ! -e "$O7/2026-11-26.json" ] && ok chi-youtube-loi-rc1 || bad "chi-youtube-loi-rc1 ($r)"

if [ $fail -eq 0 ]; then echo "KẾT LUẬN: PASS"; exit 0; else echo "KẾT LUẬN: FAIL"; exit 1; fi
