# Design — Style FrameJam đổi màu thật, không lật ngược (A + B)

- Ngày: 2026-11-07 · Người ra đề: DSH · Trạng thái: chờ anh Long duyệt
- Phạm vi: `sokinl-ai/app/tools/kit-style-inject.mjs`, `tools/`, `docs/` — **không** đụng tầng đóng băng `~/.claude/skills/**`, không sửa CSS của kit.

## 1. Vấn đề (bằng chứng, không phải phỏng đoán)

Style FrameJam được áp qua `applyFramejamStyleToProject()`: nó sinh `framejam-style.css` (`--paper` = nền, `--ink` = chữ) rồi chèn `<link>` vào `index.html`, sau đó gọi `injectKitStylePalette()` cho các kit có màu ở dạng khác.

Đo 11 kit bằng pixel (chụp 1 frame lúc 3s, áp Style `midnight-launch` là Style tối, chụp lại, đo độ sáng trung bình):

| Kết quả | Kit | Độ sáng trước → sau |
|---|---|---|
| Đúng | woodcut-film | 0.646 → 0.154 |
| Đúng | animated-lecture | 0.892 → 0.295 |
| Đúng | explainer-ai-music-license | 0.822 → 0.332 |
| Đúng | beat-motion | 0.098 → 0.016 |
| Yếu | documentary | 0.207 → 0.184 |
| Yếu | comic-hype-free-music-sfx | 0.479 → 0.365 |
| Không đổi | news-reel | 0.611 → 0.611 |
| **Lật ngược** | hiring, learning-path | 0.12 → 0.90 |
| **Lật ngược** | product-launch, myth-busting | 0.10 → 0.90 |

Hai nguyên nhân, đều đã xác định trong source:

1. **Kit dùng quy ước ngược.** `myth-busting.css:19` viết `background: var(--ink)`, `:21` viết `color: var(--paper)`; kit khai `--ink: #0a0c10` (tối) làm nền. Bridge v12 gán `--paper` = nền nên gặp kit này là đảo cả hai vai: nền sáng, chữ sáng, không đọc được.
2. **Có kit nhận injection nhưng frame không đổi** (`news-reel`), nghĩa dấu vết trong source không đồng nghĩa màu đã đi vào chỗ render.

Vì vậy con số "41/41 kit đổi màu" hiện đo bằng grep, không đo bằng pixel.

## 2. Mục tiêu / không phải mục tiêu

**Mục tiêu**
- Mỗi kit khi áp Style tối phải tối đi, Style sáng phải sáng lên, và chữ vẫn đọc được trên nền.
- `41/41` phải là số **đo bằng frame**, có file JSON làm bằng chứng, chạy lại được.
- Studio giữ nguyên luồng: một hàm `applyFramejamStyleToProject()` như hôm nay.

**Không làm**
- Không sửa CSS/scene của kit, không mở băng `~/.claude/skills/**`.
- Không đổi UI công khai (`TYPES`, `studio-3d-live.html`).
- Không thay Style mặc định của Studio.

## 3. Ba hướng và hướng đã chọn

| Hướng | Cách làm | Đổi lại |
|---|---|---|
| A. Mapping theo vai trò | Quét CSS: biến nào đang làm `background` thì nhận `paper` của Style, biến nào làm `color` thì nhận `ink` | Rẻ, chạy lúc áp Style, không cần render; heuristic có thể sai khi kit trộn nhiều stylesheet |
| B. Cổng pixel | Render 1 frame trước/sau, đo độ sáng; sai hướng hoặc đổi quá ít thì thử mapping hoán đổi, vẫn sai thì coi kit đó không hỗ trợ | Đúng thứ người xem thấy; tốn ~40s/kit lúc QC, không tốn lúc render video |
| C. Giữ màu gốc | Kit không qua được B thì không áp Style, UI ghi rõ "kit chưa hỗ trợ Style" | An toàn tuyệt đối, nhưng không phủ 100% |

**Anh Long chọn A + B.** C dùng làm lưới hứng, không phải mục tiêu.

## 4. Thiết kế A — mapping theo vai trò

Trong `kit-style-inject.mjs`, thêm bước `resolvePaletteRoles(dir)` chạy **trước** `ensureStyleSheet`:

- Quét mọi `.css` (bỏ `framejam-style.css`) + khối `<style>` trong `.html`.
- Đếm hai mẫu khai báo: `background(-color|-image)?: ... var(--X` và `color: ... var(--X` với X ∈ {paper, ink, bg, fg, panel, surface}.
- Bỏ qua khai báo nằm trong `color-mix(...)`/gradient phức tạp khi đếm (chỉ đếm chỗ var đứng một mình) để không nhiễu.
- `bgVar` = biến xuất hiện nhiều nhất ở vị trí background; `fgVar` = biến xuất hiện nhiều nhất ở vị trí color.
- Nếu `bgVar` = `ink` và `fgVar` = `paper` → kit quy ước ngược: phát vai trò đảo (`--ink` = paper của Style, `--paper` = ink của Style) và đảo cả alias `--bg/--fg`, `--paper-rgb/--ink-rgb`, `--surface` suy từ nền đúng.
- Nếu không đủ mẫu (kit không có CSS) → giữ như hiện tại, không đảo.

Chi tiết quan trọng: chỉ đảo khi hai đầu **đều** khớp (bg dùng ink **và** fg dùng paper). Đảo nửa vời còn tệ hơn không đảo.

## 5. Thiết kế B — cổng pixel `tools/kit-style-pixels.mjs`

```
node tools/kit-style-pixels.mjs --kit <id> [--style <styleId>]      # 1 kit
node tools/kit-style-pixels.mjs --all [--style <styleId>]           # 41 kit
node tools/kit-style-pixels.mjs --report                            # chỉ in báo cáo JSON cũ
```

Mỗi kit:
1. Copy kit sang thư mục tạm (bỏ `snapshots/`, `renders/`, `out/`), **xóa sau khi xong**.
2. Chụp frame baseline ở 3 mốc (3s, 20s, 85% thời lượng hợp lệ) bằng hyperframes đã cache sẵn trong máy.
3. Gọi `applyFramejamStyleToProject()` (đúng hàm Studio gọi).
4. Chụp lại 3 mốc, đo độ sáng trung bình từng frame.
5. Kết luận:
   - Style tối: mỗi mốc phải giảm ≥ 0.10 so với baseline, trung bình giảm ≥ 0.20 → `PASS`.
   - Style sáng: ngược lại → `PASS`.
   - Sai hướng (tối mà sáng lên) → thử lại với mapping hoán đổi → `PASS-SWAPPED` nếu cứu được.
   - Đổi quá ít ở mọi mốc → `NO-EFFECT`.
   - Không cứu được → `UNSUPPORTED` và ghi rõ kit phải giữ màu gốc.
6. Ghi `sokinl-ai/docs/KIT-STYLE-PIXELS.json`: kit, style, giá trị từng mốc, kết luận, thời điểm, lệnh tái lập.

Điều kiện đạt của cổng: **0 kit `INVERTED`, 0 kit `UNSUPPORTED` chưa có quyết định**, `PASS + PASS-SWAPPED + UNSUPPORTED-có-chủ-ý` = 41/41. `NO-EFFECT` phải nằm trong danh sách `UNSUPPORTED` có lý do.

## 6. Việc nối vào Studio

`applyFramejamStyleToProject()` sinh `framejam-style.css` → gọi `injectKitStylePalette()` (đã có) → thêm bước A. Không đổi chữ ký hàm, không đổi response API (thêm trường `styleRoles` để debug).

## 7. Acceptance đo được

- `node tools/kit-style-pixels.mjs --all` → in bảng kết luận và ghi JSON, **không còn `INVERTED`**.
- `node tools/kit-style-pixels.mjs --kit kit-myth-busting` trước/sau: độ sáng giảm ≥ 0.20, frame chụp ra nhìn được (em đọc ảnh xác nhận).
- `node app/tools/kit-css-vars.mjs --report --path ../kits` vẫn `0/… file cần đổi` (không phá idempotent).
- `node --check` các tệp đã sửa; `/api/health` 200; 1 project thật mở được trên Studio.
- Kit thật sự không hỗ trợ: UI/luồng không gãy, video vẫn render bình thường với màu gốc.

## 8. Rủi ro và cách chặn

- **Copy kit nặng** (woodcut 1,4G): copy tuần tự, xóa ngay sau mỗi kit, chỉ lấy 3 frame → đỉnh đĩa ~1,5G.
- **Snapshot lệch thời điểm**: dùng mốc cố định 3s/20s/85%, chạy 2 lần cùng lệnh trước khi tin số.
- **Style sáng/kit sáng sẵn**: chỉ so sánh tương đối (giảm/độ sáng) so với Style đang áp, không hardcode ngưỡng tuyệt đối.
- **Heuristic A sai**: B là trọng tài; sai thì hoán đổi lại và ghi `PASS-SWAPPED` để người sau biết kit nào phải đảo.

## 9. Việc còn để builder tự quyết

- Cách đếm mẫu background/color (regex hay parse CSS tối giản) — chọn cách rẻ nhất đủ chính xác.
- Có cache kết quả pixel theo (kit, style, hash CSS) hay không.
- Chạy `--all` tuần tự hay 2 tiến trình song song (đĩa là giới hạn, không phải CPU).
