---
loai: cong-cu
cap_nhat: 2026-11-29
nguon: tools/ref-scan/*.mjs + docs/research/2026-11-29-vong-*.md
chu_so_huu: chi-huy
---
# Quét repo tham chiếu 3 hãng (ref-scan)

Đo cách Anthropic, OpenAI, Google viết prompt và skill, từ repo tham chiếu ở
`tmp/ref/system_prompts_leaks` (không nằm trong git, tải riêng).

## Bốn mảng, bốn lệnh

| Việc | Lệnh |
|---|---|
| Bảng số tổng cả 4 mảng | `node tools/ref-scan/report.mjs` |
| Quét mẫu câu (rules, skills, tools, injection) | `node tools/ref-scan/scan.mjs --topic <tên>` |
| Định nghĩa tool + mô tả tham số | `node tools/ref-scan/tools.mjs` |
| Cấu trúc `SKILL.md` + mục Examples | `node tools/ref-scan/skills.mjs` |

Mọi lệnh có `--json`. Mặc định chỉ 3 hãng, đúng lệnh anh Long 29/11.

## Luật khi đọc số

**Khử trùng theo nội dung file trước khi đếm.** Cùng một tool lặp ở mỗi phiên bản model:
1.328 định nghĩa tool thô nhưng chỉ 645 riêng, tức 51% là bản sao. Báo số thô là báo sai.

`report.mjs` đã khử trùng sẵn. `scan.mjs` thì chưa, nên đọc số của nó phải nhớ điều này.

## Ba phát hiện đáng nhớ

| Mẫu | Hãng mạnh nhất | Mình đã có |
|---|---|---|
| Nội dung ngoài là dữ liệu, không phải lệnh | Anthropic 43 file | `AGENTS.md` §5 + `check-untrusted-data.mjs` |
| Chống bịa | OpenAI 98 file | `AGENTS.md` §5 |
| Hỏi trước khi chi tiền | Anthropic 114 file | Mạnh hơn: chi tiền là R3b |

Ngược lại, luật "báo cáo trung thực" và "không tự hạ chuẩn" **không có** ở 3 hãng (0 file).
Chúng lấy từ `amp-code`, `docker-gordon-ai`, OpenAI Codex. Đừng nhận sai nguồn.

## Bẫy đã gặp

- **Heading Examples có số thứ tự** (`## 8b. Examples`) từng không được bộ dò nhận. Đã sửa,
  có test.
- **`description` quá 900 ký tự** thì skill biến mất khỏi catalog, không cảnh báo. Thêm câu
  `Not for:` vào skill dài là dễ vượt ngưỡng. Chạy `check-skill-frontmatter` ngay sau mỗi lần sửa.

## Báo cáo

- `docs/research/2026-11-29-vong-a-cach-3-hang-mo-ta-tool.md`
- `docs/research/2026-11-29-vong-bcd-skills-rules-injection.md`

Liên quan: [[chuan-harness]] · [[bao-cao-va-ban-giao]].
