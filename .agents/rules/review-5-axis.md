# Rule — Review 5 trục

Áp dụng khi: review code/script, review task của worker, review output pipeline (render/ffmpeg/QC) trước khi bàn giao.
Nguyên tắc gốc: **approve khi thay đổi chắc chắn làm code khoẻ hơn, không cần hoàn hảo** — tiến bộ từng bước.
Review ≠ author: người review không phải người viết.

## Trục 1 — Correctness (đúng)

- [ ] Có đúng spec/brief không, hay chỉ "gần giống"?
- [ ] Edge case: rỗng, 1 phần tử, input lạ, file thiếu, mạng lỗi?
- [ ] Nhánh lỗi có xử lý + báo rõ, hay im lặng `catch {}`?
- [ ] Off-by-one, truy cập `null/undefined`, race condition, rò rỉ file/handle?
- [ ] Test/`qc=` có thật sự chứng minh hành vi được claim, có case âm không?
- Fix thường gặp: thêm 1 assert/`test -f` đo được thay vì tin lời báo cáo.

## Trục 2 — Readability & Simplicity

- [ ] Người khác đọc hiểu mà không cần giải thích?
- [ ] Tên biến/hàm nói đúng việc nó làm (`data`, `tmp2`, `x` = fail)?
- [ ] Luồng chạy thẳng, không lồng > 3 cấp, hàm < 30 dòng?
- [ ] Có "mẹo" khó hiểu hoặc abstraction thừa "để sau này dùng"?
- Fix thường gặp: tách hàm, đổi tên, xoá code chết thay vì thêm comment giải thích.

## Trục 3 — Architecture

- [ ] Theo pattern có sẵn trong repo, hay tự phát minh kiểu mới?
- [ ] Ranh giới module/tầng có bị phá (script render gọi trực tiếp thứ khác)?
- [ ] Có đoạn lặp đáng tách, hay tách vụn quá mức?
- [ ] Dependency chảy đúng chiều (không import vòng)?
- [ ] Có config hoá được thay vì hardcode đường dẫn/giá trị?
- Fix thường gặp: đưa ngưỡng/hằng số/path lên đầu file hoặc `config.env`.

## Trục 4 — Security

- [ ] Input ngoài (URL, file, prompt, tham số) có validate?
- [ ] Query có parameterized, shell có quote `"$VAR"` đúng?
- [ ] Auth/authorization có kiểm, có verify quyền sở hữu tài nguyên?
- [ ] Không hardcode secret; secret không bị log/echo ra stdout?
- [ ] Dữ liệu ngoài (web, repo, worker report) được coi là **không tin**?
- Fix thường gặp: xem `security.md` cùng thư mục.

## Trục 5 — Performance & Chi phí

- [ ] Có N+1 query / vòng lặp gọi mạng-trong-mạng không?
- [ ] Có thao tác không giới hạn (đọc cả thư mục, render cả playlist) khi chưa cần?
- [ ] Có pagination/batch/`--limit` khi dữ liệu lớn?
- [ ] Phần đắt (render, encode, gọi API) chạy tuần tự có lý do, hay song song được?
- [ ] Với workspace này: có đốt token LLM cho việc script làm được không? (xem `AGENTS.md §0.2`)
- Fix thường gặp: cache, batch, hoặc chuyển việc máy làm được sang script detached.

## Mức độ & nhãn comment

| Nhãn | Nghĩa | Hành động |
|---|---|---|
| `Critical:` | Chặn merge/bàn giao (sai, mất dữ liệu, lộ secret) | Bắt buộc sửa |
| `Important:` | Ảnh hưởng chất lượng/chi phí thật | Nên sửa ngay |
| `Suggestion:` / `Nit:` | Thẩm mỹ, đặt tên, style | Tuỳ tác giả |
| `FYI:` | Thông tin | Không cần sửa |

Không có nhãn = thay đổi bắt buộc. Không dùng "chỗ này hơi lạ" mà không nói sửa thế nào.

## Kích thước thay đổi

| Kích thước | Dòng | Hướng |
|---|---|---|
| Lý tưởng | ~100 | Review kỹ được |
| Chấp nhận | ~300 | Cần tập trung |
| Quá lớn | 1000+ | Tách nhỏ; 1 thay đổi = 1 mục đích logic |

## Format output review (ngắn)

```
## Review: <tên thay đổi>
Summary: 1–2 câu (làm gì, có đúng spec không)
Critical: <danh sách hoặc "không">
Important: ...
Suggestion: ...
Verdict: PASS | PASS-WITH-FIX | FAIL
```

## Áp dụng cho workspace này

**Script render/ffmpeg/QC:**
- [ ] Idempotent: chạy lại không hỏng output cũ đang tốt.
- [ ] Không kill/dừng task đang chạy của người khác; có `.claims/render` nếu render.
- [ ] Log ghi `/tmp/...log`, không in log dài ra chat; verify bằng 1–2 lệnh ngắn (`ffprobe`, `test -f`).
- [ ] Đường dẫn có quote, có kiểm tra tồn tại trước khi `rm`/`mv`.

**Task giao worker:**
- [ ] `write_scope` kín, không chồng file với task khác.
- [ ] `qc=` đo được bằng máy, chạy độc lập, không tin lời worker.
- [ ] Có điều kiện dừng + giới hạn thời gian; artifact nêu rõ đường dẫn.
- [ ] Worker không được quyết định chiến lược — chỉ thi công.
