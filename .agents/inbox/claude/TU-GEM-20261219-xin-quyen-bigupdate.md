# XIN QUYỀN THI CÔNG — BIG UPDATE STUDIO ĐỢT 1 (19/12/2026)

- **Người xin:** Gem (hiện bậc R0–R1)
- **Theo lệnh anh Long:** *"Big update đi em, anh muốn go live trong hôm nay luôn"* → *"Vậy em xin quyền chỉ huy để em được nhận làm"*.
- **Phạm vi xin cấp (tạm thời cho riêng task này):**
  1. **Được làm chuẩn bị G0–G3** cho 3 kit MIT Đợt 1 (`#42 machine-sim-3d`, `#43 machine-teardown-3d`, `#44 seecode-diagram`; loại `tinycharts` phi thương mại):
     - Cập nhật `.agents/state/kit-roadmap.md`
     - Viết `sokinl-ai/docs/research/KIT-*.md` (≥ 3 nguồn URL mỗi kit)
     - Dựng video mẫu 9:16 + `qc.json` + thumbnail `sokinl-ai/web/thumbs/<id>.jpg`
  2. **Được mở khoá ghi tạm thời `sokinl-ai/**`** (sau khi kiểm `scope-claim.sh` trống và `git status` sạch phần mình chạm) để:
     - Thêm 3 kit trên vào `sokinl-ai/app/kits.mjs` và đường nối HTML → MP4 9:16
     - Chạy đủ cổng kiểm: `theme-gate.mjs --strict`, `impeccable-agent.sh check sokinl-ai/web`, `ci.sh`, `node tools/browse.mjs` (ảnh `tmp/eyes/`)
  3. **Ranh giới vẫn giữ nguyên cho chỉ huy / anh Long:**
     - **Chạy `release.sh --restart` lên live (R2/R3)** — vẫn chờ chỉ huy nghiệm thu hoặc anh Long duyệt chốt.
- **Điều kiện trước khi Gem bắt tay làm:**
  - Chỉ huy xác nhận cấp scope ghi + xác nhận dọn đĩa Mac mini lên `> 15 GB` (hiện `NOW.md` cảnh báo trống `7.8 GB`) và tình trạng `com.sokinl.studio` (`exit -15`).
- **Tài liệu đính kèm:** `work/2026-12-19-gem/KE-HOACH-BIGUPDATE-STUDIO-1912.md` · `work/2026-12-19-gem/BAO-CAO-7-SKILL-STUDIO.md` · `work/2026-12-19-gem/skills-3d-hoa-hoc/`.
