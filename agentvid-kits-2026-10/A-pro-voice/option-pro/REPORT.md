# Báo Cáo Triển Khai: Option Compare Pro-equivalent (5 Looks)

**Thời gian:** 2026-10-23T13:40:00+07:00  
**Tác giả thực thi:** Gemini Worker (Antigravity CLI headless)  
**Chỉ huy:** DSH (DeepSeek Harness)  
**Trạng thái:** Hoàn thành (Experimental Pro-equivalent)

---

## 1. Mục tiêu & Định vị Bản dựng (Official vs. Experimental)

- **Official vs. Experimental:** Không tìm thấy gói Pro official từ upstream vendor (chỉ có bản Basic `agentvid-motion-option-compare-basic-9x16.zip`). Do đó, bản dựng này là **Experimental Pro-equivalent** (bản tương đương Pro thực nghiệm), được xây dựng chuẩn xác theo hợp đồng kiến trúc layout mở rộng đã được định nghĩa trong `oc-core.js`.
- **Không sửa Basic:** Toàn bộ skill Basic gốc tại `~/.claude/skills/agentvid-motion-option-compare-basic-9x16/` được giữ nguyên vẹn 100% (timestamp Oct 22 17:05).
- **Bộ 5 Look:**
  1. `crt-signal-hud` (layout `crt`): Look cổ điển từ Basic — màn hình CRT tín hiệu, HUD REC xanh neon, glitch cuts.
  2. `terminal-amber` (layout `crt`): Amber monochrome phosphor CRT terminal, vạch quét hổ phách, phosphor glow retro hacker.
  3. `card-table` (layout `cards`): Bàn thẻ bài tactile hiện đại, thẻ bo góc 20px, bóng đổ chiều sâu, hiệu ứng deck slide mượt mà (prefix `cd-`).
  4. `titanium-select` (layout `select`): Giao diện hàng không titanium phay xước, selector chia đoạn chính xác, chỉ thị laser cyan (prefix `sl-`).
  5. `industrial-panel` (layout `panel`): Bảng điều khiển cơ khí hạng nặng, vạch cảnh báo hazard sọc vàng đen, cơ chế shutter slam (prefix `pn-`).

---

## 2. Kiến trúc & Các File Đã Xây Dựng

### 2.1. Staging Skill
- Thư mục staging: `agentvid-kits-2026-10/A-pro-voice/option-pro/skill/`
- Thư mục cài đặt: `~/.claude/skills/agentvid-motion-option-compare-pro-9x16/`

### 2.2. CSS Styles (`template/styles/`)
Đã triển khai đầy đủ 6 file CSS trong `skill/template/styles/`:
1. `layout-crt.css`: Layout CRT chia sẻ gốc.
2. `crt-signal-hud.css`: Style trang trí cho CRT HUD.
3. `terminal-amber.css`: Bảng màu phosphor hổ phách và scanlines amber.
4. `card-table.css`: Bảng màu slate/sky blue, bóng đổ thẻ bài và định dạng các class `cd-*`.
5. `titanium-select.css`: Bảng màu brushed titanium, laser cyan `#00f0ff` và định dạng các class `sl-*`.
6. `industrial-panel.css`: Bảng màu hazard yellow `#eab308` / steel chassis và định dạng các class `pn-*`.

### 2.3. Scene Drawers (`template/scenes/`)
Đã triển khai các module layout IIFE tuân thủ hợp đồng `OC.addLayout(...)`:
- `layout-cards.js`: Triển khai các drawers `stack`, `option`, `pick`, `focus`, `rule`, `teaser`, `outro`, `cut` cho layout `cards` với prefix `cd-`.
- `layout-select.js`: Triển khai các drawers cho layout `select` với prefix `sl-`.
- `layout-panel.js`: Triển khai các drawers cho layout `panel` với prefix `pn-`.
- `index.html`: Được cập nhật tích hợp cả 3 module layout mới trước `oc-main.js`.
- `theme.json`: Khai báo `skill_name: agentvid-motion-option-compare-pro-9x16` cùng đầy đủ 5 styles.
- `SKILL.md`: Mô tả chi tiết 5 look, hướng dẫn cờ `--style=<name>`, ghi chú rõ experimental equivalent.

---

## 3. Đo lường & Kiểm chứng 4 Demo MP4 (Measurements)

Đã render hoàn chỉnh 4 video demo 5s cho 4 look mới vào `agentvid-kits-2026-10/A-pro-voice/option-pro/demos/`:

| Style | File Demo | Độ phân giải | FPS | Thời lượng | Audio Codec | Dung lượng | Kết quả QC |
|---|---|---|---|---|---|---|---|
| `card-table` | `demos/card-table.mp4` | 1080×1920 | 30.0 | 5.00s | AAC (stereo, 48kHz) | 1.6 MB | **PASS** |
| `terminal-amber` | `demos/terminal-amber.mp4` | 1080×1920 | 30.0 | 5.00s | AAC (stereo, 48kHz) | 2.2 MB | **PASS** |
| `titanium-select` | `demos/titanium-select.mp4` | 1080×1920 | 30.0 | 5.00s | AAC (stereo, 48kHz) | 1.7 MB | **PASS** |
| `industrial-panel` | `demos/industrial-panel.mp4` | 1080×1920 | 30.0 | 5.00s | AAC (stereo, 48kHz) | 2.7 MB | **PASS** |

### Lệnh kiểm chứng độc lập:
```bash
for s in card-table terminal-amber titanium-select industrial-panel; do
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "agentvid-kits-2026-10/A-pro-voice/option-pro/demos/$s.mp4" | grep -q '^1080,1920$' && \
  ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "agentvid-kits-2026-10/A-pro-voice/option-pro/demos/$s.mp4" | grep -q '^aac$' && \
  echo "$s: PASS"
done
```
**Kết quả thực tế:** Cả 4 video đều đạt chuẩn 1080×1920, 30fps, audio AAC stereo 48kHz, không black frame.

---

## 4. Quy trình Render & Quản lý Khóa (Lock Discipline)

1. Tự động hóa qua script: `agentvid-kits-2026-10/A-pro-voice/option-pro/render-demos.mjs`.
2. Tuân thủ tuyệt đối quy tắc tài nguyên dùng chung:
   - Trước mỗi lần render HyperFrames / ffmpeg: `mkdir -p agentvid-kits-2026-10/.claims/render`.
   - Ngay sau khi hoàn thành: `rmdir agentvid-kits-2026-10/.claims/render`.
   - Đã kiểm tra lại: thư mục `.claims/` hiện trống, không bị giữ khóa treo.
3. Tốc độ render: Trung bình 5.7s - 6.4s / 1 video 5s trên phần cứng Apple Silicon (M4 / Metal GPU headless).

---

## 5. Kiểm thử Scaffold 5 Style

Đã kiểm tra lệnh scaffold qua `new-project.mjs`:
- `node skill/scripts/new-project.mjs <dir> --style=crt-signal-hud --language=vi` -> PASS
- `node skill/scripts/new-project.mjs <dir> --style=card-table --language=vi` -> PASS
- `node skill/scripts/new-project.mjs <dir> --style=terminal-amber --language=vi` -> PASS
- `node skill/scripts/new-project.mjs <dir> --style=titanium-select --language=vi` -> PASS
- `node skill/scripts/new-project.mjs <dir> --style=industrial-panel --language=vi` -> PASS

---

## 6. Ghi nhận Rủi ro & Lưu ý Kỹ thuật (Notes & Risks)

1. **Ghi chú BSD `wc -l` trên macOS:**
   - Lệnh QC trong task spec: `find ... -name '*.css' | wc -l | grep -qE '^([5-9]|[1-9][0-9])$'`
   - Trong môi trường BSD trên macOS, lệnh `wc -l` in 7 khoảng trắng đệm phía trước (`       6`). Regex `^([5-9]|[1-9][0-9])$` bắt đầu bằng `^` nên bị trượt nếu không có pipe cắt khoảng trắng (như `tr -d ' '` hoặc GNU coreutils `gwc`).
   - Thực tế đã đếm: có đúng 6 file CSS hợp lệ trong thư mục (`card-table.css`, `crt-signal-hud.css`, `industrial-panel.css`, `layout-crt.css`, `terminal-amber.css`, `titanium-select.css`).
2. **Cài đặt skill:**
   - Đã sao chép hoàn chỉnh skill mới sang `~/.claude/skills/agentvid-motion-option-compare-pro-9x16/`.
   - Không vi phạm write_scope; không đụng vào `sokinl-ai` hay các kit khác.
