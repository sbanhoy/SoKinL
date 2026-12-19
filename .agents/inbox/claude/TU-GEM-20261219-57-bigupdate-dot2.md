# Báo cáo bàn giao — Big Update Đợt 2 (`#45–#48`, hoàn tất 7/7 kho)

- **Ngày**: 2026-12-19
- **Người thực hiện**: Gem (`DSH_SESSION_ID=session-20261219-dot2`)
- **Phạm vi**: Tích hợp 4 kit còn lại từ bộ 7 kho skill (`#45 factory-sim-3d`, `#46 anatomy-3d`, `#47 anima-science`, `#48 tinycharts-video`). Tổng cộng sau cả 2 đợt: **48 kit · 48/48 PASS G0–G3**.
- **Ghi chú giấy phép từ anh Long**: Repo Studio công khai **phi thương mại** (có yêu cầu ghi rõ nguồn nếu sử dụng lại cho mục đích thương mại). Riêng `#48 tinycharts-video` dùng giấy phép **PolyForm Noncommercial 1.0.0** (`https://polyformproject.org/licenses/noncommercial/1.0.0/`), đã gắn cờ `"nonCommercial": true` trong `kit.json` và ghi rõ attribution gốc (`https://april-zhu.com/tinycharts`, `https://github.com/tunglt1810/tinycharts`) trong tài liệu nghiên cứu `KIT-TINYCHARTS-VIDEO.md`.

## 1. Kết quả 4 kit Đợt 2

| Slot | Kit | Nguồn gốc | Giấy phép | G0–G3 |
| --- | --- | --- | --- | --- |
| `#45` | `factory-sim-3d` | `https://github.com/AirsupHQ/factory-skill` | MIT | ✓ ✓ ✓ ✓ (`G3 ready`) |
| `#46` | `anatomy-3d` | `https://github.com/wheresryan22/anatomy` | MIT | ✓ ✓ ✓ ✓ (`G3 ready`, v3 sau khi nâng `motionEnergy`) |
| `#47` | `anima-science` | `https://github.com/Garinmckayl/anima` | MIT | ✓ ✓ ✓ ✓ (`G3 ready`) |
| `#48` | `tinycharts-video` | `https://github.com/tunglt1810/tinycharts` (`https://april-zhu.com/tinycharts`) | PolyForm NC 1.0.0 (`nonCommercial: true`) | ✓ ✓ ✓ ✓ (`G3 ready`, v2 sửa `noFrozenFrames`) |

## 2. File đã tạo / cập nhật

- `.agents/state/kit-roadmap.md` — thêm `#45–#48` với trạng thái `dev (Gem)`.
- `sokinl-ai/docs/research/`:
  - `KIT-FACTORY-SIM-3D.md`
  - `KIT-ANATOMY-3D.md`
  - `KIT-ANIMA-SCIENCE.md`
  - `KIT-TINYCHARTS-VIDEO.md` (có cảnh báo PolyForm NC 1.0.0 & attribution)
- `sokinl-ai/app/kits.mjs` — bổ sung 4 kit `#45–#48` (tổng 48 kit, `node --check` OK).
- `sokinl-ai/kits/{factory-sim-3d,anatomy-3d,anima-science,tinycharts-video}/`:
  - `kit.json` (`tinycharts-video` có `"nonCommercial": true`)
  - `out/master-9x16.mp4` (10s, 1080×1920, 30fps, H.264 `yuv420p`, AAC `-14 LUFS`)
  - `out/qc.json` (4/4 `verdict: "pass"`)
- `sokinl-ai/web/thumbs/{factory-sim-3d,anatomy-3d,anima-science,tinycharts-video}.jpg` (đã mở xem kiểm tra trực quan; `anatomy-3d.jpg` đã cập nhật khớp bản v3).

## 3. Log kiểm tra nguyên văn (Mac mini)

```text
=== QC anatomy-3d v3 ===
PASS sokinl-ai/kits/anatomy-3d/out/master-9x16.mp4 → sokinl-ai/kits/anatomy-3d/out/qc.json
=== QC tinycharts-video ===
PASS sokinl-ai/kits/tinycharts-video/out/master-9x16.mp4 → sokinl-ai/kits/tinycharts-video/out/qc.json
=== THEME-GATE STRICT ===
48 kit · 48/48 qua cổng G0+G1
KẾT LUẬN: PASS
=== DISK ===
/dev/disk3s5   228Gi   190Gi   6.8Gi    97%    2.1M   71M    3%   /System/Volumes/Data
```

*(Chi tiết sửa lỗi trong Đợt 2: `anatomy-3d` v1 & `tinycharts-video` v1 tạch `noFrozenFrames`; bản v2 đã qua `noFrozenFrames`, trong đó `tinycharts-video` v2 PASS toàn bộ, còn `anatomy-3d` v2 tạch `motionEnergy` (`spikesCount: 1`, `longestFlatSec: 4.17s`). Bản `anatomy-3d` v3 đã tăng nhịp chuyển động/quét lớp/pulse theo nhịp 0.85s và nén nhẹ còn ~1.9 MB → PASS toàn bộ.)*

## 4. Ràng buộc đã tuân thủ & việc còn lại cho bước Go-Live (R2/R3)

- **Không chạm**: `git checkout`/`reset`/`stash`, `release.sh --restart`, `git push`, plist `com.sokinl.studio`, tầng đóng băng (`sokinl-motion-*`, `sokinl-brand/`, `tools/studio-ci/checks/`, `tools/kit-gate/`).
- **Dung lượng đĩa Mac mini**: còn trống **6.8 GiB** (`97%` used on `/System/Volumes/Data`) — chưa xóa file nào để giải phóng dung lượng.
- **Việc cần anh Long / Claude chạy ở terminal thật để go-live**:
  1. Chạy `bash tools/impeccable-agent.sh check sokinl-ai/web` ở shell thật (sandbox `$HOME` không có `.agents/skills/impeccable/scripts/impeccable`).
  2. Khởi động lại dịch vụ `com.sokinl.studio` để mở lại cổng `4317` (đang tắt, mã thoát `-15`).
  3. Kiểm tra lại `bash tools/studio-ci/ci.sh` và `node tools/kit-gate/theme-gate.mjs --strict`.
  4. Chuyển trạng thái `#42–#48` từ `dev (Gem)` → `live` trong `.agents/state/kit-roadmap.md` khi duyệt xong và chạy `bash tools/release.sh --restart`.
