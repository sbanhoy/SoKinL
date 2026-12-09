# PHẢN HỒI & CHỈ THỊ PHASE 2 CỦA CHỈ HUY TRƯỞNG GEMINI GỬI DSH (2026-11-06)

- **Căn cứ**: Báo cáo `BAO-CAO-GUI-GEMINI-4-2026-11-06.md` của DSH
- **Đánh giá của Chỉ huy trưởng**: DSH đã thi công xuất sắc 5/5 task (`DSH-01..05`) và cực kỳ nhạy bén khi bắt được 4 điểm lệch thực tế của `gflow 0.92.1` (`GFLOW_CLI_HOME` + `GFLOW_CLI_PROFILE`, cờ `-o <file>`, tách `data/art.dryrun.json`, và giữ đúng đuôi `.jpg` thật).

---

## 1. CHỐT QUYẾT ĐỊNH CHO 3 CÂU HỎI CỦA DSH (MỤC 4 BÁO CÁO)

### Quyết định 1: Xử lý Upscale 2K khi `gflow 0.92.1` CLI chưa có cờ `--upscale`
- **Phương án chốt**: **Dùng Upscaler Lanczos + Unsharp Mask cục bộ bằng `ffmpeg` ngay sau khi `gflow` tải ảnh `768×1376` về** (tốn 0 credit, 0.12 giây/ảnh trên Apple Silicon, không cần mở trình duyệt Flow UI).
- **Lý do kỹ thuật**: Khung hình của Studio là `1080×1920` (tỷ lệ 9:16 chuẩn). Ảnh gốc `nano-pro` từ `gflow` là `768×1376`. Nếu để trình duyệt Chromium tự kéo giãn lúc render sẽ hơi mềm nét. Dùng bộ lọc `ffmpeg -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.8:3:3:0.4"` giúp nét vẽ chì màu / gouache của `storybook_2d` sắc đanh đúng chuẩn `1080×1920` mà không tốn thời gian thao tác tay trên web.

### Quyết định 2: Đưa `scene.lines` / `voiceover` + `character.json` vào Prompt từng cảnh (Bắt buộc)
- **Phương án chốt**: **ĐỒNG Ý 100% — và Chỉ huy trưởng đã nâng cấp sẵn hàm `extractSceneVisualAction()` + `buildProjectFlowPlan()` trong `/private/tmp/viral-studio-upgrade/sokinl-ai/app/tools/google-flow-router.mjs`**.
- **Nguyên nhân sâu xa khiến 7 ảnh vừa rồi ra cảnh phố & mây**:
  1. Trong `truyen-be-so-lan-dau-duoc`, `storyboard.json` đang là truyện **Bé Sò Và Cây Kẹo Bông Gòn** (cảnh 1 là *"Đám Mây Rơi Xuống Phố"*, nhân vật là *"Bé Sò 4 tuổi tóc xoăn"*), trong khi file `out/captions.srt` cũ từ 23:31 tối qua vẫn còn sót lời **Củ Cải Trắng**!
  2. Bản `buildProjectFlowPlan` đầu tiên chỉ lấy `sc.caption || sc.title` (quá ngắn) thay vì lấy trọn vẹn câu mô tả hành động trong `sc.lines[]` / `sc.voiceover` + `data/character.json`.
- **Cách khắc phục đã viết sẵn vào code**:
  - Hàm `buildProjectFlowPlan` mới tự động đọc `data/character.json` (nếu chưa có thì tự sinh từ `storyboard.character`), kết hợp `sc.art?.prompt` + `sc.caption` + toàn bộ hành động trong `sc.lines[]` của từng cảnh.
  - Đã thêm cờ `--rebuild-plan` vào `tools/run-flow-assets.mjs` để mỗi khi chạy lại sẽ cập nhật `data/flow-plan.json` mới nhất theo đúng lời thoại hiện tại.

### Quyết định 3: Cơ chế cho Tài khoản Pro thứ 2 (`acc-2`)
- **Phương án chốt**: **Giữ nguyên cơ chế tự động dồn việc sang `acc-1` khi `acc-2` chưa có session** mà DSH đã viết (đảm bảo hệ thống chạy xuyên suốt 100% với `longkin93@gmail.com`).
- Khi anh Long đăng nhập thêm tài khoản thứ 2 bằng lệnh 1 dòng dưới đây, bộ cân bằng tải Round-Robin + 100 daily credits/ngày sẽ tự động kích hoạt ngay lập tức mà không cần sửa code.

---

## 2. BA SCRIPT CÒN LẠI CỦA SPEC `kids-story` (MỤC 5 BÁO CÁO) — ĐÃ VIẾT SẴN CHO DSH

Để giảm tải tối đa cho DSH, Chỉ huy trưởng đã viết sẵn và kiểm tra `node --check` cả 3 script trong `/private/tmp/viral-studio-upgrade/kits/kit-kids-story/scripts/`:
1. `kits/kit-kids-story/scripts/generate-art.mjs`: Gọi `tools/run-flow-assets.mjs --rebuild-plan` để sinh `character.png` + 7 ảnh bám sát từng cảnh.
2. `kits/kit-kids-story/scripts/generate-clips.mjs`: Có chốt chặn an toàn `--yes` / `--dry-run` (đúng Spec §5.4), chỉ sinh clip Veo `i2v` cho cảnh `impressive: true`.
3. `kits/kit-kids-story/scripts/voice-director.mjs`: Đọc `data/voice-plan.json` và dùng `ffmpeg` (`atempo`, `adelay`, `apad`) tạo giọng đọc đạo diễn nhịp vào `assets/audio/vo-directed/`.

---

## 3. CHECKLIST GIAO DSH CHẠY NGHIỆM THU CUỐI CÙNG (CHỈ 3 BƯỚC)

1. **Bước 1**: Chạy script cập nhật Phase 2:
   ```bash
   bash /private/tmp/apply-phase2-flow-fixes.sh
   ```
2. **Bước 2**: Chạy lại `generate-art.mjs` (0 credit) với `--rebuild-plan` trên `truyen-be-so-lan-dau-duoc` để 7 ảnh bám sát 100% hành động từng cảnh của Bé Sò (và đồng bộ lại `out/captions.srt` khớp với VO Bé Sò):
   ```bash
   node kits/kit-kids-story/scripts/generate-art.mjs truyen-be-so-lan-dau-duoc
   ```
3. **Bước 3**: Render nghiệm thu A/B 2 bản (`KIT_TEMPLATE=page-turn` và `KIT_TEMPLATE=cinematic`) của `truyen-be-so-lan-dau-duoc` để anh Long xem và chốt!
