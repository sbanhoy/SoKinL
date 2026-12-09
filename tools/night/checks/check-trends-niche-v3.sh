#!/bin/bash
# Bộ kiểm trends-niche-v3: chữ "tiền" đứng riêng không đủ là ngách; loại phim truyện kiểu "trọn bộ / tổng tài / xuyên không".
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Dữ liệu thật đóng băng: tools/night/checks/fixtures/trends-yt-real-2026-11-26.json (20 video lượt 26/11).
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }

# 1. Ca đơn vị trên nicheHits / excludeHit
node --input-type=module -e '
const { nicheHits, excludeHit, NICHE } = await import(process.cwd() + "/tools/trends/keywords.mjs");
let n = 0; const chk = (name, cond, info) => { if (!cond) { console.log("FAIL", name, JSON.stringify(info)); n++; } };
// "tiền" đứng một mình thì KHÔNG tính là ngách
for (const t of [
  "Thập Niên 80 Đôi Vợ Chồng Trẻ Âm Thầm Kiếm Tiền Làm Giàu",
  "Cú lừa lịch sử: Nuôi chuột để kiếm tiền ở Hà Nội",
  "Cô gái nghèo kiếm tiền nuôi bà",
]) chk("tien-dung-rieng: " + t, nicheHits(t).length === 0, nicheHits(t));
// có từ khoá mạnh thì vẫn là ngách
chk("manh-lai-suat", nicheHits("Lãi Suất Chạm Đỉnh: Tiền Gửi Sắp Đảo Chiều, Người Vay Được Lợi?").includes("lãi suất"), null);
chk("manh-ai", nicheHits("Anthropic thử cách kiếm tiền mới từ AI").includes("ai"), null);
chk("tien-van-trong-NICHE", NICHE.includes("tiền"), null);
// loại trừ mới: phim truyện review
for (const t of [
  "Thập Niên 70 Ai Bảo Làm Góa Phụ Là Khổ? Bà Đây Sống Sướng Như Tiên! | Full Trọn Bộ",
  "Say Rượu Đòi Cưới Tổng Tài Cô Gái Chỉ Muốn Kiếm Tiền Chữa Bệnh Cho Cha",
  "Cô Bé Mở Cổng Xuyên Không Đến Thời Hiện Đại",
]) chk("phai-loai: " + t, excludeHit(t) !== null, excludeHit(t));
// không được loại nhầm tin tài chính thật
for (const t of [
  "Lãi suất tiết kiệm thấp nhất thập niên",
  "Lãi suất ngân hàng hôm nay ngày 26/11/2026",
  "Tạo Ca Sĩ AI Kiếm Tiền Facebook & YouTube",
  "Review thẻ tín dụng hoàn tiền tốt nhất 2026",
]) chk("khong-loai-nham: " + t, excludeHit(t) === null, excludeHit(t));
if (n) process.exit(1); console.log("PASS ca-don-vi");
' || fail=1

# 2. Chạy lại pull.mjs trên 20 video thật đóng băng
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/fx"; cp tools/trends/fixtures/google-trends.xml tools/trends/fixtures/google-news.xml "$T/fx/"
node -e '
const fs = require("fs"); const src = JSON.parse(fs.readFileSync(process.argv[1])).items; const o = process.argv[2];
fs.writeFileSync(o + "/youtube-search.json", JSON.stringify({ items: src.map(i => ({ id: { kind: "youtube#video", videoId: i.id }, snippet: { title: i.title, channelTitle: i.channel, publishedAt: i.published } })) }));
fs.writeFileSync(o + "/youtube-videos.json", JSON.stringify({ items: src.map(i => ({ id: i.id, statistics: { viewCount: String(i.views) } })) }));
' tools/night/checks/fixtures/trends-yt-real-2026-11-26.json "$T/fx"
printf 'YOUTUBE_CLIENT_ID=gia\nYOUTUBE_CLIENT_SECRET=gia\nYOUTUBE_REFRESH_TOKEN=gia\n' > "$T/yt.env"
echo '{"access_token":"tok-gia-123","expires_in":3600}' > "$T/fx/youtube-token.json"
YT_ENV_FILE="$T/yt.env" node tools/trends/pull.mjs --fixture "$T/fx" --out "$T/o" --date 2026-11-26 --yt-max-search 1 >/dev/null 2>&1
node -e '
const d = JSON.parse(require("fs").readFileSync(process.argv[1]));
const y = d.items.filter(i => i.source === "youtube");
if (y.length !== 20) { console.log("FAIL du-lieu-that so-video", y.length); process.exit(1); }
const KEEP = new Set(["VỰA TIN", "Điểm Tin 365", "VTC NEWS", "Tạp chí Diễn đàn doanh nghiệp", "Chính Sách Xã Hội", "Kênh Thị Trường", "CEO LAB", "Nghiện Xây Kênh", "chuyện tiền bạc"]);
const lot = y.filter(i => !i.excluded && !KEEP.has(i.channel));
const mat = y.filter(i => i.excluded && KEEP.has(i.channel));
for (const i of lot) console.log("FAIL lot-ngoai-ngach:", i.channel, "|", i.title.slice(0, 60), JSON.stringify(i.niche_hits));
for (const i of mat) console.log("FAIL loai-nham:", i.channel, "|", i.title.slice(0, 60), i.exclude_reason);
const kept = y.filter(i => !i.excluded).length;
if (lot.length || mat.length || kept !== 12) { console.log("FAIL du-lieu-that giu=" + kept + " (can 12)"); process.exit(1); }
console.log("PASS du-lieu-that giu=12/20");
' "$T/o/2026-11-26.json" || fail=1

# 3. Không vỡ cái cũ
bash tools/night/checks/check-trends-pull.sh >/dev/null 2>&1 && ok trends-pull-cu || bad trends-pull-cu
bash tools/night/checks/check-trends-youtube.sh >/dev/null 2>&1 && ok trends-youtube-cu || bad trends-youtube-cu
bash tools/night/checks/check-trends-niche-v2.sh >/dev/null 2>&1 && ok trends-niche-v2-cu || bad trends-niche-v2-cu
node --test tools/trends/ >/dev/null 2>&1 && ok unit-test || bad unit-test

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"; exit $fail
