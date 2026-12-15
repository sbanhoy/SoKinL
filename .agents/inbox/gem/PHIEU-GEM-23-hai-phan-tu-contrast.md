# PHIEU-GEM-23: sửa đúng 2 phần tử chữ còn hỏng contrast (P0 cuối của QC-1000)

> Phiếu này **thay thế PHIEU-GEM-22** (đóng 22 lại, không đọc các SỬA 2–6 nữa). Một mục tiêu, hai phần tử.

- Bậc R1. Mốc cha `M-NEN`. Anh Long giao lại cho Gem 12/12.
- Chỉ sửa CSS/JS của **2 kit** dưới đây. Cấm: token chung (`sokinl-ai/app/tools/framejam-catalog-bundle.json`), bộ đo, ngưỡng, `qc-criteria`, brand. Không xoá file.
- Báo cáo `work/2026-12-12-gem/BAO-CAO-GEM-23.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-12-23.md`.

## Vì sao 2 lượt trước trượt (đọc kỹ)
1. Đo `--only` từng kit **luôn sạch** kể cả khi lỗi còn — lỗi chỉ lộ ở lượt đo toàn bộ (mẫu rơi đúng khung chuyển cảnh). Vì vậy **`--only` PASS KHÔNG phải bằng chứng đã sửa**. Đừng báo xong chỉ dựa vào nó.
2. SỬA 5 em đổi hàng loạt `.unit/.sub/.nm…` sang `--ne-ink` nhưng **không đụng đúng `.ne-note`**; kit `con-toi` thì không đổi file nào.

## Hai phần tử (số đo thật, lượt toàn bộ 12/12 12:01–13:29, `sokinl-ai/docs/KIT-STYLE-CONTRAST.json`)
| # | Kit / style | Phần tử | Chữ mẫu | fg | bg | ratio | cần |
|---|---|---|---|---|---|---|---|
| A | `kit-niche-explainer` / `mono-changelog` | `div.ne-note` | "Không phải vì yếu." | rgb(250,250,250) | rgb(250,249,249) | 1.01 | ≥ 3 (chữ lớn 36px/600) |
| B | `con-toi-noi-i-m-agree` / `midnight-launch` | `div.note-text` | "Let's discuss about it." | rgb(10,10,11) | rgb(10,10,11) | 1.00 | ≥ 3 |

Gợi ý điều tra: A — `kits/kit-niche-explainer/niche-explainer.css:95` `.ne-note { color: var(--ne-ink) }`, `--ne-ink: var(--ink, #1d2329)` (dòng 6): dưới mono-changelog `--ink` thành sáng trong khi nền sau `.ne-note` cũng sáng → tìm nền thật phía sau và vai màu sai. B — `note-text` có thể sinh trong JS/HTML của project `con-toi-noi-i-m-agree/` (grep `note-text` toàn thư mục, kể cả `index.html`, `scenes/`, `runtime/`, `data/`); fg = bg ⇒ chữ và nền cùng lấy một biến, hoặc chữ hiện trước nền.

## Việc
1. Tìm đúng chỗ khai màu chữ VÀ nền của từng phần tử (cả keyframe/transition, cả khi style áp).
2. Sửa tối thiểu để ở **mọi trạng thái** (đầu, giữa, cuối chuyển cảnh; cả 2 style) chữ tương phản ≥ 3 với nền ngay sau nó.
3. **Trả `.unit`, `.sub`, `.nm`… của niche-explainer về `--ne-dim` như cũ** (bản SỬA 5 làm mất phân cấp), trừ chỗ nào bộ đo từng bắt — ghi rõ.

## Điều kiện đạt Gem tự kiểm được trong sandbox (bắt buộc dán vào báo cáo)
- `git diff` (hoặc trước/sau) đúng các dòng khai `.ne-note` và `note-text`.
- Bảng tính tay/bằng `node` (không cần Chrome): với mỗi style, giá trị token thật (đọc từ `framejam-catalog-bundle.json` + CSS kit) của **màu chữ** và **màu nền ngay sau** phần tử ở từng trạng thái, và tỉ lệ WCAG ≥ 3. Thiếu bảng này = chưa xong.
- Sau đó tạo `.agents/inbox/gem-run/gem-23-only.req` (phiếu đo `--only` 2 kit) cho chắc không lùi, rồi ghi TU-GEM "xin đo toàn bộ". Chỉ huy chạy lượt đo toàn bộ (~2,5 giờ) — đó mới là phán quyết.
