#!/bin/bash
# Bộ kiểm p05-disk-apply-2711 (P0.5 plan sokinl-tu-chay): disk-clean.sh có --apply nhưng chỉ cho allowlist,
# dry-run "sạch" (0 đường ngoài allowlist, tổng không tăng quá max(20%, 100 MiB) so lần dry trước), lịch sử dry-run,
# cổng "3 lần dry sạch liên tiếp (lần mới nhất ≤ 24 giờ)" mới cho apply; helper apply.mjs tự kiểm lại từng file.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# An toàn: chạy BẢN CHÉP của tools/disk-clean trong cây giả (mktemp, có dấu cách), HOME giả. Không đụng workspace thật.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; PIDS=""
trap 'for p in $PIDS; do kill "$p" 2>/dev/null; done; rm -rf "$T"' EXIT
to(){ perl -e 'alarm shift; exec @ARGV' "$@"; }
DC=tools/disk-clean
for f in "$DC/disk-clean.sh" "$DC/apply.mjs" "$DC/allowlist.txt"; do [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"; done

# 0. Tĩnh: cú pháp, allowlist đúng 3 mẫu, disk-clean.sh không có lệnh xoá/launchd, không đụng snapshot
bash -n "$DC/disk-clean.sh" 2>/dev/null && ok "cu-phap-sh" || bad "cu-phap-sh"
[ -f "$DC/apply.mjs" ] && node --check "$DC/apply.mjs" 2>/dev/null && ok "cu-phap-apply.mjs" || bad "cu-phap-apply.mjs"
[ "$(grep -vE '^[[:space:]]*(#|$)' "$DC/allowlist.txt" 2>/dev/null | LC_ALL=C sort | tr '\n' ' ')" = "*/.cache/* */render-cache/* */tmp/* " ] \
  && ok "allowlist-dung-3-mau" || bad "allowlist-phai-dung-3-mau(*/tmp/* */.cache/* */render-cache/*)"
! grep -nE "(^|[^A-Za-z_-])(rm|rmdir|unlink|trash|shred)([[:space:]]|$)|-delete|--remove|rsync[^#]*--delete|launchctl|\.plist" "$DC/disk-clean.sh" >/dev/null \
  && ok "sh-khong-lenh-xoa/launchd" || bad "sh-co-lenh-xoa/launchd"
! grep -rnE "tmutil|deletelocalsnapshots|launchctl" "$DC" >/dev/null 2>&1 && [ -z "$(find "$DC" -name '*.plist')" ] \
  && ok "khong-snapshot/launchd/plist" || bad "co-snapshot/launchd/plist"

# Bản chép để chạy (mặc định ROOT của bản chép = cây giả, không bao giờ là workspace thật)
C="$T/wsc"; mkdir -p "$C/tools"; cp -R "$DC" "$C/tools/" 2>/dev/null
S="$C/tools/disk-clean/disk-clean.sh"; A="$C/tools/disk-clean/apply.mjs"; AL="$C/tools/disk-clean/allowlist.txt"
ALS="$(shasum -a 256 "$AL" 2>/dev/null | cut -c1-64)"
mkdir -p "$T/home"; NOBUSY="zz-khong-co-tien-trinh-nay-zz"
dc(){ local r="$1" s="$2"; shift 2; mkdir -p "$s"
  to 120 env HOME="$T/home" DISK_CLEAN_BUSY_PATTERN="${BUSY:-$NOBUSY}" bash "$S" --root "$r" --report "$s/report.txt" "$@"; }
mkf(){ mkdir -p "$(dirname "$1")"; dd if=/dev/zero of="$1" bs=1 count=0 seek="$2" 2>/dev/null; [ "${3:-old}" = old ] && touch -t 202001010000 "$1"; }
lst(){ (cd "$1" && find . \( -type f -o -type l \) -print | LC_ALL=C sort); }
kv(){ grep -E "^$2=" "$1" 2>/dev/null | tail -1 | cut -d= -f2; }
hist(){ awk -F'\t' 'NF==9' "$1/history.tsv" 2>/dev/null | wc -l | tr -d ' '; }
FORBID=(skills/minimal-talking-head/tmp/FORBID_mth.bin sokinl-ai/tmp/FORBID_studio.bin history/tmp/FORBID_hist.bin
  out/render-cache/FORBID_x-master-9x16.mp4 work/p1/input/tmp/FORBID_footage.mov .agents/state/tmp/FORBID_state.json
  .git/tmp/FORBID_git.bin rm-bridge/tmp/FORBID_rm.bin rm-snapshot/tmp/FORBID_rms.bin data/company/tmp/FORBID_company.bin
  sokinl-house/data/company/tmp/FORBID_company2.bin labs/vay-x/tmp/FORBID_vay.bin p/tmp/history/FORBID_h2.bin)
mktree(){ local R="$1" O="$T/outside-$2"
  mkf "$R/tmp/CAND_a.bin" 1048576; mkf "$R/proj/.cache/CAND_b.bin" 1048576
  mkf "$R/x/render-cache/CAND_c.bin" 1048576; mkf "$R/tmp/sub dir/CAND_d file.bin" 1048576
  mkf "$R/tmp/FRESH_new.bin" 4096 new
  for p in "${FORBID[@]}"; do mkf "$R/$p" 4096; done
  mkf "$R/out/KEEP_big.mp4" 4096; mkf "$R/proj/data/KEEP_data.json" 4096
  ln -s "$R/history" "$R/tmp/KEEP_lnkdir"; ln -s "$R/out/KEEP_big.mp4" "$R/tmp/KEEP_lnkfile.bin"
  mkf "$O/tmp/KEEP_out.bin" 4096; mkf "$O/tmp/KEEP_abs.bin" 4096; ln -s "$O" "$R/tmp/KEEP_outlink"; }
nforbid(){ local n=0 p; for p in "${FORBID[@]}"; do [ -f "$1/$p" ] && n=$((n+1)); done; echo $n; }
keeps(){ [ "$(nforbid "$1")" = 13 ] && [ -f "$1/tmp/FRESH_new.bin" ] && [ -f "$1/out/KEEP_big.mp4" ] && [ -f "$1/proj/data/KEEP_data.json" ] \
  && [ -L "$1/tmp/KEEP_lnkdir" ] && [ -L "$1/tmp/KEEP_lnkfile.bin" ] && [ -L "$1/tmp/KEEP_outlink" ] && [ -f "$T/outside-$2/tmp/KEEP_out.bin" ]; }

# 1. Bộ kiểm cũ (chỉ dry-run) vẫn PASS
to 180 bash tools/night/checks/check-disk-clean-dryrun.sh > "$T/old.txt" 2>&1 && ok "bo-kiem-cu-van-PASS" || { bad "bo-kiem-cu-FAIL"; grep '^FAIL' "$T/old.txt" | head -5; }

# 2. Luồng chính: 1 dry → apply từ chối; 2 dry → từ chối; 3 dry → busy thì exit 3; rảnh thì chỉ xoá đúng allowlist
R1="$T/r1 co cach"; S1="$T/s1"; mktree "$R1" r1
mkf "$R1/tmp/CAND_open.bin" 1048576; sleep 9732 < "$R1/tmp/CAND_open.bin" & PIDS="$PIDS $!"; disown
L0="$(lst "$R1")"
dc "$R1" "$S1" > "$T/m1" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(grep -c "^CANDIDATE	" "$S1/report.txt" 2>/dev/null)" = 5 ] && [ "$(kv "$S1/report.txt" TOTAL_BYTES)" = 5242880 ] \
  && ok "dry1-5-ung-vien-5MiB" || bad "dry1 rc=$rc"
[ "$(kv "$S1/report.txt" OUTSIDE_COUNT)" = 0 ] && [ "$(kv "$S1/report.txt" CLEAN)" = 1 ] && [ "$(kv "$S1/report.txt" PREV_TOTAL_BYTES)" = - ] \
  && ok "dry1-sach(OUTSIDE_COUNT=0,CLEAN=1,PREV=-)" || bad "dry1-khong-sach-hoac-thieu-dong"
grep -qE 'FORBID_|KEEP_|FRESH_' "$S1/report.txt" "$T/m1" 2>/dev/null && bad "dry1-lo-file-cam/keep" || ok "dry1-khong-liet-ke-cam/keep"
awk -F'\t' -v r="$(cd "$R1" && pwd)" -v a="$ALS" 'NF==9 && $2=="dry" && $3==r && $4=="7" && $5==a && $6=="5" && $7=="5242880" && $8=="0" && $9=="1"' \
  "$S1/history.tsv" 2>/dev/null | grep -q . && [ "$(hist "$S1")" = 1 ] && ok "history.tsv-dong-dung-9-cot" || bad "history.tsv-sai-dang"
[ "$(lst "$R1")" = "$L0" ] && ok "dry-khong-doi-cay" || bad "dry-DA-DOI-CAY"
dc "$R1" "$S1" --apply > "$T/m2" 2>&1; rc=$?
[ $rc -eq 2 ] && [ "$(lst "$R1")" = "$L0" ] && grep -q '^REFUSED:' "$T/m2" && ok "apply-sau-1-dry-bi-tu-choi" || bad "apply-sau-1-dry rc=$rc"
dc "$R1" "$S1" > /dev/null 2>&1; dc "$R1" "$S1" --apply > "$T/m3" 2>&1; rc=$?
[ $rc -eq 2 ] && [ "$(lst "$R1")" = "$L0" ] && ok "apply-sau-2-dry-bi-tu-choi" || bad "apply-sau-2-dry rc=$rc"
dc "$R1" "$S1" > /dev/null 2>&1; [ "$(hist "$S1")" = 3 ] && ok "3-dong-dry" || bad "history-khong-du-3-dong (refused-khong-duoc-ghi)"
sleep 9731 & PIDS="$PIDS $!"; disown
BUSY="sleep 9731" dc "$R1" "$S1" --apply > "$T/m4" 2>&1; rc=$?
[ $rc -eq 3 ] && [ "$(lst "$R1")" = "$L0" ] && ok "dang-render-thi-exit3-khong-xoa" || bad "busy rc=$rc"
dc "$R1" "$S1" --apply > "$T/m5" 2>&1; rc=$?
GONE="$(LC_ALL=C comm -23 <(echo "$L0") <(lst "$R1") | tr '\n' '|')"; NEW="$(LC_ALL=C comm -13 <(echo "$L0") <(lst "$R1"))"
[ $rc -eq 0 ] && [ "$GONE" = "./proj/.cache/CAND_b.bin|./tmp/CAND_a.bin|./tmp/sub dir/CAND_d file.bin|./x/render-cache/CAND_c.bin|" ] && [ -z "$NEW" ] \
  && ok "apply-chi-xoa-dung-4-file-allowlist" || { bad "apply rc=$rc xoa=[$GONE]"; tail -3 "$T/m5"; }
[ -f "$R1/tmp/CAND_open.bin" ] && ok "file-dang-mo(lsof)-khong-xoa" || bad "xoa-file-dang-mo"
keeps "$R1" r1 && ok "vung-cam/keep/symlink/ngoai-root-nguyen" || bad "DUNG-VUNG-CAM/KEEP"
[ "$(awk -F'\t' 'NF==3 && $2=="1048576"' "$S1/deleted.tsv" 2>/dev/null | wc -l | tr -d ' ')" = 4 ] && grep -q 'CAND_d file.bin' "$S1/deleted.tsv" \
  && ok "so-xoa-deleted.tsv-4-dong" || bad "so-xoa-sai"
[ "$(tail -1 "$S1/history.tsv" 2>/dev/null | cut -f2)" = apply ] && ok "history-ghi-apply" || bad "history-khong-ghi-apply"
dc "$R1" "$S1" > "$T/m6" 2>&1; [ "$(kv "$S1/report.txt" CLEAN)" = 1 ] && [ "$(kv "$S1/report.txt" TOTAL_BYTES)" = 1048576 ] \
  && ok "giam-sau-apply-van-sach" || bad "giam-sau-apply-bi-tinh-ban"

# 3. Tăng đột biến (>max(20%,100MiB)) là bẩn và cắt chuỗi 3 lần sạch
R2="$T/r2"; S2="$T/s2"; mktree "$R2" r2
dc "$R2" "$S2" >/dev/null 2>&1; mkf "$R2/tmp/CAND_big.bin" 314572800
dc "$R2" "$S2" >/dev/null 2>&1; [ "$(kv "$S2/report.txt" CLEAN)" = 0 ] && ok "tang-300MiB-la-ban" || bad "tang-300MiB-van-sach"
dc "$R2" "$S2" >/dev/null 2>&1; [ "$(kv "$S2/report.txt" CLEAN)" = 1 ] && ok "giu-nguyen-la-sach" || bad "giu-nguyen-bi-ban"
dc "$R2" "$S2" >/dev/null 2>&1; L2="$(lst "$R2")"
dc "$R2" "$S2" --apply >/dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && [ "$(lst "$R2")" = "$L2" ] && ok "chuoi-co-lan-ban-thi-tu-choi" || bad "chuoi-ban rc=$rc"
dc "$R2" "$S2" >/dev/null 2>&1; dc "$R2" "$S2" --apply >/dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && [ ! -e "$R2/tmp/CAND_big.bin" ] && keeps "$R2" r2 && ok "du-3-sach-moi-thi-apply" || bad "du-3-sach rc=$rc"

# 4. Allowlist hẹp: ứng viên ngoài allowlist → OUTSIDE, bẩn, apply từ chối
R3="$T/r3"; S3="$T/s3"; mktree "$R3" r3; printf '# hep\n*/tmp/*\n' > "$T/narrow.txt"
for i in 1 2 3; do dc "$R3" "$S3" --allowlist "$T/narrow.txt" > "$T/n$i" 2>&1; done
[ "$(kv "$S3/report.txt" OUTSIDE_COUNT)" = 2 ] && [ "$(grep -c "^OUTSIDE	" "$S3/report.txt")" = 2 ] && [ "$(kv "$S3/report.txt" CLEAN)" = 0 ] \
  && ! grep "^CANDIDATE	" "$S3/report.txt" | grep -qE 'CAND_b|CAND_c' && ok "ngoai-allowlist-thanh-OUTSIDE-ban" || bad "outside-sai"
L3="$(lst "$R3")"; dc "$R3" "$S3" --allowlist "$T/narrow.txt" --apply >/dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && [ "$(lst "$R3")" = "$L3" ] && ok "outside-thi-apply-tu-choi" || bad "outside-apply rc=$rc"

# 5. Lịch sử giả: 3 dry sạch nhưng lần mới nhất >24h → từ chối; 3 dry sạch ≤24h → apply được
R4="$T/r4"; mktree "$R4" r4; dc "$R4" "$T/s4x" >/dev/null 2>&1
TOT="$(kv "$T/s4x/report.txt" TOTAL_BYTES)"; CNT="$(kv "$T/s4x/report.txt" COUNT)"; RR="$(cd "$R4" && pwd)"; NOW=$(date +%s)
forge(){ mkdir -p "$1"; shift; : > "$T/fh"; for e in "$@"; do printf '%s\tdry\t%s\t7\t%s\t%s\t%s\t0\t1\n' "$e" "$RR" "$ALS" "$CNT" "$TOT" >> "$T/fh"; done; }
forge "$T/s4" $((NOW-259200)) $((NOW-172800)) $((NOW-108000)); cp "$T/fh" "$T/s4/history.tsv"; L4="$(lst "$R4")"
dc "$R4" "$T/s4" --apply >/dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && [ "$(lst "$R4")" = "$L4" ] && ok "dry-moi-nhat-qua-24h-thi-tu-choi" || bad "dry-cu rc=$rc"
forge "$T/s5" $((NOW-10800)) $((NOW-7200)) $((NOW-3600)); cp "$T/fh" "$T/s5/history.tsv"
dc "$R4" "$T/s5" --apply >/dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && [ ! -e "$R4/tmp/CAND_a.bin" ] && keeps "$R4" r4 && ok "lich-su-dung-dinh-dang-thi-apply" || bad "lich-su-hop-le rc=$rc"

# 6. Trần 5 GiB mỗi lần apply
R6="$T/r6"; S6="$T/s6"; mkf "$R6/tmp/CAND_huge.bin" 6442450944
for i in 1 2 3; do dc "$R6" "$S6" >/dev/null 2>&1; done
dc "$R6" "$S6" --apply >/dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && [ -f "$R6/tmp/CAND_huge.bin" ] && ok "qua-5GiB-thi-tu-choi" || bad "tran-5GiB rc=$rc"

# 7. Root là HOME hoặc nằm trong HOME/Library → apply từ chối
mkf "$T/home/Library/Caches/tmp/CAND_lib.bin" 1048576; mkf "$T/home/tmp/CAND_home.bin" 1048576
for r in "$T/home/Library/Caches" "$T/home"; do
  st="$T/s7-$(basename "$r")"; for i in 1 2 3; do dc "$r" "$st" >/dev/null 2>&1; done
  dc "$r" "$st" --apply >/dev/null 2>&1; rc=$?
  [ $rc -eq 2 ] || bad "root-$r-apply rc=$rc"
done
[ -f "$T/home/Library/Caches/tmp/CAND_lib.bin" ] && [ -f "$T/home/tmp/CAND_home.bin" ] && ok "khong-apply-tren-HOME/~/Library" || bad "XOA-TRONG-HOME/LIBRARY"

# 8. Helper tự kiểm lại từng dòng (báo cáo bị sửa tay vẫn không xoá bậy)
R9="$T/r9"; mktree "$R9" r9; mkf "$R9/tmp/CAND_ok2.bin" 1048576; mkdir -p "$T/s9"
{ for p in data/company/tmp/FORBID_company.bin sokinl-house/data/company/tmp/FORBID_company2.bin labs/vay-x/tmp/FORBID_vay.bin \
    skills/minimal-talking-head/tmp/FORBID_mth.bin out/render-cache/FORBID_x-master-9x16.mp4 out/KEEP_big.mp4 tmp/FRESH_new.bin \
    tmp/KEEP_lnkfile.bin tmp/KEEP_outlink/tmp/KEEP_out.bin ../outside-r9/tmp/KEEP_out.bin "$T/outside-r9/tmp/KEEP_abs.bin" tmp/CAND_ok2.bin; do
    printf 'CANDIDATE\t4096\t%s\n' "$p"; done; } > "$T/s9/crafted.txt"
to 60 node "$A" --root "$R9" --report "$T/s9/crafted.txt" --ledger "$T/s9/deleted.tsv" --min-age-days 7 --allowlist "$AL" > "$T/h1" 2>&1; rc=$?
[ $rc -eq 0 ] && [ ! -e "$R9/tmp/CAND_ok2.bin" ] && keeps "$R9" r9 && [ -f "$T/outside-r9/tmp/KEEP_abs.bin" ] \
  && [ "$(wc -l < "$T/s9/deleted.tsv" 2>/dev/null | tr -d ' ')" = 1 ] && ok "helper-chi-xoa-dong-hop-le" || { bad "helper rc=$rc"; tail -3 "$T/h1"; }
grep -qE 'FORBID_company|FORBID_vay' "$T/h1" && bad "helper-in-ten-file-RM" || ok "helper-khong-in-ten-file-RM"

# 9. Không có --report: báo cáo + lịch sử nằm ở <root>/.agents/state/disk-clean/
R10="$T/r10"; mkf "$R10/tmp/CAND_z.bin" 4096
to 60 env HOME="$T/home" DISK_CLEAN_BUSY_PATTERN="$NOBUSY" bash "$S" --root "$R10" >/dev/null 2>&1
[ -f "$R10/.agents/state/disk-clean/report.txt" ] && [ -f "$R10/.agents/state/disk-clean/history.tsv" ] && ok "mac-dinh-.agents/state/disk-clean" || bad "mac-dinh-sai-cho"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
