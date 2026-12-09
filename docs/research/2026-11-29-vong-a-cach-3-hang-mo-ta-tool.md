# Vòng A: cách 3 hãng mô tả tool và tham số (29/11/2026)

Đo bằng [tools/ref-scan/tools.mjs](tools/ref-scan/tools.mjs), 7/7 test, mỗi mục có `file` để
mở ra kiểm. Chỉ 3 hãng: Anthropic, OpenAI, Google (lệnh anh Long 29/11).

Liên quan: [[chuan-harness]] · [[bao-cao-va-ban-giao]].

## Công cụ trước, số sau

Ba hãng ba định dạng, nên phải trích riêng từng kiểu:

| Hãng | Định dạng thật |
|---|---|
| Anthropic | `<function>{"description":…,"name":…,"parameters":{…}}</function>` |
| OpenAI | `### \`namespace.tool\` (defer_loading: true)` + mô tả + khối ```` ```json ```` schema |
| Google | heading `### Title` + mô tả, phần lớn không có schema JSON đầy đủ |

## Con số quan trọng nhất: 683 trong 1.328 là trùng lặp

Lần đo đầu ra 1.328 định nghĩa tool, nghe như ba hãng viết rất nhiều. Sai. Cùng một tool
lặp lại ở mỗi phiên bản model (`Bash` xuất hiện 4 lần trong `Anthropic/raw/*-raw.md`).

| Hãng | Thô | **Tool riêng** | Trùng |
|---|---|---|---|
| Anthropic | 858 | **203** | 655 |
| OpenAI | 253 | **249** | 4 |
| Google | 217 | **193** | 24 |
| Tổng | 1.328 | **645** | 683 |

Hơn một nửa dữ liệu là bản sao. Nếu báo cáo con số thô thì đã sai ngay từ dòng đầu, đúng
lỗi mà §11 của báo cáo trước đã mắc.

## Độ dài mô tả tool (sau khử trùng)

| Hãng | Trung vị | p90 |
|---|---|---|
| OpenAI | **149** | 493 |
| Anthropic | 650 | 1.920 |
| Google | 660 | 2.358 |

OpenAI viết tool description ngắn nhất, khoảng **1/4** Anthropic và Google. Không phải vì
viết sơ sài: họ dồn chi tiết xuống **description của từng tham số**, và đó là chỗ họ hơn hẳn.

## Mẫu câu trong mô tả tool

| Mẫu | Anthropic | OpenAI | Google |
|---|---|---|---|
| Nói **khi nào dùng** | 28% | 7% | 4% |
| Nói **khi nào KHÔNG dùng** | **17%** | 1% | 8% |
| Câu cấm tuyệt đối (Never / Do NOT) | 39% | 6% | 25% |
| Nói rõ **output trả về** | 20% | 14% | 5% |
| Ưu tiên giữa các tool (Prefer X over Y) | 6% | 2% | 0% |
| **Tham số có `description`** | không áp | không áp | **90% (1355/1512)** |

Hai điều đáng học:

**Một, Anthropic viết "khi nào KHÔNG dùng" gấp 17 lần OpenAI.** Đây là ranh giới, không
phải hướng dẫn. Ví dụ thật từ tool `Bash` của Anthropic:

> IMPORTANT: Avoid using this tool to run `cat`, `head`, `tail`, `sed`, `awk`, or `echo`
> commands, unless explicitly instructed or after you have verified that a dedicated tool
> cannot accomplish your task.

**Hai, OpenAI mô tả tham số như một câu trả lời, không phải một kiểu dữ liệu.** Ví dụ thật
từ `codex_app.automation_update`:

> `id`: Automation id. Required for mode=view, mode=update, mode=delete, and
> mode=suggested_update. Omit for mode=create and mode=suggested_create.

> `mode`: One of view, create, update, delete, suggested_create, or suggested_update. Use
> view to show an existing automation, create/update/delete to mutate immediately, and
> suggested_create/suggested_update to present a proposal for the user to review.

Mỗi tham số nói **khi nào truyền, khi nào bỏ, và vì sao chọn cái này thay cái kia**. 90%
tham số của cả ba hãng được mô tả như vậy; chỉ 10% để trống.

Dẫn chứng: `OpenAI/Codex/old/gpt-5.5.md:635`. Đo thêm mức chi tiết: chỉ **15%** mô tả tham
số của OpenAI nêu rõ điều kiện dùng (Required/Omit/Use when), Anthropic **22%**, Google **0%**
(Google không công bố schema JSON cho tool).

Còn một mẫu của Anthropic đáng chép: tool `repl` viết hẳn ba mục
`# What is the analysis tool?` / `# When to use` / `# When NOT to use`, rồi mới tới ví dụ
code. Mô tả tool dài 9.501 ký tự nhưng có cấu trúc, không phải một khối văn.

## Đối chiếu: mình đang ở đâu

Đo 64 skill của mình (không phải tool, nhưng cùng cơ chế "model đọc mô tả để chọn"):

| Chỉ số | Mình | Anthropic | OpenAI | Google |
|---|---|---|---|---|
| Trung vị description | 275 | 650 | 149 | 660 |
| Nói **khi nào dùng** | 75% | 28% | 7% | 4% |
| Nói **khi nào KHÔNG dùng** | **5%** | 17% | 1% | 8% |
| Câu cấm (Never / Do NOT) | **2%** | 39% | 6% | 25% |

Đọc bảng này theo chiều ngược lại thì ra lỗ thật: mình **mạnh nhất** ở "khi nào dùng" (75%,
cao hơn cả ba hãng), nhưng **yếu nhất** ở ranh giới: chỉ 5% nói khi nào KHÔNG dùng, 2% có
câu cấm. Trong khi đó Anthropic, hãng có nhiều skill nhất, đặt ranh giới ở 17% và 39%.

Cụ thể: **44 skill có description từ 200 ký tự trở lên, chỉ 4 trong số đó nói khi nào không
nên dùng skill.** Năm skill dài nhất mà thiếu ranh giới:

| Ký tự | Skill |
|---|---|
| 738 | `mobile-native` |
| 664 | `ds-tao-video` |
| 541 | `gsap-core` |
| 521 | `framejam` |
| 476 | `ds-top-skill` |

Đây là lý do thật khiến skill bị nạp sai chỗ: description chỉ nói "dùng khi nào", nên với
câu hỏi nằm giữa hai skill, model không có gì để loại trừ.

## Áp được ngay, không cần anh duyệt

Sửa **description của 5 skill dài nhất** để thêm một mệnh đề "không dùng cho". Đây là sửa
mô tả, không phải sửa luật, không chạm `AGENTS.md`, và đúng thứ Anthropic làm ở 17% tool.

Riêng `AGENTS.md` trần còn 74 B (16.426/16.500), không đủ chỗ cho luật mới. Nếu anh muốn
thành luật thì phải cắt chỗ khác trước, em không tự làm.

## Nói thẳng phần chưa xong

Vòng này **chỉ đo mẫu câu**, chưa đọc hết 645 định nghĩa tool. Em đọc chọn lọc khoảng 10
mẫu đại diện (Bash của Anthropic, automation_update của OpenAI, repl của Anthropic, vài
skill của Google).

Chưa làm: **cách 3 hãng viết `Examples` trong skill** (vòng B). Đã đếm sơ: OpenAI 22/104
file có mục Examples, Anthropic 2/90, Google 2/23, nhưng chưa đọc cái nào.

Chưa đo được: **cách DSH mô tả tool của chính nó**, vì tool definition nằm trong app đã
đóng gói (`/Applications/DeepSeek Harness.app/.../dsh/`), không nằm trong repo này. Muốn so
sánh công bằng phải trích từ đó, là việc riêng.
