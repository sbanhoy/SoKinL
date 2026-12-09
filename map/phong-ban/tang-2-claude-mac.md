---
loai: phong-ban
cap_nhat: 2026-12-08
nguon: plans/claudeteam-th-suy-ngh-polished-fox.md §2, §7.5; journal wf_b60d7401 (mac-org); AGENTS.local.md
chu_so_huu: claude-team-pc
---
# Tầng 2: phiên Claude Code trên Mac

Là "tay" của [[chi-huy]]. Không phải quản lý riêng.

## Là gì
- Phiên Claude Code mở từ app PC, qua môi trường SSH tên "Macmini".
- Đọc và sửa file tại chỗ trên Mac. Không kéo về PC.
- Model Sonnet 5.5, effort medium.
- Dùng chung hạn mức Team. Mỗi video chỉ QC một lượt.

## Thư mục làm việc (quan trọng)
- cwd: `~/VScode/Content Creater` (= `$WS`, đầy đủ `/Users/luongthanhvanlong/VScode/Content Creater`).
- KHÔNG dùng `~/Documents`. macOS TCC chặn phiên SSH đọc `~/Documents`. Mọi thứ để trong `$WS`.
- Lưu ý: vài tài liệu cũ (vd `.agents/CMDCODE-PROVIDER.md`) còn ghi đường dẫn `~/Documents/VScode/...`. Coi là cũ.
- Luật workspace: chỉ làm trong `Content Creater`. Ngoại lệ có luật riêng: `~/.agents/skills`, `~/.claude/skills` (chỉ cài/mirror), `~/.dsh/AGENTS.md`, `/tmp`. Nguồn: `AGENTS.local.md` §0.

## Việc phù hợp
- IT, dọn ổ, sửa cầu `~/claude-bridge/`, sự cố.
- Đọc log dài, QC nhìn (ffprobe, soi khung hình, lệch hình-tiếng).
- Việc cần đọc file lớn tại chỗ.

## Việc không làm
- Không đụng `skills/minimal-talking-head/` (xem [[vung-cam]], [[pro-ca-nhan]]).
- Không sửa `~/.claude/skills/**` (đóng băng).
- Không sửa `AGENTS.md` khi anh chưa duyệt.
- Không đọc file có khoá (xem [[bi-mat]]).
- Việc R3: dừng, chờ anh.

## Luật ghi
- Trước khi ghi một thư mục: `bash tools/scope-claim.sh claim <thư-mục> "<việc>"`.
- Thấy `BỊ GIỮ` thì dừng, báo.
- Cuối phiên: `bash tools/chat-handoff.sh new "<tiêu đề>"` (xem [[bao-cao-va-ban-giao]]).
- Bắt đầu phiên xem [[mo-phien-tang-2]].

## Không có sẵn / chưa xác minh
- Obsidian: đã cài trên Mac mini 08/12/2026 (`brew install --cask obsidian`), vault = `$WS/map/`. Mọi agent chạy trên Mac, PC chỉ SSH vào.
- Claude Code trên Mac: kế hoạch v3 §2 và §7.5 coi là có (chạy qua môi trường SSH). `CLAUDE.md` (PC) còn ghi "Mac không cài Claude Code", kế hoạch ghi cần sửa. Trạng thái cài đặt chính xác: chưa xác minh.
