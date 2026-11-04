# Test công bằng 3 look: cùng 1 script khoá, 3 renderer

- nguồn: anh Long 2026-11-01 — "so công bằng cùng một câu chữ, không dùng lại nội dung cũ".
- mục đích: chọn look/engine cho hệ kit **bằng mắt anh**, không bằng lời worker.
- trạng thái: **đang render** (task `.agents/tasks/look-test-3-script.md`, script khoá ở §0 của task).
- prompt thiết kế khung kịch bản để tái dùng: `.agents/prompts/SCRIPT-TEMPLATE-PROMPT-v2.md` (cho anh gửi Claude).

## Đầu vào (khoá cứng)
1 file `scripts/lock-<id>.json` = `storyboard.json` + `script.json` + hash sha256.
**Luật: text trong 3 video phải giống nhau 100%** — không engine nào được tự đổi chữ, thêm chữ, bỏ chữ.
Kiểm tự động: `python3 tools/kit-gate/script-lock.py --lock scripts/lock-<id>.json --check <project>/data/storyboard.json`
(cần viết — so từng chuỗi, exit 1 nếu lệch 1 ký tự).

## 3 video
| Video | Engine | Look | Ghi chú |
|---|---|---|---|
| **A** | HyperFrames (`agentvid-motion-tech-brief-9x16`) | nền teal tối, bảng sơ đồ | look hiện tại của 9 kit |
| **B** | HyperFrames (`agentvid-motion-tech-type-9x16`) | giấy ngà, chữ là nhân vật chính | kinetic **trên cùng máy** với A → áp theme rẻ |
| **C** | Remotion (`agentvid-motion-kinetic-type-9x16`) | giấy ngà, 22 card chữ | kinetic **khác máy** → áp toàn bộ = migrate |

Cả 3: 1080×1920 @30fps, 10s, music-only (cùng 1 file nhạc để so sánh công bằng), không voice.

## Đo (ghi vào `out/look-test/qc.json`)
1. Gate pixel: `python3 tools/kit-gate/qc-frames.py --dir <frames> --min-bbox 0.40 --min-std 26 --safe-top 300 --safe-bottom 1620 --min-bottom 1450 --max-bbox-width 0.92`
2. SSIM giữa 2 frame liền nhau ở cảnh tĩnh (kiểm shimmer): `ffmpeg -i A.mp4 -vf "select='eq(n,30)+eq(n,31)',ssim" -f null -`
3. Soi crop 1:1 mép chữ màu (kiểm viền JPEG) — cắt 400×400 vùng chữ cam/đỏ, phóng 2×, soi bằng model vision.
4. Điểm look 0–10 do **DSH** soi (không phải worker tự chấm).
5. Thời gian render + dung lượng file (chi phí vận hành).

## Cách anh chấm
Xem 3 video cùng lúc, chấm theo 4 tiêu chí: (1) chữ đọc được ngay khung đầu, (2) độ "đắt tiền", (3) nhịp có lực không, (4) có muốn xem hết 10s không.
Anh chốt: A làm gốc + B làm theme option / hay C làm chuẩn mới.

## Luật chơi (tránh tự lừa)
- Không dùng lại nội dung cũ — script mới hoàn toàn, cùng 1 script cho cả 3.
- Không chỉnh tay từng video để "cho đẹp" — cùng tham số theme, sai thì sửa ở theme rồi render lại cả 3.
- Không so bằng ảnh chụp khác thời điểm: chọn đúng 3 mốc giây (1.0 / 4.0 / 8.0) cho cả 3.
