---
loai: ghi-chu-nghien-cuu
cap_nhat: 2026-11-28
nguon: https://vm.tiktok.com/ZSsDt2vLQ/ (bài @mocpro123, 77s, đăng 28/11/2026 11:24)
doi_chieu: tmp/ref/system_prompts_leaks (clone 28/11/2026, commit HEAD 26/11/2026)
chu_so_huu: chi-huy
---

# Video TikTok "Kho system prompts 72.800 sao": đối chiếu với repo gốc

Video 77 giây, 13 cảnh, bán ý "ba hãng lớn rèn kỷ luật từng dòng". Đây là bản đối chiếu
từng khẳng định của video với file thật trong repo, để không lặp lại con số hoặc câu trích sai.

## 1. Những gì video nói đúng

| Video nói | Kiểm trong repo | Kết luận |
|---|---|---|
| Claude cấm "khen sáo rỗng" | `Anthropic/claude-opus-5.5.md:468`: "give uncritical validation or flattery, or hold back disagreement or substantive criticism" | Đúng, nguyên văn |
| Claude khuyên tránh "gạch đầu dòng máy móc" | `claude-opus-5.5.md:131`: "responds in prose rather than lists or bullets unless asked" | Đúng |
| Google có bảng `EFFORT LEVEL` | `Google/reasoning-effort.md` dòng 3 + bảng 7 model | Đúng nguyên bảng |
| OpenAI cấm "NEVER explain compliance" | `OpenAI/gpt-5.5-thinking.md:121` | Đúng nguyên văn |
| OpenAI cấm "promise background work" | `gpt-5.5-thinking.md:101`: "Never promise to do background work unless calling the automations tool" | Đúng |
| OpenAI "ask the user instead of guessing" | `gpt-5.5-thinking.md:564` | Đúng, nhưng câu này nằm trong namespace `automations`, không phải luật chung |
| Kho có ~17.300 từ mỗi file | `gpt-5.5-thinking.md` = 17.297 từ | Đúng |

## 2. Những gì video nói sai hoặc làm quá

**Sai số sao.** Video ghi "72.800 sao". API GitHub ngày 28/11/2026 trả 73.191 sao, 11.914 fork.
Chênh 391, không lớn, nhưng video chốt số cứng trong tiêu đề nên đọc lại là thấy lệch.

**Câu trích bị bịa.** Cảnh 8 (giây 40-47) trích "Claude Code":

> Read and understand existing file context carefully before proposing or making any code edits.

Em grep toàn repo 2.262 file: **không tồn tại câu này**. Câu thật trong `claude-code-opus-4.8.md`
nằm ở định nghĩa công cụ, không phải lời khuyên:

- dòng 1687: "You must Read the file in this conversation before editing, or the call will fail."
- dòng 3321: "Overwriting an existing file you haven't Read will fail."

Ý đúng, chữ sai, và sai theo hướng có lợi cho video: câu thật là ràng buộc của công cụ
(máy chặn), câu video đưa là lời dặn đạo đức (agent tự giác). Hai thứ khác nhau về độ tin.

**"15.000 words structured spec" gắn cho `gpt-5.5-thinking.md`.** File đó 17.297 từ, nhưng
phần lớn là schema công cụ (gmail, gcal, canmore, python), không phải "spec".

**Nhãn file Anthropic ghi `claude-opus-4.8.md`, nhưng câu trích "NEVER give uncritical validation"
nằm trong `claude-opus-5.5.md:468`.** File 4.8 cũng có câu tương tự nhưng ở dạng gạch đầu dòng
trong danh sách, không phải khối "NEVER". Video ghép nhãn file này với câu của file khác.

## 3. Ba điều video bỏ sót, mà đáng giá hơn phần nó khoe

**Một, cấm luôn đi kèm cửa cho phép.** claude.ai có 61 dòng nêu điều kiện cho phép, 23 dòng
có cả cấm lẫn cho phép trong cùng câu. Ví dụ: "NEVER call memory_delete proactively", rồi
"Only when the user explicitly asks". Video chỉ khoe phần cấm.

**Hai, mức suy luận không phải một con số duy nhất.** Gemini dùng số thực 0.05-1.00.
Claude dùng thang bậc cố định theo model (Opus 5.5 = 5/10/15/40/max). Codex không nhắc gì
trong prompt, chỉ nhận tham số API. Ba cách khác nhau, video gộp thành một.

**Ba, cách chia khu của Codex mới là thứ đáng chép.** File `gpt-6.2-astra.md` chia thành
"Completing the user's task", "Working with the user", "Rules for getting work done",
"Destructive actions", "Using skills". Mỗi khu một ranh giới, không lẫn. Video chỉ chiếu
ba cột của một file khác (`gpt-5.5-thinking.md`), không nhắc bản 6.2.

## 4. Áp vào DSH: ba việc, không phải mười

| Việc | Vì sao | Đo được |
|---|---|---|
| Mỗi `CẤM X` trong `AGENTS.md` thêm "trừ khi Y" | Hiện 52 dòng cấm, chỉ 4 dòng có cửa cho phép; Claude làm ngược lại | Đếm lại sau khi sửa |
| Bỏ `effort=` khỏi `task-template.md`, thay bằng mô tả độ sâu | `run-task.sh` không đọc trường này; model khai `reasoningEfforts: false` | grep `effort=` = 0 |
| Bật `dsh-fs-observation-policy` | DSH có sẵn gói, 3 profile chưa bật; thử thì `write` đè mất bản sửa ngoài | Ghi file đã đổi từ lúc đọc phải bị từ chối |

## 5. Cách kiểm lại

```bash
# số sao thật
curl -s https://api.github.com/repos/asgeirtj/system_prompts_leaks | python3 -c "import json,sys;print(json.load(sys.stdin)['stargazers_count'])"

# câu bị nghi bịa
cd tmp/ref/system_prompts_leaks && grep -rniE "read and understand existing" . | head

# câu thật về đọc trước khi sửa
grep -n "must Read the file in this conversation before editing" Anthropic/claude-code/claude-code-opus-4.8.md
```

Video gốc và 13 frame nằm ở `tmp/tt/` (2.7MB), không đưa vào git.
