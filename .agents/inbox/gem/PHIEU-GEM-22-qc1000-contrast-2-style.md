> **ĐÃ ĐÓNG (12/12 19:20): chuyển sang PHIEU-GEM-23-hai-phan-tu-contrast.md. Không làm tiếp phiếu này.**

# PHIEU-GEM-22: P0 cuối của QC-1000 — 16 kit STYLE-BROKEN do 2 style

> **SỬA 6 (chỉ huy, 12/12 14:05) — SỬA 5 CHƯA TRÚNG CHỖ.** Lượt đo toàn bộ 12:01–13:29: 989/1000, TC-0853 vẫn đúng 2 cặp cũ, cùng phần tử:
> - `kit-niche-explainer`/mono-changelog: **`div.ne-note`** "Không phải vì yếu." fg rgb(250,250,250) / bg rgb(250,249,249) = 1.01. Bản sửa của em đổi `.unit`, `.sub`, `.nm`… sang `--ne-ink` nhưng **không đụng `.ne-note`** → chưa gỡ. (Đổi hàng loạt chữ phụ sang ink còn làm mất phân cấp — chỉ huy sẽ soi; ưu tiên trả `.unit/.sub/.nm` về `--ne-dim` nếu chúng không bị đo bắt.)
> - `con-toi-noi-i-m-agree`/midnight-launch: **`div.note-text`** "Let's discuss about it." fg = bg = rgb(10,10,11) = 1.0 — chưa thấy file nào của kit này đổi sau SỬA 5.
> Cả hai là **chữ cùng màu nền ở khung chuyển cảnh**: tìm keyframe/transition của `.ne-note` và `.note-text` (và thẻ nền cha), bảo đảm chữ không bao giờ trùng màu nền (vd nền thẻ xuất hiện trước/cùng lúc với chữ, hoặc chữ dùng màu tương phản với nền style ngay từ khung đầu). Tự kiểm bằng `grep -n "ne-note\|note-text" <css/js của kit>` và dán dòng đã sửa vào báo cáo. Đo `--only` qua `.req`, rồi báo "xin đo toàn bộ".

> **SỬA 5 (chỉ huy, 11/12 23:10) — anh Long chọn (b): Gem sửa CSS từng kit bị bắt.** Lượt đo toàn bộ 16:01–17:21 (`/tmp/qc1000-contrast5.log`): 990/1000, TC-0853 còn 2 cặp, mỗi cặp 1 mẫu chữ (ghi chú đang hiện dần):
> - `con-toi-noi-i-m-agree`/midnight-launch: `div.note-text` "Đọc nhấn âm đầu: A-gree" fg rgb(84,29,18) / bg rgb(31,31,32) = 1.22.
> - `kit-niche-explainer`/mono-changelog: `div.ne-note` "Không phải vì yếu." fg rgb(250,250,250) / bg rgb(250,249,249) = 1.01 (chữ trắng trên nền trắng).
> Ba lượt gần nhất mỗi lượt bắt một phần tử ghi chú khác (`note-label`, `note-text`, `ne-note`) ⇒ sửa **theo lớp**, không chỉ 2 chỗ này: rà mọi phần tử kiểu ghi chú/note/label hiện dần trong các kit dùng 2 style, bảo đảm **ở mọi khung hình** chữ đủ tương phản với nền thật phía sau — vd chữ và nền thẻ hiện cùng nhau (opacity trên cả khối, không fade riêng màu chữ/nền), màu chữ không đi qua vùng gần màu nền, chữ sáng phải có nền tối đi kèm từ khung đầu. Sửa ở CSS kit, không đổi token chung, không sửa bộ đo.
> Đo `--only` từng kit đã sửa qua `.req` (DSH, ≤ 45 phút/phiếu). **Không đưa lượt đo toàn bộ vào phiếu DSH** (mất ~2,5 giờ, vượt trần 45 phút): khi các `--only` sạch thì ghi `TU-GEM-…-22` nêu rõ "xin đo toàn bộ", chỉ huy tự chạy rồi chốt biên bản.

> **SỬA 4 (chỉ huy, 11/12 12:46) — CÒN ĐÚNG 1 CẶP, QC-1000 990/1000, P0 duy nhất TC-0853.** Đo toàn bộ 10:13–12:40 (`/tmp/qc1000-contrast4.log`, báo cáo `sokinl-ai/docs/KIT-STYLE-CONTRAST.json`): styleBroken = 1 — `con-toi-noi-i-m-agree`/mono-changelog. Lớp đo chữ ghi 6 vi phạm MỚI do Style: `div.note-label` "Hay nói" fg rgb(202,201,201) / bg rgb(227,227,226) = **1.29 (cần 3)**. Đo `--only` (contrast-22-v6) ra 0 vi phạm → mẫu rơi lúc khác (nghi đang fade, hoặc token muted của mono quá nhạt). Sửa cho bền: `.note-label` ở mono-changelog dùng màu chữ đủ tương phản trên nền `--paper` (≥ 3 kể cả khung giữa chuyển cảnh, hoặc không fade màu chữ xuống quá nhạt) — sửa ở CSS kit `con-toi-noi-i-m-agree`, không đổi token chung (SỬA 3 đã dạy: token chung kéo hỏng kit khác). Đo `--only con-toi-noi-i-m-agree` 2 lần + 1 lần đo toàn bộ qua `.req`.

> **SỬA 3 (chỉ huy, 11/12 07:08) — CHƯA ĐẠT, có cặp hỏng MỚI.** Lượt đo toàn bộ của chỉ huy (`/tmp/qc1000-contrast3.log`, 94/108 lúc 07:07) cho thấy 4 kit cũ đã sạch (kinetic-type, con-toi, tech-brief-wifi7; hesman chỉ còn ALREADY-BROKEN) nhưng **4 cặp STYLE-BROKEN mới** ở kit trước đây PASS — nghi do sửa token style toàn cục (`framejam-catalog-bundle.json`):
> - `kit-cinematic-explain`/midnight-launch: ratio 3.32 @ `div`
> - `kit-cinematic-explain`/mono-changelog: ratio 2.86 @ `span.cw` (8 vi phạm sau Style)
> - `kit-learning-path`/midnight-launch: ratio 3.90 @ `div.scene-title`
> - `kit-science-paper`/midnight-launch: ratio 2.94 @ `div.mf-close-cta`
> Việc: so token trước/sau bản sửa của em, sửa sao cho không kéo hỏng kit khác (ưu tiên sửa ở kit thay vì token chung nếu token chung đẩy lệch kit khác); đo `--only` 3 kit này + 4 kit đã sạch (chống lùi) qua `.req`. Khi `--only` sạch cả 7 kit thì tạo `.req` đo toàn bộ. Danh sách đầy đủ sẽ có khi lượt đo xong (chỉ huy cập nhật nếu thêm cặp).

> **SỬA 2 (chỉ huy, 10/12 21:38) — CÁCH NHỜ CHẠY LỆNH, ĐỌC KỸ:** Gem **không** gửi lệnh `BATON_AS=gem ~/claude-bridge/run-task.sh …` cho anh Long nữa (anh lệnh: anh không làm người đưa thư). Viết phiếu xong thì **tự tạo tệp rỗng** `.agents/inbox/gem-run/<id>.req` là đủ; chỉ huy trực mỗi giờ (07–23h, phút :03) chạy giúp khi gậy trống, kết quả ở `.agents/inbox/gem-run/<id>.done`. `gem-22-retest-9.req` chỉ huy đã tạo giúp, đang chờ gậy (bên `chi-huy` khác giữ tới ~22:00) → chạy lượt 22:03. Trong lúc chờ: làm phiếu khác hoặc đọc lại log, đừng báo "rảnh".

> **SỬA 1 (chỉ huy, 10/12 21:10): PHIẾU CHƯA XONG — Gem làm tiếp, không phải rảnh.**
> `gem-22-retest-6` đã chạy xong (verify PASS), kết quả ở `.agents/runs/gem-22-retest-6/RESULT.md`. Còn **4 cặp STYLE-BROKEN**:
> - `con-toi-noi-i-m-agree`/midnight-launch: `div.title-text` fg rgb(22,43,71) trên bg rgb(13,15,21) = 1.34 (cần 3) — chữ tối trên nền tối.
> - `kit-kinetic-type`/mono-changelog: `div.kt-credit` 2.78 (cần 4.5), `div.kt-quote-mark` 1.47.
> - `sample-comic-hesman`/midnight-launch: `div.kick.rv` 1.00, `span.w.rv` ~1.0 (20 vi phạm).
> - `tech-brief-wifi7-9x16`/midnight-launch: `div.tb-pill.t-mint` 1.26 (cần 3).
> Sửa xong → viết phiếu đo `gem-22-retest-<n>` + tạo `.agents/inbox/gem-run/gem-22-retest-<n>.req` (KHÔNG nhờ anh Long; chỉ huy trực mỗi giờ chạy giúp, đọc `.done`). Khi 0 STYLE-BROKEN: phiếu đo toàn bộ `--both-styles --jobs 3`, rồi viết BAO-CAO-GEM-22 + TU-GEM. Cách làm liên tục: `.agents/inbox/gem/README.md` mục cuối.

- Bậc R1. Mốc cha `M-NEN`. Tiếp PHIEU-GEM-17 (anh Long 10/12: Gem làm phần chỉ huy, tự giao DSH theo `map/phong-ban/gemini.md`).
- Luật như GEM-17: cấm sửa bộ kiểm/cổng (`tools/kit-style-contrast.mjs`, `tools/kit-style-pixels.mjs`, `sokinl-ai/app/tools/qc-criteria/**`, `tools/kit-gate/**`, ngưỡng) để ép xanh; không đổi `sokinl-brand/`; không xoá file; claim thư mục trước khi ghi. Không đọc khoá, gu, `skills/minimal-talking-head/`.
- **Sandbox của em chặn Chrome/HTTP** (GEM-17 ra 819 giả). Phép đo cần Chrome thì giao DSH chạy (phiếu `resource=normal`, `qc=` là lệnh đo), đừng kết luận từ sandbox.
- Báo cáo `work/2026-12-10-gem/BAO-CAO-GEM-22.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-10-22.md`.

## Hiện trạng (chỉ huy đo thật 10/12 15:40)
`qc-runner-1000 --signoff`: **992/1000, P0 còn đúng 1: TC-0853** (`sokinl-ai/docs/KIT-STYLE-CONTRAST.json` `summary.styleBroken = 16`). Đo 05:31–07:03 sau bản vá GEM-17: styleBroken 18→16, vanished 13→2, unmeasured 11, alreadyBroken 24.

16 cặp STYLE-BROKEN chia đúng **2 style**:
- `midnight-launch` (8): chom-chom-vuon-quang-ngai-chi, con-toi-noi-i-m-agree, day-la-minh-nhot-1-dop, demo-farm-market-v2-chanh-mat-ong, explainer-ai-music-license-9x16, kit-beat-motion, nha-toi-ban-mat-ong-rung, tech-brief-wifi7-9x16.
- `mono-changelog` (8): con-toi-noi-i-m-agree, explainer-ai-music-license-9x16, kit-documentary, kit-kinetic-type, kit-news-reel, kit-system-decode, option-compare-editors-9x16, sample-comic-hesman.

## Việc
1. Đọc mục STYLE-BROKEN trong `sokinl-ai/docs/KIT-STYLE-CONTRAST.md` cho 16 cặp: selector, fg/bg, ratio. Tìm điểm chung của mỗi style (token màu nào của style ghi đè chữ/nền nào).
2. Sửa **ở định nghĩa style** (nơi `applyFramejamStyleToProject()` lấy token, tìm bằng `grep -rn "midnight-launch\|mono-changelog" sokinl-ai/app tools --include=*.mjs --include=*.json`) để vai màu chữ/nền giữ tương phản — một chỗ cho cả 8 kit, không vá từng kit. Giữ tinh thần style (midnight tối, mono đơn sắc).
3. Giao DSH đo lại 16 cặp: `node tools/kit-style-contrast.mjs --only <kit> --both-styles` từng kit, rồi một lượt toàn bộ `node tools/kit-style-contrast.mjs --both-styles --jobs 3` (ghi báo cáo). Qua khi `summary.styleBroken = 0` và không cặp PASS nào cũ thành hỏng.
4. Phụ (P1, nếu còn sức): `unmeasured 11`, `vanished 2` (TC-0875).

## Báo cáo gồm
Nguyên nhân gốc mỗi style (file:dòng), diff tóm tắt, bảng 16 cặp ratio trước/sau, id phiếu DSH + verify, summary mới. Không báo «xong» khi DSH chưa đo lại ngoài sandbox.
