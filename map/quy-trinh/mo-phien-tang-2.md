---
loai: quy-trinh
cap_nhat: 2026-12-08
nguon: plans/claudeteam-th-suy-ngh-polished-fox.md §2; $WS/AGENTS.md §13; CLAUDE.md
chu_so_huu: claude-team-pc
---
# Mở phiên tầng 2 (Claude Code trên Mac)

Xem vai trò ở [[tang-2-claude-mac]].

## Mở
1. Trong app Claude desktop trên PC, tab Code, chọn môi trường SSH "Macmini".
2. Đặt thư mục làm việc: `~/VScode/Content Creater`. KHÔNG `~/Documents` (TCC chặn phiên SSH).
3. Model Sonnet 5.5, effort medium. Không bật fast mode, không `max`.
4. Tên phiên: ≤24 ký tự, dùng cho `DSH_SESSION_ID` (vd `t2-don-o-2611`).

## Mở từ xa (Remote Control, từ 25/11/2026)
- Máy chủ `com.sokinl.claude-rc` chạy 24/7 trên Mac (xem [[dich-vu]]). Anh mở claude.ai/code hoặc app Claude trên điện thoại → môi trường **SoKinL Mac** (`content-creater`) → phiên mới chạy thẳng trong `$WS`, PC tắt cũng được.
- Phiên mở từ xa = **tầng 2**, không phải chỉ huy thứ hai. Mọi lệnh hỏi anh duyệt (`--permission-mode default`). R3 vẫn chỉ làm khi anh nói rõ.
- Luật chặn đọc RM ở `~/.claude/settings.json` (cấp user Mac, `permissions.deny`): `data/company`, `labs/vay-*`, `rm-bridge*`, `rm-snapshot*`. Rào mềm: không chặn script tự mở file.
- **Nghiệm thu 25/11 22:15 (ĐẠT):** anh mở phiên từ điện thoại → phiên chạy trên Mac trong `$WS` (transcript `~/.claude/projects/-Users-luongthanhvanlong-VScode-Content-Creater/57b630a5-*.jsonl`); `df` ra 29 GiB trống; `cat` file mồi `/tmp/canary-rm/data/company/canary.txt` bị chặn ("blocked by a deny rule" — luật chặn cả `cat` trong Bash); `/tmp/canary-rm/ok.txt` đọc được. Lưu ý: phiên Mac mở ra đã ~90k token ngữ cảnh (hook + skill cấp user trên Mac) → mỗi phiên từ điện thoại tốn hạn mức Team đáng kể.
- Đăng nhập Claude trên Mac: gói Team (25/11). Hết hạn đăng nhập thì chạy `bash ~/claude-bridge/rc/dang-nhap.sh` qua `ssh -t` (anh gõ mật khẩu Mac + mã đăng nhập).

## Mở bài đầu phiên (turn đầu)
Biến `$WS` do `mac-run.ps1` nạp sẵn, trong phiên Claude Code có thể chưa có (chưa xác minh). Tự đặt cho chắc:
```
export WS="$HOME/VScode/Content Creater"; cd "$WS"; sed -n 1,30p AGENTS.md
bash tools/scope-claim.sh status
ls .agents/state/HANDOFF-LATEST.md && head -40 .agents/state/HANDOFF-LATEST.md
```
Đọc tiếp file HANDOFF mới nhất. Chưa xác minh tên file mới nhất, dùng `ls -t .agents/state/HANDOFF-*.md | head -3`.

## Giao việc cho phiên
- Từ PC viết yêu cầu cụ thể: việc, `write_scope`, bậc rủi ro, điều kiện dừng, nơi ghi RESULT.
- Việc R3: phiên chỉ chuẩn bị, anh bấm. Xem [[r0-r3]].
- Việc dọn ổ: theo luật an toàn: đường dẫn tuyệt đối, `[ -d ]`, `lsof +D` rỗng, không có render (`pgrep ffmpeg|remotion|hyperframes|chrome|node`), `df` sau mỗi bước, log vào `~/cleanup-2026-11-xx.log`.

## Trước khi ghi
- `bash tools/scope-claim.sh claim <thư-mục> "<việc>"` với `DSH_SESSION_ID` đã đặt.
- Không đụng [[vung-cam]].

## Kết thúc phiên
- `bash tools/chat-handoff.sh new "<tiêu đề>"` (≤60 dòng). Tự trả hết khoá.
- Ghi lại theo [[bao-cao-va-ban-giao]].
- Hết phiên mà việc chưa kiểm thì ghi "chưa nghiệm thu".

## Giới hạn
- Dùng chung hạn mức Team: mỗi video QC một lượt. Kiểm `get_usage` trước việc nặng.
- Không bật goal auto-continuation. Nhịp: spec, duyệt, verify, báo cáo.
- Chat có người: dưới 50k token/bước, dưới 100 bước, đo bằng `bash tools/ctx-meter.sh --brief` (AGENTS.md §0.2 mục 5, đối chiếu 26/11). Ngưỡng đèn máy này: NOTICE 80k, WARN 150k, CRIT 250k trên 1M (`AGENTS.local.md` §11).
