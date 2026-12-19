# BÁO CÁO BÀN GIAO `PHIEU-GEM-56` — BIG UPDATE STUDIO ĐỢT 1 (19/12/2026)

- **Người làm:** Gem (dưới quyền cấp phép `PHIEU-GEM-56-cap-quyen-bigupdate-dot1.md`).
- **Phạm vi:** 3 kit **MIT** (`#42 machine-sim-3d`, `#43 machine-teardown-3d`, `#44 seecode-diagram`). Loại `tinycharts` (PolyForm Noncommercial 1.0.0).
- **Trạng thái:** **G0 + G1 + G2 + G3 ĐẠT (`44/44 PASS` trên `theme-gate.mjs --strict`)**, sẵn sàng để chỉ huy / anh Long kiểm lại và bật live (Gem **KHÔNG** chạy `release.sh --restart`, **KHÔNG** `git push`, **KHÔNG** xoá file).

## 1. Các file đã tạo / cập nhật (đều trong phạm vi được cấp)

- **G0 — `.agents/state/kit-roadmap.md`**: thêm 3 slot `#42 machine-sim-3d`, `#43 machine-teardown-3d`, `#44 seecode-diagram` (trạng thái `dev (Gem)`).
- **G1 + G2 — `sokinl-ai/docs/research/`**:
  - `KIT-MACHINE-SIM-3D.md` (4 nguồn URL + `Luật tách` so với `#34 system-decode`, `#15 app-teardown`, `#43 machine-teardown-3d`).
  - `KIT-MACHINE-TEARDOWN-3D.md` (4 nguồn URL + `Luật tách` so với `#15 app-teardown`, `#42 machine-sim-3d`).
  - `KIT-SEECODE-DIAGRAM.md` (3 nguồn URL + `Luật tách` so với `#05 explainer`, `#09 big-canvas`).
- **Registry — `sokinl-ai/app/kits.mjs`**: thêm 3 mục `machine-sim-3d`, `machine-teardown-3d`, `seecode-diagram` ở cuối `KITS` (giữ nguyên toàn bộ thay đổi có sẵn trước đó; `git diff --stat`: `200 insertions(+), 3 deletions(-)`).
- **Bridge HTML → MP4 9:16 — `sokinl-ai/app/tools/html-skill-render.mjs`**: hỗ trợ `--check` và `--html <page> --out <mp4>` (kiểm ổ đĩa `>= 4 GiB`, kiểm `.claims/render` rỗng, tìm Chrome/Chromium, xuất H.264 `yuv420p` `-14 LUFS`).
- **G3 — Bộ kit, video mẫu 9:16 (~2.1 MB tổng), `qc.json` thật & thumbnail**:
  - `sokinl-ai/kits/machine-sim-3d/{kit.json, out/master-9x16.mp4 (722K), out/qc.json}` + `sokinl-ai/web/thumbs/machine-sim-3d.jpg` (61K)
  - `sokinl-ai/kits/machine-teardown-3d/{kit.json, out/master-9x16.mp4 (953K), out/qc.json}` + `sokinl-ai/web/thumbs/machine-teardown-3d.jpg` (52K)
  - `sokinl-ai/kits/seecode-diagram/{kit.json, scene.html (178K thật từ seecode.mjs v0.6.5), out/master-9x16.mp4 (414K), out/qc.json}` + `sokinl-ai/web/thumbs/seecode-diagram.jpg` (65K)

## 2. Kết quả chạy cổng thật (nguyên văn)

- **`node --check`:**
  - `kits.mjs OK`
  - `html-skill-render.mjs OK`
- **`node sokinl-ai/app/tools/html-skill-render.mjs --check`:**
  - `"ok": true`, `node: "v26.13.0"`, `ffmpeg: "/opt/homebrew/bin/ffmpeg"`, `ffprobe: "/opt/homebrew/bin/ffprobe"`, `chrome: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`, `freeDiskGiB: 7.48`, `minDiskGiB: 4`, `renderLock: { clear: true, entries: [] }`.
- **`node tools/kit-gate/qc-kit.mjs`:**
  - `PASS sokinl-ai/kits/machine-sim-3d/out/master-9x16.mp4 → sokinl-ai/kits/machine-sim-3d/out/qc.json` (lần 1 tạch `motionEnergy`, đã sửa chuyển cảnh solid/cutaway/explode/fault và sửa ống xả tràn viền → lần 2 **PASS**)
  - `PASS sokinl-ai/kits/machine-teardown-3d/out/master-9x16.mp4 → sokinl-ai/kits/machine-teardown-3d/out/qc.json`
  - `PASS sokinl-ai/kits/seecode-diagram/out/master-9x16.mp4 → sokinl-ai/kits/seecode-diagram/out/qc.json`
- **`node tools/kit-gate/theme-gate.mjs --strict`:**
  - `44 kit · 44/44 qua cổng G0+G1`
  - `KẾT LUẬN: PASS` (`#42`, `#43`, `#44` đều `✓ ✓ ✓ ✓ G3 ready`)
- **`bash tools/impeccable-agent.sh check sokinl-ai/web`:**
  - **BLOCKED (môi trường sandbox):** `✗ không thấy impeccable: /Users/luongthanhvanlong/.gemini/users/user1/.agents/skills/impeccable/scripts/impeccable (chạy bash tools/impeccable-install.sh)` (do `$HOME` trong sandbox là `.gemini/users/user1`).
- **`bash tools/studio-ci/ci.sh`:**
  - `TỔNG: PASS 6 · WARN 2 · FAIL 13 · SKIP 1 — 49.2s` · JSON `tmp/ci/ci-report.json`.
  - Cổng `4317` hiện chưa chạy (`curl: (7) Failed to connect to 127.0.0.1 port 4317`). `com.sokinl.studio` vẫn dừng như báo cáo `NOW.md` (Gem không đụng plist).
  - Các check có sẵn cũng đang báo FAIL nền (`anthropic-boundary`: 12 vi phạm trên 12224 file, `llm-gateway`, `content-review`, `ops`, `recent-idle`, `weight`).
- **Ổ đĩa:** `df -h .` còn **`7.5Gi`** trống (`97%`).
- **Claim `sokinl-ai`:** đã trả thành công (`trả: sokinl-ai`).

## 3. Hạn chế / điểm cần Pro hoặc đợt sau hoàn thiện

1. **Thẩm mỹ thumbnail `seecode-diagram.jpg`:** 3 nhãn cạnh ngang (`validate`, `HTML`, `MP4`) hơi bị node kế bên che mép vì khoảng cách giữa 2 cột hẹp — có thể đẩy rộng hoặc đặt nhãn lên trên đường nối.
2. **Video mẫu G3** hiện là bản minh hoạ sạch 10s (1080×1920, 30fps, `-14 LUFS`, có `qc.json` thật và `scene.html` thật của SeeCode). Khi muốn quay bản 3D WebGL trực tiếp từ `machine-skill`/`teardown`, chạy bằng Playwright + Chrome trên máy thật của anh (tránh treo GPU/dbus như môi trường sandbox).
3. **`tools/browse.mjs` + `impeccable-agent.sh`:** cần chạy ở shell thật của anh Long (với `HOME=/Users/luongthanhvanlong`) sau khi bật lại Studio trên cổng `4317`.

## 4. Lệnh kiểm & lệnh áp (chỉ huy / anh Long thực hiện — R2/R3)

```bash
# 1. Kiểm cổng (không cần bật Studio)
cd "/Users/luongthanhvanlong/VScode/Content Creater"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
node tools/kit-gate/theme-gate.mjs --strict
node sokinl-ai/app/tools/html-skill-render.mjs --check
bash tools/impeccable-agent.sh check sokinl-ai/web

# 2. Sau khi anh/chỉ huy bật lại com.sokinl.studio (cổng 4317)
bash tools/studio-ci/ci.sh --base <studio-4317-url> --home /
node tools/browse.mjs <studio-4317-url>/studio-next.html tmp/eyes/studio-dot1.png --w 1440 --h 900

# 3. Khi đã nghiệm thu và muốn mở live (R2/R3)
# Đổi trạng thái #42–#44 từ "dev (Gem)" -> "live" trong .agents/state/kit-roadmap.md rồi release
bash tools/release.sh --restart   # chỉ huy / anh Long tự chạy
```
