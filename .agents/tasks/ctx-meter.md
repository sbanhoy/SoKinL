# Task: ctx-meter — đèn báo context 1 khung chat DSH

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=15
risk=normal
approved_by=lead
approved_at=2026-10-23T14:12+07:00
write_scope=tools/**
qc=test -x tools/ctx-meter.sh
qc=bash -n tools/ctx-meter.sh
qc=bash tools/ctx-meter.sh --self-test
qc=bash tools/ctx-meter.sh --brief | grep -qE '^CTX [0-9]+(\.[0-9])?k/[0-9]+k [0-9]+(\.[0-9])?% (OK|NOTICE|WARN|CRIT)$'
qc=bash tools/ctx-meter.sh --json | python3 -m json.tool >/dev/null
-->

## Mục tiêu
Viết `tools/ctx-meter.sh` (chmod +x) đọc transcript phiên DSH đang chạy, in ra 1 dòng ngắn cho biết context đã dùng bao nhiêu + mức cảnh báo, để lead cảnh báo anh đổi khung chat mới khi context quá dài.

## Dữ liệu nguồn (đã khảo sát, dùng đúng)
- File transcript: `$HOME/.dsh/sessions/*/<session-id>/session.v4.jsonl.zstd` (zstd; có bản `.jsonl` thường ở máy khác).
- Tìm session theo thứ tự: `--file PATH` → env `CTX_FILE` → env `DSH_SESSION_ID` glob → file `.jsonl*` mới nhất (mtime) dưới `$HOME/.dsh/sessions/*/*/`.
- Mỗi dòng JSONL có thể có `{"type":"assistant/message","data":{"usage":{"inputTokens":..,"outputTokens":..,"cacheReadTokens":..,"cacheWriteTokens":..,"totalTokens":..},"turn":N,"step":M}}`. Lấy bản ghi `assistant/message` **cuối cùng**.
- `ctx = inputTokens + cacheReadTokens + outputTokens` (xấp xỉ prompt của lượt kế tiếp). Cửa sổ: đọc từ event `{"type":"request/context","data":{"contextWindow":N}}` nếu có, mặc định 1048576.
- Chỉ đọc, không ghi ra ngoài `tools/`; không network; không cài gì.

## Yêu cầu chức năng
1. Ngưỡng mặc định: NOTICE=80000, WARN=150000, CRIT=250000; override bằng env `CTX_NOTICE`/`CTX_WARN`/`CTX_CRIT` hoặc cờ `--notice N --warn N --crit N`; `--window N` override cửa sổ.
2. Mức: `<NOTICE`=OK, `>=NOTICE`=NOTICE, `>=WARN`=WARN, `>=CRIT`=CRIT.
3. `--brief`: in đúng 1 dòng khớp regex `^CTX <used>k/<window>k <pct>% <LEVEL>$` (used 1 chữ số thập phân, window số nguyên k, pct 1 chữ số thập phân). Ví dụ: `CTX 34.8k/1024k 3.4% OK`
4. Mặc định: 1–2 dòng, có used/window/pct/level/turn/số step, và nếu ≥NOTICE thêm 1 dòng khuyên tiếng Việt đúng dấu (NOTICE: cân nhắc chat mới khi xong việc · WARN: nên đổi chat mới sau task hiện tại · CRIT: đổi ngay, lưu handoff trước).
5. `--json`: object `{ctx, prompt, output, window, pct, level, turn, steps, session, file, advice}`.
6. `--self-test`: tạo fixture tạm (zstd + jsonl) trong mktemp, assert ≥6 check (4 biên ngưỡng, JSON, brief, window) — in `SELFTEST ok (N checks)`, exit 0; fail exit 1; xoá temp.
7. Thiếu zstd / không parse được / không thấy usage: không crash, in `CTX 0k 0% UNKNOWN` (brief) hoặc tương đương, exit 0.
8. Hiệu năng: <2s với transcript 5MB. Chạy được với bash 3.2 (macOS), dùng python3 stdlib để parse.

## Acceptance (đo được)
- [ ] `tools/ctx-meter.sh` tồn tại, executable, `bash -n` pass.
- [ ] `--self-test` exit 0 với ≥6 check.
- [ ] `--brief` trên transcript thật: đúng regex, turn > 0.
- [ ] `--json` parse được bằng `python3 -m json.tool`.
- [ ] Không tạo file ngoài `tools/`; mọi `qc=` pass.
- [ ] Báo cáo JSON đúng schema.

## Ràng buộc
- Chỉ ghi `tools/**`. Không sửa `AGENTS.md`, `.agents/`, kit, `sokinl-ai/**`.
- Không cần đẹp; ưu tiên chính xác + output ngắn (dòng output sẽ nằm trong context chat, càng ngắn càng tốt).
