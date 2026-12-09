---
loai: cong-cu
cap_nhat: 2026-12-08
nguon: kiểm Mac 25/11 (~/BAN_DO/graph, ~/claude-bridge/graph-build.sh), E:\AI\Claude\tools\graph-pull.ps1, CLAUDE.md (PC) mục đồ thị code
chu_so_huu: chi-huy
---
# Đồ thị code (graphify)

Hỏi cấu trúc code xưởng mà không phải grep cả `$WS` qua SSH. Dựng bằng AST, 0 token.

## Vị trí
- Mac: `~/BAN_DO/graph/` gồm `src/` (bản chép code), `core/graphify-out/` (`graph.json`, `GRAPH_REPORT.md`, `graph.html`, `manifest.json`), `build-log.txt`, `files.txt`.
- Script dựng: `~/claude-bridge/graph-build.sh` (nguồn: `cau-mac/graph-build.sh`). Chỉ ĐỌC `$WS`, kiểm `git status` trước/sau (exit 3 nếu `$WS` đổi), có khoá.
- PC: `E:\AI\Claude\BAN_DO\graph\graph.json` (~32 MB) và `GRAPH_REPORT.md`. Thư mục này không đẩy GitHub.
- Phạm vi: `sokinl-ai`, `tools`, `kits`, `hypit-lab` (đuôi code < 300 KB, bỏ bundle `dist`).

## Kéo về PC
```powershell
cd E:\AI\Claude
.\tools\graph-pull.ps1            # chỉ kéo bản mới nhất
.\tools\graph-pull.ps1 -Build     # dựng trên Mac (~40–50 s) rồi kéo
```
- Dựng riêng trên Mac: `bash ~/claude-bridge/graph-build.sh`.
- Lần đầu (14/11): 3.885 file, 28.477 nút, 71.450 cạnh, 40 s. Mức mới nhất: xem `~/BAN_DO/graph/build-log.txt` (chưa đọc lại 25/11).

## Hỏi đồ thị (PC, đã cài graphify)
Đọc `GRAPH_REPORT.md` trước. Rồi:
```powershell
graphify query "<câu hỏi>" --graph E:\AI\Claude\BAN_DO\graph\graph.json --budget 1500
graphify explain "<tên hàm()>" --graph E:\AI\Claude\BAN_DO\graph\graph.json
graphify path <A> <B> --graph E:\AI\Claude\BAN_DO\graph\graph.json
```
- Ví dụ đã thử: hỏi "trang chủ chọn từ site.json thế nào" ra đúng `createHomeResolver()` trong `sokinl-ai/app/http-extras.mjs`.
- Trên PC graphify ở `C:\Users\Long\.local\bin\graphify.exe` (phiên cũ chưa thấy PATH thì gọi đường dẫn đầy đủ).

## Tự dựng lại (từ 26/11)
- Lúc `chat-handoff.sh new`: dựng nếu `node tools/map-gate.mjs graph-due` báo `due` (có commit đụng `sokinl-ai|tools|kits|hypit-lab` sau lần dựng cuối).
- Hằng ngày: `sre-daemon` (vòng tuần tra rảnh, mục 6e, `tools/itops/map-upkeep.mjs`) dựng theo cùng điều kiện.
- Mốc 26/11 19:54: 4.106 file, 30.407 nút, 75.816 cạnh, 29 s. Mức mới nhất: dòng cuối `~/BAN_DO/graph/build-log.txt`.
- Biến: `GRAPH_BUILD` (đường dẫn script), `GRAPH_LOG` (build-log), `MAP_GATE_NO_GRAPH=1` (tắt).

## Thứ tự làm việc
1. Query đồ thị.
2. SSH đọc đúng file/dòng (`mac-run.ps1`), không grep cả workspace.
3. Đồ thị cũ hơn 1 ngày là bất thường (đã có dựng tự động): xem `sre-status.json` mục `MAP_UPKEEP` trước khi `-Build` tay.

## Bẫy
- KHÔNG bật hook graphify: `graphify claude install` ghi hook PreToolUse vào `.claude/settings.json`, chặn hết Read/Grep trên PC (đã gặp 14/11). Lỡ bật thì `graphify claude uninstall`.
- KHÔNG chạy `graphify install` trên Mac (ghi vào `~/.claude/skills`, tầng đóng băng).
- `--out` của `extract` không được trỏ vào thư mục có `graph.json` do `merge-graphs` tạo.
- Script kit chép lặp ~57 lần nên query hay ra nhiều bản trùng: đọc cột `src=` để chọn đúng kit.
- Chỉ code được phân tích cục bộ. Docs/PDF/ảnh cần lượt ngữ nghĩa tốn hạn mức, không dùng cho đồ thị này.
- Đồ thị chỉ gồm code, KHÔNG chứa dữ liệu RM. Không thêm đường dẫn RM vào phạm vi dựng.

## Liên quan
[[studio-kits]] · [[kiem-chat-luong]] · [[trend]]
