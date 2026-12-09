#!/usr/bin/env bash
# chep-vao-skill.sh: áp gói sửa skill 2 (lỗi nhỏ nhóm A + C của loi-nho-chua-sua.md) vào skills/minimal-talking-head.
# Soạn 05/12/2026. CHỈ chạy SAU khi anh duyệt cả gói (SKILL.md 3 dòng + Rule Book bổ sung long-ghep + bộ kiểm nhánh).
#
#   bash chep-vao-skill.sh <N = ddmm ngày chép> <ngày anh duyệt dd/mm/yyyy>
#   bash chep-vao-skill.sh --hoan-tac <N>      # trước commit; trả 3 file về bản sao lưu, chuyển bản đã áp ra gói, không xoá
#
# Cổng trước khi ghi: `patch --dry-run -F0` (khớp ngữ cảnh tuyệt đối, không fuzz; chịu được sửa ở chỗ khác của file).
# Mọi chốt DỪNG thoát ngay (exit 1). Không commit, không render, không mạng.
# Dừng trước khi ghi: tự trả khoá scope. Dừng sau khi đã ghi: giữ khoá, in lệnh hoàn tác.
set -euo pipefail
dung() { echo "DỪNG: $*" >&2; exit 1; }

WS="${WS:-/Users/luongthanhvanlong/VScode/Content Creater}"
S="$WS/skills/minimal-talking-head"
LG="$WS/work/2026-12-01-minimal-long-ghep"
G="$LG/team/goi-sua-skill-2"
SCOPE="skills/minimal-talking-head"
RB="skill_knowledge/Rule Book - bo sung long-ghep.md"
CK="checks/check-mth-long-ghep.py"
FILES=("SKILL.md" "$RB" "$CK")
HASH_P2=ce0cb08587915419; HASH_P3=81b85e7b2cf9a4db
sha16() { shasum -a 256 "$1" | cut -c1-16; }
cd "$WS"

if [ "${1:-}" = "--hoan-tac" ]; then
  [ $# -eq 2 ] && [[ "$2" =~ ^[0-9]{4}$ ]] || dung "dùng: bash chep-vao-skill.sh --hoan-tac <N=ddmm>"
  N="$2"; B="$G/sao-luu-$N"; export DSH_SESSION_ID="lg-goi2-$N"
  [ -f "$B/SHA-SAU.txt" ] || dung "không có $B/SHA-SAU.txt: lần chép $N chưa ghi xong hoặc không có; chưa đổi gì"
  # chỉ hoàn tác khi 3 file vẫn đúng bản đã áp (ai sửa thêm sau đó thì dừng, không đè)
  while IFS=$'\t' read -r h f; do
    [ "$(sha16 "$S/$f")" = "$h" ] || dung "$f đã đổi sau khi áp (sha khác SHA-SAU.txt): so tay với $B, chưa đổi gì"
  done <"$B/SHA-SAU.txt"
  for f in "${FILES[@]}"; do
    ten="$(basename "$f")"
    [ -f "$B/$ten" ] || dung "thiếu bản sao lưu $B/$ten"
    cp "$S/$f" "$G/huy-$N-$ten"
    cp "$B/$ten" "$S/$f"
    echo "đã trả $f về bản trước gói 2 (bản đã áp chuyển ra $G/huy-$N-$ten)"
  done
  bash tools/scope-claim.sh release "$SCOPE" || true
  git -C "$WS" status --porcelain -- "$SCOPE" | grep -v 'scripts/plan_words.txt' || true
  exit 0
fi

[ $# -eq 2 ] || dung "dùng: bash chep-vao-skill.sh <N=ddmm> <dd/mm/yyyy>"
N="$1"; NGAY="$2"
[[ "$N" =~ ^[0-9]{4}$ ]] || dung "N phải dạng ddmm"
[[ "$NGAY" =~ ^[0-9]{2}/[0-9]{2}/[0-9]{4}$ ]] || dung "ngày duyệt phải dạng dd/mm/yyyy"
P="$G/ban-sao/skill.patch"; PD="$G/da-ap-$N-skill.patch"; B="$G/sao-luu-$N"
export DSH_SESSION_ID="lg-goi2-$N"

DA_CLAIM=0; DA_GHI=0
ket_thuc() {
  rc=$?
  [ "$rc" -eq 0 ] && return
  if [ "$DA_GHI" -eq 1 ]; then
    echo "ĐÃ GHI vào skill. Khoá scope vẫn giữ (SID lg-goi2-$N). Hoàn tác: bash \"$G/chep-vao-skill.sh\" --hoan-tac $N" >&2
  elif [ "$DA_CLAIM" -eq 1 ]; then
    bash tools/scope-claim.sh release "$SCOPE" >/dev/null || true
    echo "Chưa ghi gì vào skill; đã trả khoá scope." >&2
  fi
}
trap ket_thuc EXIT

# A. trước khi ghi
[ -s "$P" ] || dung "thiếu $P"
for f in "${FILES[@]}"; do [ -s "$G/ban-sao/$f" ] || dung "thiếu bản sao $G/ban-sao/$f"; [ -s "$S/$f" ] || dung "thiếu file đích $S/$f"; done
[ -s "$G/tu-kiem.sh" ] || dung "thiếu $G/tu-kiem.sh"
bash tools/scope-claim.sh claim "$SCOPE" "gói sửa skill 2 nhánh lồng ghép" || dung "$SCOPE BỊ GIỮ"
DA_CLAIM=1
[ ! -e "$B" ] && [ ! -e "$PD" ] || dung "đã có $B hoặc $PD (đã chép rồi? muốn chép lại thì --hoan-tac trước, rồi đổi N)"
patch -p1 -F0 -N -s --dry-run -d "$WS" -i "$P" </dev/null || dung "patch --dry-run -F0 không sạch: file đích đã đổi đúng chỗ gói sửa (hoặc gói đã áp rồi), soạn lại patch"

# B. ghi (sao lưu trước, ra ngoài skill)
mkdir -p "$B"
for f in "${FILES[@]}"; do cp "$S/$f" "$B/$(basename "$f")"; done
DA_GHI=1
patch -p1 -F0 -N -s -d "$WS" -i "$P" </dev/null
sed -i '' "s|NGAY_DUYET|$NGAY|g" "$S/$RB"
for f in "${FILES[@]}"; do printf '%s\t%s\n' "$(sha16 "$S/$f")" "$f"; done >"$B/SHA-SAU.txt"
sed "s|NGAY_DUYET|$NGAY|g" "$P" >"$PD"

# C. kiểm sau khi ghi
# mọi hunk (đã điền ngày) có mặt đúng nguyên văn: gỡ ngược được không fuzz
patch -p1 -F0 -R -s --dry-run -d "$WS" -i "$PD" </dev/null || dung "patch -R --dry-run -F0 không sạch: file sau khi áp không đúng bản gói"
cmp -s "$G/ban-sao/$CK" "$S/$CK" || dung "bộ kiểm nhánh sau khi áp khác bản sao trong gói (file này không ai khác sửa)"
for f in SKILL.md "$RB"; do
  if sed "s|NGAY_DUYET|$NGAY|g" "$G/ban-sao/$f" | cmp -s - "$S/$f"; then echo "khớp bản sao: $f"; else echo "LƯU Ý: $f khác bản sao ở chỗ ngoài gói (file đích đã đổi từ lúc soạn; hunk vẫn khớp)"; fi
done
if grep -n 'NGAY_DUYET' "$S/$RB" "$S/SKILL.md"; then dung "còn chỗ chưa điền ngày duyệt"; fi
if find "$S" -maxdepth 3 \( -name '*.orig' -o -name '*.rej' \) | grep .; then dung "patch để lại .orig/.rej"; fi
[ "$(sha16 "$S/checks/check-mth-p2.py")" = "$HASH_P2" ] || dung "check-mth-p2.py đã đổi"
[ "$(sha16 "$S/checks/check-mth-p3.py")" = "$HASH_P3" ] || dung "check-mth-p3.py đã đổi"
r1=$(cd "$S" && python3 -X utf8 checks/check-mth-p2.py --job luot1-ban-giao --sau-d2 --nen-sang-theo-anh | tail -1) || true
[ "$r1" = "TỔNG 14/14" ] || dung "job luồng 1 luot1-ban-giao không còn 14/14: '$r1'"
r2=$(python3 -I "$S/$CK" ti-le --plan "$LG/remotion/src/longghep_v3/plan.json" --fst 8,10,15,18,20,26,37,45 --fs 12 --cong | tail -1) || true
[ "$r2" = "TONG ti-le 7/7" ] || dung "bộ kiểm nhánh trên bài thử 1 không ra 7/7: '$r2'"
T="$LG/thu2/work"
r3=$(python3 -I "$S/$CK" ti-le --planning "$T/planning_document.md" --cong | tail -1) || true
[ "$r3" = "TONG ti-le 7/7" ] || dung "bộ kiểm nhánh trên bài thử 2 không ra 7/7: '$r3'"
python3 -I "$S/$CK" cat-thang --plan "$T/p3/plan.json" --planning "$T/planning_document.md" | grep -q '^PASS LG-L12 ' || dung "LG-L12 trên bài thử 2 không PASS"
r4=$(bash "$G/tu-kiem.sh" "$B/check-mth-long-ghep.py" "$S/$CK" | tail -1) || true
[ "$r4" = "TU-KIEM 20/20" ] || dung "ca tự kiểm (cũ = bản sao lưu, mới = skill) không ra 20/20: '$r4'"
bash "$WS/tools/giong-check.sh" "$S/$RB" || dung "giong-check Rule Book bổ sung"

git -C "$WS" diff --stat -- "$SCOPE"
bash tools/scope-claim.sh release "$SCOPE"
echo "XONG chép gói 2 ($N, anh duyệt $NGAY). Chưa commit: chờ anh xem diff, commit theo đường dẫn (README)."
