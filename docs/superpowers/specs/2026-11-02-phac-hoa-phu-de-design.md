# Kit #28 — Phác hoạ theo phụ đề (design)

Ngày: 2026-11-02 · Người chốt: anh Long · Trạng thái: chờ duyệt · Bản 2 (sau builder check)

Upstream đã kiểm: `geeklee/srt-whiteboard-animation`, commit `696a724`, MIT.

## 1. Đích

Khách đưa kịch bản hoặc phụ đề, studio trả về video bàn tay vẽ phác hoạ trên giấy vàng nhạt, nét mực hiện dần theo đúng thứ tự câu nói. Kit thứ 18 trong `kits.mjs`, slot #28 trong `.agents/state/kit-roadmap.md`.

## 2. Yêu cầu trung thực (anh chốt, không thương lượng)

Kết quả phải là **của repo**: cùng renderer, cùng hằng số, cùng nhịp `ink → color` 2:1, cùng khoá vùng để nét chưa tới lượt không lộ.

Hệ quả: renderer của repo là engine thành phẩm. Studio không vẽ lại, không sửa một dòng nào trong đường vẽ.

"Y hệt" ở đây định nghĩa được bằng số, không bằng cảm giác:

1. Byte của 3 file vẽ khớp hash trong `UPSTREAM.md`.
2. Render lại golden bằng chính engine, cùng tham số, cho SSIM ≥ 0,999.
3. Khung dọc giữ đúng tỉ lệ theo **bề ngang**, xem §6.4.

## 3. Không làm

- Không port sang HyperFrames/Remotion.
- Không sinh hình minh hoạ bằng code.
- Không viết lại, không "tối ưu" `stream_render.py` / `render_stream_whiteboard.py` / `merge_scenes.py`.
- Không đẩy kit lên `TYPES` công khai khi chưa có video mẫu + anh duyệt.

## 4. Ràng buộc (đã đối chiếu code, không chép README)

| Ràng buộc | Thực tế trong code |
|---|---|
| License | MIT. Giữ `LICENSE`, `UPSTREAM.md` ghi repo + commit `696a724` + ngày vendor + sha256 của 3 file vẽ |
| Môi trường | venv riêng trong engine; deps `opencv-python`, `numpy`, `av`, `Pillow`; `prepare_env.py` in `ENV_PY=` |
| Renderer | `cv2.VideoWriter`, không audio, không burn chữ. MP4 câm |
| fps mặc định | **60** (`Config.fps`), không phải 30. Phải truyền `--fps 60` để khớp |
| Kích thước | `cap_long_edge = 1080` cap **cạnh dài của ảnh vào**, rồi căn về bội số của `grid_edge` |
| Màu giấy nhìn thấy | **`#F6F1E3`** (`Config.canvas_hex`, `match_bg` sơn lại nền ảnh về màu này). `#F5EBD7` chỉ là gợi ý cho ảnh nguồn |
| Hằng số vẽ | `grid_edge=10`, `brush_radius=40`, `target_hand_height=493` (pixel tuyệt đối, không có cờ CLI) |
| Ảnh đầu vào | Bắt buộc 1 ảnh line-art mỗi cảnh. Máy chưa có key sinh ảnh |
| Chữ trong ảnh | Cấm tuyệt đối (luật của repo) |

## 5. Phương án đã cân

| | A. Port cơ chế sang HyperFrames | **B. Vendor repo làm engine** | C. Chỉ lấy kiểu nét hiện dần |
|---|---|---|---|
| Nét | Khác chất (SVG đều cỡ) | Y repo | Xa nhất |
| Cần ảnh | Không bắt buộc | Bắt buộc | Không |
| Stack | 1 | 2 (Node + Python venv) | 1 |
| Công | Vừa | Thấp | Thấp |

Chọn **B**. A không thể đạt vì renderer raster khác bản chất stroke SVG.

## 6. Thiết kế

### 6.1 Vị trí và khoá phiên bản

```
sokinl-ai/engines/whiteboard-srt/
├── LICENSE
├── UPSTREAM.md             # repo, commit 696a724, ngày vendor, sha256 của 3 file vẽ
├── SKILL.md                # bản gốc, giữ nguyên
├── assets/{drawing-hand.png,preview.html}
└── scripts/{parse_srt,render_annotation_preview,render_stream_whiteboard,merge_scenes,prepare_env,stream_render}.py
```

`tools/kit-gate/whiteboard-upstream.mjs` so hash 3 file vẽ với `UPSTREAM.md`. Lệch một byte là fail. Mọi thay đổi phải thành quyết định nâng version có ghi chép, không lén sửa.

### 6.2 Ghi danh kit

`preflight.mjs` bắt `~/.claude/skills/<skillName>/SKILL.md` tồn tại, và `kits.mjs` resolve `SKILLS_DIR + skillName`. Vì vậy tạo **skill mỏng** `sokinl-kit-phac-hoa-phu-de` (mirror sang `~/.agents/skills`), ruột là playbook gọi engine vendor. Không mở rộng schema kit, không sửa `preflight.mjs`.

```
id: "phac-hoa-phu-de"
name: "Phác hoạ theo phụ đề"
aspect: "9:16"
kind: "topic", primaryIntent: "knowledge"
playbook: "sokinl-kit-phac-hoa-phu-de"
skillName: "sokinl-kit-phac-hoa-phu-de"
requiredAssets: ["1 ảnh line-art / cảnh (1080×1920, nền #F5EBD7, không chữ)", "phụ đề .srt hoặc kịch bản"]
languageDefault: "vi"
styleDefault: "paper-ink"
voiceDefault: "vieneu-nu-mien-bac"
```

Một look duy nhất. Look là tài sản của repo; thêm biến thể màu là phá "y hệt".

### 6.3 Luồng chạy

1. **Kịch bản → giọng**: `tts-vieneu-batch.py` (dùng lại của engine tech).
2. **Giọng → SRT từng từ**: `transcribe-words-local.py`, gộp thành SRT.
3. **SRT → cảnh**: `$ENV_PY scripts/parse_srt.py <srt> --target-sec 30 --min-sec 25 --max-sec 35`.
4. **Ảnh mỗi cảnh**: khách cấp hoặc anh cấp. Thiếu thì dừng, không tự bịa.
5. **Nháp annotation**: `draft-annotation.mjs` chia ảnh 3–6 vùng theo thứ tự câu, gán `sequence`/`startMs`/`subtitle`/`protectedRegions`. Đây là nháp.
6. **Duyệt**: mặc định duyệt qua chat bằng ảnh chồng vùng + JSON diff (`present`), vì web GUI ở xa không mở được `preview.html` (cần Chrome + File System Access API). Ngồi tại Mac thì dùng `preview.html`.
7. **Render từng cảnh**:
   `$ENV_PY scripts/render_stream_whiteboard.py <png> <ann.json> <out.mp4> assets/drawing-hand.png --ink-path grid --color-fill contour-wipe --fps 60 --cap-long-edge 1920`
8. **Nối cảnh**: `$ENV_PY scripts/merge_scenes.py --inputs ... --output final-silent.mp4`.
9. **Hậu kỳ**: mux giọng + nhạc (nhạc thấp hơn giọng 12–18 dB), burn phụ đề ASS nếu bật, QC, đóng gói `out/`.

### 6.4 Khung dọc: cái gì đúng, cái gì đổi

`scale = cap_long_edge / max(h, w)`, đầu ra căn về bội số 10. Tay luôn cao **493px tuyệt đối** trong khung ra.

- Ảnh 1080×1920 + `--cap-long-edge 1920` → ra đúng **1080×1920**, tay 493px = 45,6% bề ngang. Repo ở 1080 rộng cũng 45,6% bề ngang (493/1080). **Khớp theo bề ngang.**
- Nét `grid_edge=10` trên 1080 rộng = 0,93% bề ngang. Demo repo 1080×600 cũng 10/1080 = 0,93%. **Khớp.**
- Khác duy nhất: ở khung 16:9 thấp, tay chiếm 82% chiều cao; ở khung dọc nó chiếm 26% chiều cao. Đó là hệ quả của tỉ lệ khung, không phải lỗi tham số. Mắt đọc tay theo bề ngang nên vẫn đúng chất.

Vì vậy cổng cấu trúc **1080×1920 là cứng**, và không đi đường upscale (render 608×1080 rồi phóng lên sẽ làm nét dày 1,78 lần và mềm hình).

### 6.5 Cổng chất lượng (G3)

| Cổng | Cách đo | Ngưỡng |
|---|---|---|
| Hash upstream | `whiteboard-upstream.mjs` vs `UPSTREAM.md` | khớp tuyệt đối |
| **Tái lập golden** | render lại fixture bằng engine, so với golden đã pin | SSIM ≥ 0,999 |
| Giấy sạch frame 0 | sample 5 điểm ngoài vùng tay | `#F6F1E3` ± 2/255 |
| Không lộ nét trước lượt | so frame 25% / 50% với frame cuối trong vùng chưa vẽ | Δ ≈ 0 |
| Nét có chuyển động | hiệu frame liên tiếp ở vùng đang vẽ | > nhiễu |
| Tiếng | `loudnorm` 2 lượt | −14 LUFS, TP −1,5 |
| Cấu trúc | `ffprobe` | 1080×1920, 60 fps, có audio, dài ±0,5s so với SRT |

**Golden lấy từ đâu:** repo không có ảnh gốc sinh ra mp4 mẫu (mp4 mẫu là 1080×600@60 từ một ảnh 1800×1000 đã mất). Fixture còn dùng được là `examples/scene-01-monkey-mountain-banana.png` (1672×941) + `...-banana.annotation.json`. Golden = chính engine chưa sửa render fixture đó với tham số pin, lưu mp4 + sha256 + SSIM. Mp4 mẫu của repo chỉ dùng để soi mắt và đối chiếu thứ tự nét, không làm ngưỡng.

### 6.6 Tách biệt (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| comic-hype | ảnh thật + halftone, không vẽ nét, không bàn tay |
| kinetic-type | chữ là nhân vật chính, không voice, không hình vẽ |
| big-canvas | mindmap 90–180s, nét SVG/CSS, không lấy phụ đề dẫn nhịp |
| sketch-mindmap-canvas | style CSS của HyperFrames, không nét bút raster |
| tech-brief grid-whiteboard | bảng kẻ ô, chữ và số |
| app-teardown | packshot 3D bung lớp |

### 6.7 Rủi ro

| Rủi ro | Xử lý |
|---|---|
| `av` không có wheel macOS arm64 | thử ngay task đầu; `merge_scenes.py` có nhánh ffmpeg concat |
| Ảnh khách đưa là 16:9 | báo lỗi rõ, đề nghị ảnh 9:16. Không crop |
| Render CPU chậm | đo cảnh 30s; > 3 phút thì preview `--cap-long-edge 540`, bản cuối vẫn 1920 |
| Annotation nháp sai nghĩa | bước 6 bắt buộc duyệt |
| `stream_render.py` 1792 dòng | không đọc toàn bộ, chỉ đọc khi cổng golden trượt |

### 6.8 Việc còn lại cho builder

- Tên file và chỗ đặt `draft-annotation.mjs`.
- Cờ bật/tắt burn phụ đề.
- Render tuần tự hay 2 tiến trình song song trên Mac mini.

## 7. Quyết định của em, anh soát

1. **9:16 native 1080×1920**, `--cap-long-edge 1920`, không upscale.
2. **fps 60**, theo đúng mặc định repo, không hạ 30.
3. **Burn phụ đề mặc định BẬT**; tắt được bằng cờ. Repo không burn, phần này của studio, không đụng nét.
4. **Duyệt annotation qua chat**, `preview.html` chỉ dùng khi ngồi máy.
5. **Một look** `paper-ink`.
6. Kit ở trạng thái nội bộ tới khi có video mẫu + qc.json + anh duyệt.

## 8. Nghiệm thu

- `theme-gate.mjs` báo `phac-hoa-phu-de` qua G0, G1.
- `whiteboard-upstream.mjs` pass.
- 1 video mẫu 9:16 30–60s, `qc.json` pass cả 7 cổng §6.5.
- Playbook `sokinl-kit-phac-hoa-phu-de` tiếng Việt, chạy lại được từ đầu.
- `sokinl-ai/docs/research/KIT-PHAC-HOA-PHU-DE-2026-11.md` ≥ 3 nguồn có URL.
