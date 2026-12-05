#!/usr/bin/env bash
# tu-kiem.sh: ca tự kiểm cho bộ kiểm nhánh check-mth-long-ghep.py (gói sửa skill 2, soạn 05/12/2026).
# Dựng bản kế hoạch / plan.json / manifest GIẢ rất nhỏ trong thư mục tạm, chạy bản CŨ (skill HEAD) và bản MỚI (ban-sao/),
# so mã thoát với kỳ vọng. Mỗi lỗi (mục 7, 12, 13) có: ca xấu (cũ PASS = lọt, mới FAIL = bắt được) + ca tốt (cả hai PASS).
# Mục 1 (LG-R0 đọc dòng Nhánh:) đã sửa ở ea71eee: giữ 1 ca để bản mới không làm hỏng.
#
#   bash tu-kiem.sh [bộ-kiểm-cũ] [bộ-kiểm-mới]      # mặc định: skill HEAD và ban-sao/checks/
# Chỉ đọc + ghi thư mục tạm (tự xoá). Không render, không mạng. In "TU-KIEM d/n", thoát 1 nếu có ca lệch kỳ vọng.
set -euo pipefail
G="$(cd "$(dirname "$0")" && pwd)"
WS="${WS:-$(cd "$G/../../../.." && pwd)}"
CU="${1:-$WS/skills/minimal-talking-head/checks/check-mth-long-ghep.py}"
MOI="${2:-$G/ban-sao/checks/check-mth-long-ghep.py}"
[ -f "$CU" ] && [ -f "$MOI" ] || { echo "thiếu bộ kiểm: $CU | $MOI" >&2; exit 2; }
D="$(mktemp -d /tmp/lg-tukiem.XXXXXX)"; trap 'rm -rf "$D"' EXIT

dat=0; tong=0
# ky_vong <tên ca> <exit mong đợi: 0 = PASS, 1 = FAIL, 2 = lệnh không có> <bộ kiểm> <tham số...>
ky_vong() {
  local ten="$1" mong="$2" ck="$3"; shift 3
  local rc=0; python3 -I "$ck" "$@" >"$D/out.txt" 2>&1 || rc=$?
  tong=$((tong + 1))
  local nhan; nhan=$([ "$ck" = "$CU" ] && echo "CŨ " || echo "MỚI")
  if [ "$rc" = "$mong" ]; then dat=$((dat + 1)); echo "ĐÚNG $nhan $ten: exit $rc"
  else echo "LỆCH $nhan $ten: exit $rc, mong $mong"; sed 's/^/    /' "$D/out.txt" | grep -E "FAIL|PASS|TONG|error|invalid" | head -8; fi
}

# bản kế hoạch giả: $1 = file, $2 = có dòng Nhánh (1/0), các tham số sau: "mã|t0|t1|bố cục"
lap_planning() {
  local f="$1" nh="$2"; shift 2
  { echo "# Bản kế hoạch giả (tu-kiem)"; [ "$nh" = 1 ] && echo "Nhánh: minimal-long-ghep"; echo
    echo "| # | t0 | t1 | Người | Lời | Mã | Chữ | Bố cục | Chuyển động | Asset | Lý do | Mẫu | Duyệt |"
    echo "|---|---|---|---|---|---|---|---|---|---|---|---|---|"
    local i=0 r ma t0 t1 bc
    for r in "$@"; do i=$((i + 1)); IFS='|' read -r ma t0 t1 bc <<<"$r"
      printf '| %02d | %s | %s | long | lời | %s | chữ | %s | cắt | – | lý do | – | [ ] |\n' "$i" "$t0" "$t1" "$ma" "$bc"; done
    echo; echo "Ghi chú sau bảng."; } >"$f"
}

echo "== Mục 13: ô Bố cục ghi \"FS không thẻ người nói\" (cảnh FS 4,0 s, trượt LG-L1 ≤ 3,0 s)"
lap_planning "$D/p13_xau.md" 1 "BODY|0,00|3,00|khung 100%" "FS2|3,00|7,00|FS không thẻ người nói · nền sáng" \
  "BODY|7,00|12,00|khung 100%" "FS2|12,00|16,00|**FS-T** · thẻ người nói · nền sáng" "BODY|16,00|40,00|khung 100%"
lap_planning "$D/p13_tot.md" 1 "BODY|0,00|3,00|khung 100%" "FS2|3,00|5,00|FS không thẻ người nói · nền sáng" \
  "BODY|5,00|12,00|khung 100%" "FS2|12,00|16,00|**FS-T** · thẻ người nói · nền sáng" "BODY|16,00|40,00|khung 100%"
ky_vong "13 xấu: FS phủ định bị tính FS-T, LG-L1 lọt" 0 "$CU"  ti-le --planning "$D/p13_xau.md" --cong
ky_vong "13 xấu: FS phủ định là FS, LG-L1 bắt"        1 "$MOI" ti-le --planning "$D/p13_xau.md" --cong
ky_vong "13 tốt: FS 2,0 s"                            0 "$CU"  ti-le --planning "$D/p13_tot.md" --cong
ky_vong "13 tốt: FS 2,0 s"                            0 "$MOI" ti-le --planning "$D/p13_tot.md" --cong
if { python3 -I "$MOI" ti-le --planning "$D/p13_xau.md" --cong || true; } | grep -q "^FAIL LG-L1 "; then dat=$((dat + 1)); echo "ĐÚNG MỚI 13 xấu: dòng trượt là LG-L1"; else echo "LỆCH MỚI 13 xấu: không thấy FAIL LG-L1"; fi; tong=$((tong + 1))

echo "== Mục 12: chuỗi FS-T, FS, FS-T, FS không có A-roll xen (4 cảnh, 5,0 s, không vượt LG-K5 6,0 s)"
lap_planning "$D/p12_xau.md" 1 "BODY|0,00|10,00|khung 100%" "FS2|10,00|11,50|thẻ người nói" "FS1|11,50|12,50|nền sáng" \
  "FS3|12,50|14,00|thẻ người nói" "FS1|14,00|15,00|nền sáng" "BODY|15,00|40,00|khung 100%"
lap_planning "$D/p12_tot.md" 1 "BODY|0,00|10,00|khung 100%" "FS2|10,00|13,00|thẻ người nói" "FS1|13,00|14,50|nền sáng" \
  "BODY|14,50|40,00|khung 100%"
ky_vong "12 xấu: đếm FS-T kề nhau, 4 cảnh lọt"        0 "$CU"  ti-le --planning "$D/p12_xau.md" --cong
ky_vong "12 xấu: đếm mọi cảnh không phải A, bắt"      1 "$MOI" ti-le --planning "$D/p12_xau.md" --cong
ky_vong "12 tốt: chuỗi 2 cảnh"                        0 "$CU"  ti-le --planning "$D/p12_tot.md" --cong
ky_vong "12 tốt: chuỗi 2 cảnh"                        0 "$MOI" ti-le --planning "$D/p12_tot.md" --cong
if { python3 -I "$MOI" ti-le --planning "$D/p12_xau.md" --cong || true; } | grep -q "^FAIL LG-L6b .*: 4$"; then dat=$((dat + 1)); echo "ĐÚNG MỚI 12 xấu: FAIL LG-L6b đếm 4"; else echo "LỆCH MỚI 12 xấu: không thấy FAIL LG-L6b 4"; fi; tong=$((tong + 1))

echo "== Mục 7: nhát FS-T → A-roll khai transitionIn \"blur\" (luật 12, hai chiều cắt thẳng)"
cat >"$D/mk.py" <<'PY'
import json, sys
tr = sys.argv[2].split(",")
codes = ["BODY", "FS2", "BODY", "FS3", "BODY"]
lens = [90, 120, 90, 120, 300]
sc, f = [], 0
for i, (c, n, t) in enumerate(zip(codes, lens, tr)):
    sc.append({"n": i + 1, "id": "s%02d" % (i + 1), "code": c, "from": f, "dur": n, "transitionIn": t, "blocks": []})
    f += n
if sys.argv[3] == "plan":
    json.dump({"fps": 30, "scenes": sc}, open(sys.argv[1], "w"))
else:  # dạng scene_manifest: không có n, durationInFrames
    json.dump({"scenes": [{"id": s["id"], "code": s["code"], "from": s["from"], "durationInFrames": s["dur"],
                           "transitionIn": s["transitionIn"]} for s in sc], "text_layers": []}, open(sys.argv[1], "w"))
PY
python3 -I "$D/mk.py" "$D/plan_xau.json" cut,cut,blur,cut,cut plan
python3 -I "$D/mk.py" "$D/plan_tot.json" cut,cut,cut,cut,cut plan
python3 -I "$D/mk.py" "$D/man_xau.json" cut,cut,cut,cut,blur manifest
python3 -I "$D/mk.py" "$D/man_tot.json" cut,cut,cut,cut,cut manifest
ky_vong "7 xấu: ti-le không đọc transitionIn, lọt"    0 "$CU"  ti-le --plan "$D/plan_xau.json" --fst 2,4 --cong
ky_vong "7 xấu: bản cũ không có cổng cat-thang"       2 "$CU"  cat-thang --plan "$D/plan_xau.json" --fst 2,4
ky_vong "7 xấu: plan, nhát FS-T→A nhoè, bắt"          1 "$MOI" cat-thang --plan "$D/plan_xau.json" --fst 2,4
ky_vong "7 xấu: manifest, nhát FS-T→A nhoè, bắt"      1 "$MOI" cat-thang --manifest "$D/man_xau.json" --fst 2,4
ky_vong "7 tốt: plan, mọi nhát cut"                   0 "$MOI" cat-thang --plan "$D/plan_tot.json" --fst 2,4
ky_vong "7 tốt: manifest, mọi nhát cut"               0 "$MOI" cat-thang --manifest "$D/man_tot.json" --fst 2,4
ky_vong "7 biên: không có FS-T nào thì FAIL"          1 "$MOI" cat-thang --plan "$D/plan_tot.json"
lap_planning "$D/p7.md" 1 "BODY|0,00|3,00|khung 100%" "FS2|3,00|7,00|thẻ người nói" "BODY|7,00|10,00|khung 100%" \
  "FS3|10,00|14,00|thẻ người nói" "BODY|14,00|24,00|khung 100%"
ky_vong "7 xấu: FS-T lấy từ --planning, bắt"          1 "$MOI" cat-thang --plan "$D/plan_xau.json" --planning "$D/p7.md"

echo "== Mục 1 (đã sửa ở ea71eee, giữ không hỏng): thiếu dòng Nhánh: thì LG-R0 FAIL"
lap_planning "$D/p1.md" 0 "BODY|0,00|10,00|khung 100%" "FS2|10,00|14,00|thẻ người nói" "BODY|14,00|40,00|khung 100%"
ky_vong "1: không khai nhánh"                         1 "$CU"  ti-le --planning "$D/p1.md" --cong
ky_vong "1: không khai nhánh"                         1 "$MOI" ti-le --planning "$D/p1.md" --cong

echo "TU-KIEM $dat/$tong"
[ "$dat" = "$tong" ]
