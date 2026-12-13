# Audit `AGENTS.md` + `AGENTS.local.md` theo skill `writing-for-agents`

Ngày 09/11/2026. Chỉ **đo và đề xuất**, KHÔNG sửa file luật nào (anh Long lệnh "chạy thôi, đừng sửa").
Skill dùng: `~/.agents/skills/writing-for-agents/SKILL.md` (mattpocock/skills, commit 4ae2317).

## 1. Cách đo

- Dòng và byte: `wc -l`, `wc -c`. Token ước lượng = byte / 4 (tiếng Việt có dấu lệch thực tế ±15%, dùng để so sánh tương đối, không phải số tuyệt đối).
- Tách mục theo heading, cộng token từng mục.
- Đếm phủ định bằng regex `CẤM|Không|không được|Đừng|đừng|cấm`.
- Trùng lặp chéo file: so tập câu ≥ 8 từ giữa 2 file.

## 2. Số đo hiện tại

| File | Dòng | Byte | Token ước lượng |
|---|---|---|---|
| `AGENTS.md` | 240 | 21.723 | ~4.650 |
| `AGENTS.local.md` | 244 | 25.003 | ~5.560 |
| **Tổng nạp mỗi turn** | 484 | 46.726 | **~10.200** |

Con số 10.200 token là **context load**: anh trả mỗi turn, mọi chat, kể cả khi chỉ hỏi một câu.

Top mục đắt nhất:

| Mục | Token | Ghi chú |
|---|---|---|
| `AGENTS.local` §14 Power Stack | 584 | cưỡng chế dùng skill/route |
| `AGENTS.local` §16 SRE 24/7 | 564 | mô tả daemon |
| `AGENTS.local` §6 emil skills | 497 | bảng routing 13 skill |
| `AGENTS.md` §0.2 LUẬT CỨNG | 429 | 7 mục, nội dung quan trọng nhất |
| `AGENTS.local` §18 (mới) | 446 | có thể rút còn ~120 |
| `AGENTS.md` §10.1 Gemini worker | 344 | mô tả cầu đã chết |
| `AGENTS.md` §11 đèn context | 341 | trộn luật + cơ chế + mẫu footer |

## 3. Phát hiện, xếp theo mức đáng sửa

### F1. §10.1 mô tả một cầu đã chết (344 tok)

`AGENTS.md` §10.1 dạy dùng `/Applications/Gemini.app/.../agy` để giao việc. `AGENTS.local` §17 xác nhận cầu này trả 403 với cả 2 tài khoản từ 09/11/2026.
Hai file nói ngược nhau. Agent đọc file sau sẽ đúng, nhưng 344 token vẫn bị nạp mỗi turn để mô tả quy trình không chạy được.

Đề xuất: §10.1 rút còn 2 dòng trỏ sang §17 của file local, xoá phần đăng nhập/health/account.

### F2. Qoder nhắc 3 nơi

`AGENTS.md` dòng 11 (§0), dòng 122 (§10 heading), dòng 133-138 (§10.2). Cùng một sự thật "qoder đã xoá" viết ba lần.
Skill gọi đây là **duplication**: một nghĩa ở nhiều chỗ làm sửa một chỗ phải sửa ba nơi.

Đề xuất: giữ 1 dòng trong §10 "Qoder đã xoá 2026-10-27, lịch sử ở `.agents/backup/qoder-disabled-2026-10-27/`", bỏ 2 chỗ còn lại.

### F3. §0.2 và §5 nặng phủ định

`AGENTS.md` có 22 dòng chứa từ phủ định. §0.2 mục 1-3 ("CẤM dùng DSH agent/goal", "CẤM đẩy việc máy làm được qua LLM", "KHÔNG kill task") và §5 toàn bộ là danh sách cấm.
Skill: phủ định kéo hành vi bị cấm vào context và làm nó **dễ xảy ra hơn**, vì phủ định chỉ là modifier yếu. Cách chữa là nói hành vi đích.

Ví dụ nguyên văn → đề xuất:

```
CŨ: 1. CẤM dùng DSH agent/goal cho task dài. Không create_goal cho việc > ~10 phút;
    không spawn team DSH để giám sát render/video/build.
MỚI: Task dài = script detached + 1 lệnh kiểm tra mỗi turn. DSH giữ 4 nhịp:
      spec, duyệt, verify, báo cáo.
```

Giữ nguyên dạng cấm chỉ ở chỗ thật sự là guardrail cứng không diễn đạt khẳng định được (ví dụ dòng 11 "không dùng lại qoder" gắn với việc đã xoá binary, hoặc dòng 213 "không có ngoại lệ chắc cũng giống").

### F4. §11 trộn ba tầng vào một mục

`AGENTS.md` §11 (341 tok) gồm: luật (bắt buộc footer), cơ chế (đọc transcript zstd), ngưỡng (80k/150k/250k), mẫu câu footer, và ghi chú "không bịa số".
Theo thang thông tin: **bước** là 4 dòng luật; **reference** là ngưỡng + cơ chế + mẫu câu.
Thêm nữa §13.6 tự quy định ngưỡng token thuộc file local, nên ngưỡng đang nằm sai file.

Đề xuất: `AGENTS.md` §11 còn 4 dòng luật + câu mẫu; ngưỡng/env/mẹo đo đẩy sang `AGENTS.local` §11, cơ chế đọc transcript đẩy sang doc của `tools/ctx-meter.sh`.

### F5. `AGENTS.local` là cache nặng (17 dòng lệnh, 25 dòng đường dẫn)

Skill: **environment là source of truth**; doc chỉ giữ thứ nhìn không ra. `bash tools/chat-handoff.sh --help` rẻ hơn hai dòng chép cú pháp. Đường dẫn tuyệt đối kiểu `/Users/luongthanhvanlong/...` tự lệch khi đổi máy hoặc đổi tên thư mục.

Đề xuất: chỗ nào `--help` trả lời được thì bỏ khỏi doc. Chỗ lookup thật sự đắt (bản cài skill, đường dẫn engine impeccable) thì giữ, vì đó là thứ `--help` không nói.

### F6. Sediment đã xác nhận

- `AGENTS.local` §3 viết "AGENTS.md §0 vẫn ghi Gemma local; override này thay thế phần đó", nhưng `AGENTS.md` §0 giờ đã ghi "Gemma4/Ollama đã gỡ". Câu đó thành sai.
- `AGENTS.local` §1 giữ dòng "Lệnh cũ `HANDOFF-chat.md` đã bỏ". Lịch sử đổi tên không cần nằm trong file luật.
- `AGENTS.local` §6, §7, §12 là biên bản cài đặt (nguồn, ngày, commit, cách cài). Đó là **tài liệu cài đặt**, không phải luật. Mỗi skill đã có `INSTALL-NOTE.txt` hoặc `README-CAI.md` riêng.

Đề xuất: xoá 3 câu stale; 3 mục cài đặt gộp thành 1 bảng 10 dòng "skill đã cài + đường dẫn + lệnh gỡ", chi tiết để trong thư mục skill.

### F7. No-op: 3 ứng viên, cần test chứ không kết luận

Skill nói rõ: kiểm no-op là việc **so với hành vi mặc định của model**, phải chạy thử mới biết.

- `AGENTS.md` §8 "Đúng sự thật" (ưu tiên 2/5): model mặc định đã cố đúng sự thật, nhưng vẫn bịa khi thiếu dữ liệu, nên đây nhiều khả năng **không** phải no-op. Giữ.
- `AGENTS.local` §0 "Không sửa file ngoài workspace" khi sandbox đã chặn ghi: nếu policy `workspace-write` đang bật thì luật này trùng với môi trường. Đáng test.
- `AGENTS.md` §4 bước 4 "Render master, chạy qc-video.sh": đúng là bước, giữ.

Cả 3 phải đo bằng cách bỏ thử một turn rồi xem hành vi có đổi không. Chưa kết luận.

### F8. Điểm đang tốt, đừng đụng

- Câu ≥ 8 từ trùng giữa hai file: **0**. Kỷ luật pointer giữa `AGENTS.md` và `AGENTS.local` đang sạch, không có mục nào chép nguyên văn mục kia.
- Leading word đã dùng đúng: "cổng", "khoá", "đóng băng", "cầu", "chết", "sediment". Đây đúng là thứ skill khuyên làm, không cần thay.
- `AGENTS.md` §13.6 (phân loại file nào giữ gì) là luật meta tốt, giúp chặn sediment về sau. Giữ, và nên áp nó lên chính §11 (F4).

## 4. Ước tính nếu áp toàn bộ

| Nguồn cắt | Token/turn |
|---|---|
| F1 §10.1 + F2 qoder | ~420 |
| F3 viết lại §0.2 + §5 dạng khẳng định | ~200 |
| F4 tách §11 | ~180 |
| F5 bỏ cache lệnh ngắn | ~250 |
| F6 gộp mục cài đặt + xoá stale | ~1.400 |
| F7 nếu test ra no-op | ~120 |
| **Còn lại** | **~7.600 → giảm ~25%** |

Không mất luật nào: mọi thông tin bị cắt đều còn ở file đích, hoặc là lịch sử không còn tác dụng.

## 5. Kết quả sau khi anh duyệt (áp 09/11/2026)

Đã áp F1–F6. F7 để nguyên vì chưa test no-op.

| File | Trước | Sau | Giảm |
|---|---|---|---|
| `AGENTS.md` | 240 dòng · ~5.430 tok | 231 dòng · ~4.623 tok | ~807 tok |
| `AGENTS.local.md` | 244 dòng · ~6.250 tok | 189 dòng · ~4.503 tok | ~1.747 tok |
| **Tổng nạp mỗi turn** | ~11.680 tok | **~9.126 tok** | **~2.554 tok (-21%)** |

Đã làm:

- F1: §10.1 gộp thành 1 mục §10 ngắn, cầu nào đang sống trỏ `AGENTS.local` §17. Hết mâu thuẫn "Gemini là worker chính" với "Gemini đã chết".
- F2: qoder còn 2 chỗ (guardrail §5 + ghi chú lịch sử §10), bỏ §10.2 và dòng ở §0.
- F3: §0.2 viết lại thành 7 luật khẳng định; §5 đổi thành "Ranh giới cứng (guardrail)" với câu đích thay vì danh sách cấm. Số dòng phủ định trong `AGENTS.md`: 22 → 10.
- F4: §11 tách; ngưỡng `CTX_*` chuyển sang `AGENTS.local` §11 đúng quy định §13.6.
- F5: bỏ cache lệnh ngắn trong local §1 (hai script tự in usage khi chạy không tham số).
- F6: xoá câu stale (Gemma, `HANDOFF-chat.md`), gộp 3 mục cài skill, sửa câu sai "skill mới chỉ vào catalog sau khi khởi động lại" (thực tế vào ngay).

Kiểm chứng:

- 14 chuỗi luật then chốt grep lại đều còn (spec detached, không tin lời worker, risk=high, 1 video = 1 kit, theme-gate, ds-gu-anh-long, impeccable-agent, browse.mjs, COORDINATION, HANDOFF theo session, ctx-meter…).
- Không còn tham chiếu chết tới §10.1 / §10.2 / "Gemini 4 (Antigravity)" / "gem-task health".
- Bản cũ lưu ở `.agents/backup/agents-md-prune-2026-11-09/` (2 file `.bak`), khôi phục bằng `cp` ngược.

Chưa làm: F7 (no-op test cho 3 câu nghi vấn) vì phải bỏ thử một turn rồi đo hành vi, chưa có bằng chứng.
