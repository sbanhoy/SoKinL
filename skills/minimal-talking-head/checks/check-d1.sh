#!/bin/bash
# Cổng D1 (anh Long duyệt 08/12/2026): không render khi anh chưa chọn màu/preset cho CHÍNH video này.
# Lý do: test ngẫu nhiên 08/12, Opus tự lấy look Kin 2 v7 (anh duyệt riêng cho Kin 2) cho video khác, bỏ D1.
# Dùng: check-d1.sh <thư mục job J>  → 0 = qua, 2 = chặn.
# Qua khi J/work/look.md (hoặc J/look.md) có dòng:  D1: anh Long chọn <bộ màu/preset> <ngày>/<tháng>
# Dòng này CHỈ ghi sau khi anh trả lời chọn trong chat (chép nguyên văn lời anh vào dòng kế). Agent tự ghi thay anh = gian lận (AGENTS §5).
J="${1:?cần thư mục job}"
J="${J%/}"
for f in "$J/work/look.md" "$J/look.md"; do
  if [ -f "$f" ] && grep -Eq '^D1: anh Long chọn .+ [0-9]{1,2}/[0-9]{1,2}' "$f"; then
    echo "D1 QUA: $(grep -Em1 '^D1: anh Long chọn' "$f")"
    # L7 (anh Long 17/12/2026): theme hợp thể loại. Cảnh báo, chưa chặn (mức tin 1 video).
    grep -Eq '^the_loai: .+' "$f" && grep -Eq '^cam_giac_preset: .+' "$f" \
      || echo "D1 CẢNH BÁO L7: $f thiếu dòng «the_loai: …» hoặc «cam_giac_preset: …» (skill_knowledge/nhan-xet-tham-my-anh-long.md L7)." >&2
    exit 0
  fi
done
echo "D1 CHẶN: $J chưa có dòng «D1: anh Long chọn <bộ màu> <ngày>/<tháng>» trong work/look.md." >&2
echo "→ Làm bảng D1 (2–3 phương án màu trên khung THẬT của video này), gửi anh, chờ anh chọn. Look của video khác KHÔNG phải mặc định." >&2
exit 2
