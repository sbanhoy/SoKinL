# Task: F0 v4c — dựng v4 bằng brand v1.1, CHIA MODULE + subagent

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=80
risk=low
approved_by=anh Long (chat 14/11/2026: "làm v4c đi em, DSH cũng biết chia team, subagent đó nhé, hãy tận dụng sức mạnh này")
approved_at=2026-11-14T21:00+07:00
resource=heavy
subagents=yes
write_scope=work/2026-11-14-f0-footage/v4/**
write_scope=work/2026-11-14-f0-footage/out/f0.v4-effects.mp4
write_scope=work/2026-11-14-f0-footage/out/f0.v4-effects-draft.mp4
write_scope=work/2026-11-14-f0-footage/out/v4-base.mp4
write_scope=work/2026-11-14-f0-footage/out/v4-layout.json
write_scope=work/2026-11-14-f0-footage/qc/**
write_scope=work/2026-11-14-f0-footage/RESULT-v4.md
write_scope=.agents/runs/f0-v4c/**
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-f0-v2.py work/2026-11-14-f0-footage v4
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-f0-v4.py work/2026-11-14-f0-footage /Users/luongthanhvanlong/VScode/Content\ Creater
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-price-card.py work/2026-11-14-f0-footage/v4/assets/claude-pro-card.png '$20 if billed monthly'
qc=test -f work/2026-11-14-f0-footage/qc/sheet-v4.jpg
-->

## Hai lần trước hỏng vì sao (đọc kỹ)
1. `f0-v4`: một phiên làm cả grade + matte + render → hết giờ.
2. `f0-v4b`: ghi cả `render.py` vài trăm dòng trong **1 lệnh ghi** → vượt giới hạn độ dài đầu ra, lệnh ghi bị cắt, phiên chết. Còn chạy lại grade dù đã dặn không.
→ **Luật cứng lần này:** mỗi file `.py` ≤ 200 dòng (bộ kiểm chặn > 260); mỗi lệnh ghi chỉ 1 file; **KHÔNG chạy lại** `grade.py`/`matte-batch.py` (chỉ `ffprobe` kiểm `v4/graded-base.mp4` có 2009 khung và `ls v4/matte | wc -l` ≈ 2009).

## Đầu vào
- `v4/graded-base.mp4` (đã chỉnh màu), `v4/matte/` (mask mọi khung), `v4/assets/` (logo hãng, ảnh thẻ Claude Pro có khoanh $20, thẻ GOAT, SOURCES.md), `v4/events.json`, `v4/faces.json`, `v4/words-final.json`.
- **Brand v1.1:** `brand/sokinl/brand.json` (màu mới theo bảng anh, `palettes2026`, `layouts.editorial_card`, `motion`), logo PNG, fonts. Đọc giá trị từ file, không tự chế.
- Yêu cầu thẩm mỹ đầy đủ: `.agents/tasks/f0-v4.md` mục 2–9 + "Gu". Mã tham khảo: `v3b/render.py` (đã chạy đúng).

## Cấu trúc module (hợp đồng chung)
Mỗi module hiệu ứng có hàm `draw(img, t, ctx) -> list[dict]` (vẽ lên `img` PIL RGBA 1080×1920 tại giây `t`, trả về danh sách hộp `{"name","x","y","w","h","layer","kind"?}` cho layout). `ctx` = dict do `render.py` dựng: `brand`, `fonts`, `ev` (events), `words`, `mask(i)` (mask người khung i), `graded_frame` (ảnh khung hiện tại), `i` (số khung).
| File | Nội dung | Ai viết |
|---|---|---|
| `v4/lib_brand.py` | đọc brand.json, nạp font, màu, `ease_out/ease_in`, `glow_text()`, bo góc, bóng mềm, `pill()` | **phiên chính viết TRƯỚC** |
| `v4/fx_captions.py` | phụ đề hiện từng chữ, chữ đang nói `spark` | subagent A |
| `v4/fx_bigtext.py` | e1, e5, e7 (chữ glow, sau đầu dùng mask) | subagent A |
| `v4/fx_cards.py` | e3 (theme claude) + e4 (theme deepseek) theo **`layouts.editorial_card`**: tiêu đề cực đậm trái, ảnh thẻ giá thật bo góc lớn phải, 2–3 nhãn viên thuốc ("$20/tháng", "Pro"…), PiP tròn góc trên; e8 CTA (QR → studio.kimminso.com, nền `paper` hoặc `palettes2026.cool_blue`) | subagent B |
| `v4/fx_logos.py` | e2, e6 ô app logo hãng + watermark SoKinL | subagent C |
| `v4/fx_transition.py` | pixel wipe ô vuông (motif logo) | subagent C |
| `v4/render.py` | vòng lặp khung, gọi module, ghép tiếng, xuất nháp/bản đủ, layout | **phiên chính**, sau khi A/B/C xong |
- Chạy **3 subagent song song** (A, B, C), mỗi subagent CHỈ ghi file của mình, tự test bằng cách vẽ 1 khung tĩnh giữa hiệu ứng ra `qc/preview/<module>-<id>.png` và tự soi ảnh đó.
- Phiên chính: viết `lib_brand.py` → giao A/B/C (kèm hợp đồng trên) → viết `render.py` → ghép.

## Các bước sau khi ghép
1. `out/v4-base.mp4` = chép `out/v3b-base.mp4` (CHƯA chỉnh màu, cho bộ kiểm so sánh).
2. Nháp nửa độ phân giải → `out/f0.v4-effects-draft.mp4` + `qc/sheet-v4.jpg` → **tự soi vòng 1**: "Studio chuyên nghiệp hay AI lỏ? 3 điểm xấu nhất?" → sửa đúng module đó.
3. Bản đủ → `out/f0.v4-effects.mp4` + `out/v4-layout.json` (như f0-v4.md mục 9, thêm `"brand_version"` = `version` trong brand.json, `"layout":"editorial_card"` trên e3/e4) → **tự soi vòng 2**.
4. 3 bộ kiểm (qc) tới 0 FAIL. Không sửa bộ kiểm.
5. `RESULT-v4.md`: subagent nào làm gì, thời gian, 2 vòng tự soi, kết quả qc.
Còn ≤ 10 phút mà chưa xong → dừng, ghi RESULT phần đã xong.

## Luật
Không sửa `v3*/`, `brand/sokinl/`, `tools/vfx/*`, `~/.claude/skills/**`. Một render mỗi lúc (subagent chỉ vẽ khung tĩnh, không render video). Không đăng.
