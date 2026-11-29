---
loai: quy-trinh
cap_nhat: 2026-11-29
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
| 1 Khế ước | `$WS/AGENTS.md` | Việc này làm được trên máy khác? Có → khu 1 | ≤ 18,5 KB | 18,5 KB, đạt |
| 2 Dữ kiện máy | `$WS/AGENTS.local.md` | `--help` của script trả lời được? Được → bỏ khỏi đây | ≤ 11 KB | 7,9 KB, đạt |
| 3 Bản đồ | `$WS/map/` | Có `cap_nhat` + `chu_so_huu`? Chưa → không vào | 1 ghi chú ≤ 3 KB | 50 ghi chú |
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

## Mỗi dòng cấm phải có cửa cho phép

Cấm trần trụi thì agent hoặc đứng im, hoặc lách. Nguồn: prompt Claude Code (repo system_prompts_leaks)
có 61 dòng nêu điều kiện cho phép, nhiều dòng có cả cấm lẫn cửa trong cùng câu.

Định nghĩa "dòng cấm" đúng (hẹp): dòng bắt đầu bằng `- ` và 22 ký tự đầu sau `- ` chứa
`CẤM|Cấm|Không|KHÔNG|Đừng`. Định nghĩa rộng (mọi dòng chứa chữ "không") đếm cả câu khẳng định,
thổi số lên 47; đừng dùng.

Kiểm: `node tools/night/checks/check-door-coverage.mjs` (exit 0 = mọi dòng cấm có cửa).
Đo 29/11: **2 dòng cấm, 2 có cửa**. Bộ kiểm có khoá gate-lock, kèm tự kiểm để không pass khống.

## Ranh giới đang bị xoá, và cách chặn

- Luật quy trình mới phải vào khu 1 (git), dữ kiện riêng máy vào khu 2. Câu hỏi kiểm: clone sang máy khác còn đúng không?
- Mục chỉ còn con trỏ ("đã lên §X") là sediment, xoá. Chuyển fact thật đi trước, rồi mới xoá.
- Cấm viết dạng phủ định khi diễn đạt được bằng câu khẳng định. Ngoại lệ: guardrail cứng, hậu quả không sửa được, liệt kê ở dưới.

## Mười sáu guardrail cứng (giữ dạng cấm)

Bí mật và khoá; CẤM ghi/chạy trong `skills/minimal-talking-head/` tới 15/12/2026 (§16); CẤM đọc dữ liệu RM ngân hàng;
tên ngân hàng và nội dung tiền bạc; bản quyền và nhãn AI; tự làm R3; ghi ngoài `write_scope`;
render song song toàn máy; xoá backup chưa kiểm; xoá dữ liệu chưa có bản sao đã kiểm;
merge `main`; push `feat/*` khi chưa duyệt; gọi `gflow` ngoài `gflow_gate.py`;
tự sửa `$WS/AGENTS.md` và bộ kiểm (`gates/`, `checks/`); đọc `ds-gu-anh-long` khi chưa gõ đúng cú pháp.

## Đo lại chuẩn này còn đúng

```bash
wc -c "$WS/AGENTS.md" "$WS/AGENTS.local.md" ~/.dsh/AGENTS.md
wc -l "$WS/.ecc/memory/project/lessons/"*.md | tail -1
python3 "$WS/tools/skill-tiers.py" | head -3
python3 "$WS/tools/map-lint.py" "$WS/map"
```

## Liên quan
[[giao-viec-dsh]] · [[bao-cao-va-ban-giao]] · [[kiem-chat-luong]] · [[thu-tu-uu-tien]]
