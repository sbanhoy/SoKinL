---
loai: quy-trinh
cap_nhat: 2026-12-08
nguon: $WS/AGENTS.md (§12, §13.6); $WS/AGENTS.local.md (đo 28/11 trước khi dọn); $WS/.agents/backup/agents-chuan-7-khu-20261128/; .agents/task-template.md; docs/superpowers/specs/2026-11-28-chuan-harness-7-khu-design.md; phân tích system prompt Anthropic/OpenAI/Google trong docs/research/2026-11-28-tiktok-he-thong-prompt-ai.md
chu_so_huu: chi-huy
---
# Chuẩn harness: bảy khu

Mỗi dòng luật chỉ thuộc MỘT khu. Khu khác muốn nhắc thì trỏ tên khu, không chép nội dung.
Phép thử áp theo thứ tự 0 → 7; khu đầu tiên trả lời "có" là chủ của dòng đó. Không khu nào
nhận thì xoá dòng ấy.

## Bảng khu và phép thử

| Khu | Nơi | Phép thử một câu | Ngân sách | Đo 28/11 |
|---|---|---|---|---|
| 0 Luật giọng | `~/.dsh/AGENTS.md` | Clone sang máy khác còn đúng? Không → không thuộc đây | ≤ 4 KB | 3,4 KB, đạt |
| 1 Khế ước | `$WS/AGENTS.md` | Việc này làm được trên máy khác? Có → khu 1 | ≤ 19 KB | 18,9 KB, đạt |
| 2 Dữ kiện máy | `$WS/AGENTS.local.md` | `--help` của script trả lời được? Được → bỏ khỏi đây | ≤ 11 KB | 7,7 KB, đạt |
| 3 Bản đồ | `$WS/map/` | Có `cap_nhat` + `chu_so_huu`? Chưa → không vào | 1 ghi chú ≤ 3 KB | 52 ghi chú |
| 4 Thẻ vai | `$WS/.agents/roles/*/CARD.md` | Việc của đúng vai đang chạy? | ≤ 4 KB/thẻ | 3,2-4,0 KB, đạt |
| 5 Task | `$WS/.agents/tasks/<id>.md` | Chỉ đúng một task này? | không đặt | `effort=` đã bỏ |
| 6 Skill | `~/.agents/skills` | Dùng lại được dự án khác? Có → skill | HOT ≤ 25 | 31, nợ |
| 7 Ký ức | `$WS/.ecc/memory/project/lessons/` | Còn đúng sau 1 tháng? Có → ghi | 1 fact ≤ 20 dòng | 48 bài, có chỉ mục |

## Khu 7: ký ức chạy bằng ECC
Không dựng kho thứ hai. Kho đã có: `.ecc/memory/project/lessons/`, gitignored (`.gitignore:159`),
ghi bằng `tools/brain/ecc.sh`. Hai thẻ vai `tho` và `truc-ca` đã dặn chạy
`bash tools/brain/ecc.sh memory search "<2-3 từ khoá>" --limit 3` đầu phiên.

- Đọc: đầu phiên chat, hoặc khi cần bài học cũ, chạy `ecc.sh memory search "<từ khoá>"`.
- Ghi: chỉ khi lỗi đã gặp + cách sửa mà kho chưa có. Một bài một lần, tối đa 1 lần mỗi run.
- Không lưu: khoá, token, đường dẫn bí mật, nội dung task, dữ liệu RM.

## Năm khu, chép từ Codex
Nguồn: `gpt-6.2-astra.md` trong repo system_prompts_leaks. Mỗi khu một ranh giới, không lẫn.
Khác bảng bảy khu ở trên (bảy khu là *nơi luật sống*, năm khu này là *luật nói về cái gì*).

| Khu | Mục trong `AGENTS.md` | Câu hỏi lọc |
|---|---|---|
| Việc của người dùng | §2, §4, §6 | Việc này phục vụ đầu ra gì? |
| Làm việc với anh | §3, §11, §13.4, §13.5 | Anh đọc, anh hiểu cái gì? |
| Cách làm ra việc | §0, §0.1, §0.2, §1, §5, §9, §10, §12, §13, §14 | Máy và agent phối hợp thế nào? |
| Hành động phá huỷ | §16, §5 (bí mật), §14.1 (gate) | Sai là không lùi được? |
| Dùng skill | §1, §13.1 | Việc này đã có skill chưa? |

Luật chống tự bịa (Codex, "Rules for getting work done", dịch sát): đừng dựng yêu cầu, quy tắc
hay chính sách để chặn hoặc hoãn việc, đổi cách người dùng làm, hay thu hẹp đầu ra. Một phòng xa
em tự chọn, một ví dụ em bắt chước, một luật của task trước không thành bắt buộc, trừ khi lệnh
người dùng, chính sách đang áp, hoặc phụ thuộc kỹ thuật thật đòi hỏi. Luật tự dựng mà cản việc
thì sửa ở gốc rồi làm tiếp. Áp cả cho chỉ dẫn để lại trong code, runbook, automation.

## Luật nào có máy kiểm đứng sau

`node tools/night/checks/check-rule-coverage.mjs` trích mọi dòng luật trong `AGENTS.md`, lấy dấu vết
(đường dẫn, tên script, tên lệnh), tìm trong 117 file bộ kiểm. Đo 29/11 sau khi gộp: **44 dòng luật, 36 có máy kiểm,
0 dòng không có máy kiểm, 8 dòng cần người duyệt** (chọn skill, số liệu/license, phân loại tin nhắn).
Script ghi rõ 8 lý do đó trong mảng `KHONG_THE_KIEM`, và tự cảnh báo nếu ánh xạ trỏ tới bộ kiểm không tồn tại.

Luật không có máy kiểm thì chỉ là lời hứa. Thêm luật mới thì thêm một dòng vào `ANH_XA` hoặc
`KHONG_THE_KIEM`, khoá theo **chuỗi** trong dòng luật, không theo số dòng: số dòng đổi mỗi lần sửa file.
Script tự cảnh báo nếu một khoá không khớp dòng nào (khoá chết) hoặc trỏ tới bộ kiểm không tồn tại.

## Luật trung thực, và bộ kiểm giữ chúng

29/11: ngưỡng có lúc nới lên 30.500 B khi thêm hai luật mới, rồi gộp 5 luật trung thực thành MỘT dòng
(mỗi luật vẫn nêu tên) nên về lại **29.634 B**, trả ngưỡng về 30.000. Bài học: file luật đầy thì gộp theo họ luật trước, rồi tách mục lớn sang `map/`, đừng nới ngưỡng.
29/11 bước 2: tách §13 (3.365 B) sang `cong-quy-trinh.md`, `AGENTS.md` còn 16.016 B, always-on 27.067 B.

Rút từ `Misc/amp-code.md`, `Misc/docker-gordon-ai.md`, `Anthropic/claude-code/claude-code-sonnet-4.6.md`:

1. **Báo cáo đúng sự thật.** Test fail nói fail kèm output; không chạy kiểm thì nói không chạy.
   Cấm nói "mọi test xanh" khi output đỏ, cấm bỏ check hay hard-code để ép xanh, cấm gọi việc dở là xong.
2. **Kiểm theo độ rủi ro.** Lỗi chính tả khỏi kiểm; sửa cục bộ kiểm hẹp; đụng hợp đồng chung kiểm rộng;
   đọc và khảo sát bỏ kiểm. Chọn phép kiểm hẹp nhất vẫn đủ đổi kết luận.
3. **Không tường thuật việc suôn sẻ.** Build hay test xanh thì đi tiếp, không "Tuyệt vời",
   không "Bây giờ em sẽ"; chỉ nói khi lỗi hay đổi hướng.

Bộ kiểm `node tools/night/checks/check-honesty-rules.mjs` (có khoá gate-lock) giữ cả năm luật ở `AGENTS.md` §5 (ba luật trên, cộng nhận lỗi không tự hạ và không tự bịa luật): xoá một luật
thì nó FAIL. Đã thử thật: xoá dòng "Không tường thuật" → FAIL (1 thiếu); khôi phục → PASS.

## Mỗi dòng cấm phải có cửa cho phép
Cấm trần trụi thì agent hoặc đứng im, hoặc lách. Nguồn: prompt Claude Code (repo system_prompts_leaks)
có 61 dòng nêu điều kiện cho phép, nhiều dòng có cả cấm lẫn cửa trong cùng câu.

Định nghĩa "dòng cấm" đúng (hẹp): dòng bắt đầu bằng `- ` và 22 ký tự đầu sau `- ` chứa
`CẤM|Cấm|Không|KHÔNG|Đừng`. Định nghĩa rộng (mọi dòng chứa chữ "không") đếm cả câu khẳng định,
thổi số lên 47; đừng dùng.

Kiểm (trong `tools/night/checks/`, có khoá gate-lock, kèm tự kiểm để không pass khống):
`check-door-coverage` (dòng cấm có cửa) · `check-honesty-rules` (5 luật trung thực) ·
`check-rule-coverage` (luật nào có máy kiểm) · `check-gu-ledger` · `check-skill-frontmatter` ·
`no-rule-lost.test.mjs` + `rules-before.txt` · `check-untrusted-data` · `verify-chuan-harness.mjs`.

**Phạm vi phải phủ cả `map/`** (29/11): hai bộ kiểm trên từng chỉ đọc `AGENTS.md` nên `map/` có
**64 dòng cấm thiếu cửa** chưa ai đo (nay 71 dòng cấm, 17 có cửa, 50 miễn có lý do). `--all` phủ `AGENTS.md` + `map/**`. Chi tiết, số đo và bẫy
`process.exit` cắt cụt stdout: báo cáo 29/11 và `check-stdout-flush.test.mjs`.

## Ranh giới đang bị xoá, cách chặn
- Luật quy trình mới vào khu 1 (git), dữ kiện riêng máy vào khu 2. Kiểm: clone máy khác còn đúng không?
- Mục chỉ còn con trỏ ("đã lên §X") là sediment, xoá: chuyển fact thật đi trước. Viết câu khẳng định khi được; ngoại lệ là guardrail cứng ở dưới.

## Mười sáu guardrail cứng (giữ dạng cấm)

Bí mật và khoá; CẤM DSH ghi/chạy trong `skills/minimal-talking-head/` tới 15/12/2026 (§16); CẤM đọc dữ liệu RM ngân hàng;
tên ngân hàng và nội dung tiền bạc; bản quyền và nhãn AI; tự làm R3; ghi ngoài `write_scope`; render song song toàn máy;
xoá backup chưa kiểm; xoá dữ liệu chưa có bản sao đã kiểm; merge `main`; push `feat/*` khi chưa duyệt;
gọi `gflow` ngoài `gflow_gate.py`; tự sửa `$WS/AGENTS.md` và bộ kiểm (`gates/`, `checks/`); đọc `ds-gu-anh-long` sai cú pháp.

## Đo lại chuẩn này còn đúng
```bash
wc -c "$WS/AGENTS.md" "$WS/AGENTS.local.md" ~/.dsh/AGENTS.md
wc -l "$WS/.ecc/memory/project/lessons/"*.md | tail -1
python3 "$WS/tools/skill-tiers.py" | head -3
python3 "$WS/tools/map-lint.py" "$WS/map"
```

## Liên quan
[[giao-viec-dsh]] · [[bao-cao-va-ban-giao]] · [[kiem-chat-luong]] · [[thu-tu-uu-tien]]
