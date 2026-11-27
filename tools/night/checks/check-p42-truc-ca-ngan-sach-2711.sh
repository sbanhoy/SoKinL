#!/bin/bash
# Bộ kiểm p42-truc-ca-ngan-sach-2711 (bài học ca thử truc-ca-20261127-1348: 66 bước, 5,4M token, hết giờ, 0 đề xuất):
#   - Task trực ca có mục "## Ngân sách" (≤12 lần đọc/chạy, viết ngay, chốt ở phút 12, không quét .agents/tasks/).
#   - Task trực ca có mục "## Ảnh chụp lúc tạo ca" do máy điền: hàng đợi thật, 5 dòng cuối sổ run, ID mốc, số phiếu chờ.
#   - now.mjs và ảnh chụp KHÔNG đếm README.md / file bắt đầu bằng . hoặc _ là task chờ.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Repo tạm, không gọi DSH, không mạng, không LLM.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
export TZ=Asia/Ho_Chi_Minh

R="$T/ws"; mkdir -p "$R/.agents/tasks" "$R/.agents/state" "$R/.agents/night-queue" "$R/.agents/decisions/pending" "$R/map/kenh"
cp map/kenh/lo-trinh.md "$R/map/kenh/"
for f in README.md a-that.md _nhap.md .an.md; do echo x > "$R/.agents/night-queue/$f"; done
echo '{}' > "$R/.agents/decisions/pending/p1.json"; echo '{}' > "$R/.agents/decisions/pending/p2.json"
{ echo 'id,started,finished,sec,exit,result_status,qc_pass,qc_total,note'
  for i in 01 02 03 04 05 06 07; do echo "ledgerid-$i,2026-11-27 0$((i%9)):00:00,2026-11-27 0$((i%9)):10:00,600,0,done,3,3,done: rc=0"; done; } > "$R/.agents/state/run-ledger.csv"

node tools/brain/truc-ca.mjs tao --shadow --root "$R" --now 2026-11-27T10:00:00+07:00 > "$T/o" 2>&1
F="$R/.agents/tasks/truc-ca-20261127-1000.md"
[ -f "$F" ] && ok "tao-ca" || { bad "tao-ca $(head -c 200 "$T/o")"; echo "KẾT LUẬN: FAIL"; exit 1; }

for s in "## Ngân sách" "Tối đa 12 lần đọc hoặc chạy lệnh" "Viết mỗi đề xuất ra file ngay khi chốt" "phút 12" "Không quét \`.agents/tasks/\`" \
         "## Ảnh chụp lúc tạo ca" "Hàng đợi thật: 1 task chờ" "Phiếu chờ: 2" "M-NEN" "M1208-TAP1" "M2412-NIGHT10"; do
  grep -qF "$s" "$F" && ok "co: $s" || bad "thieu: $s"
done
for i in 03 04 05 06 07; do grep -qF "ledgerid-$i" "$F" && ok "so-run-co-$i" || bad "so-run-thieu-$i"; done
for i in 01 02; do grep -qF "ledgerid-$i" "$F" && bad "so-run-thua-$i" || ok "so-run-khong-$i"; done
# Ngân sách đứng trước Đầu vào (worker đọc trước)
nb=$(grep -nF "## Ngân sách" "$F" | head -1 | cut -d: -f1); nd=$(grep -nF "## Đầu vào" "$F" | head -1 | cut -d: -f1)
[ -n "$nb" ] && [ -n "$nd" ] && [ "$nb" -lt "$nd" ] && ok "ngan-sach-truoc-dau-vao" || bad "ngan-sach-truoc-dau-vao ($nb/$nd)"
lines=$(wc -l < "$F" | tr -d ' '); [ "$lines" -le 90 ] && ok "task-gon-$lines-dong" || bad "task-dai-$lines-dong (>90)"

# now.mjs không đếm README / file ẩn / nháp
node tools/brain/now.mjs --root "$R" --out "$T/NOW.md" --no-net > /dev/null 2>&1
grep -qF "Hàng đợi: 1 task chờ" "$T/NOW.md" 2>/dev/null && ok "now-dem-dung" || bad "now-dem-dung ($(grep -F 'Hàng đợi' "$T/NOW.md" 2>/dev/null))"
rm -f "$R/.agents/night-queue/a-that.md"; node tools/brain/now.mjs --root "$R" --out "$T/NOW.md" --no-net > /dev/null 2>&1
grep -F "Hàng đợi" "$T/NOW.md" 2>/dev/null | grep -qE "Hàng đợi: (0 task|rỗng|trống)" && ok "now-chi-readme-la-rong" || bad "now-chi-readme-la-rong ($(grep -F 'Hàng đợi' "$T/NOW.md" 2>/dev/null))"

[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
