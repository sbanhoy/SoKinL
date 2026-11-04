# Thiết kế: auto-edit footage dài thành bản dài đã gọt (+ short cắt ra)

Ngày: 2026-11-02 · Trạng thái: chờ anh duyệt (chưa code)

## 1. Ý định và lý do

Anh Long quay footage dài (talk, livestream, nhiều take). Việc gọt hiện làm tay hoặc bằng
`tools/auto-cut-footage.py`, mà tool đó chỉ thấy **im lặng**, không thấy lời: không biết "ừm",
không biết câu vừa nói lại, không biết câu bỏ dở. Kết quả là bản cắt cụt ý, phải sửa tay nhiều
hơn là để máy làm.

Mục tiêu: một lệnh, đưa file 20–60 phút, ra **một bản dài đã gọt** (giữ nguyên mạch, bỏ lặng dài,
từ đệm, take bị nói lại, câu bỏ dở), kèm **EDL JSON xem/sửa được trước khi render**, và **short
cắt ra từ chính EDL đó** (không phân tích lại).

Người dùng: anh Long, một mình. Không phải sản phẩm cho khách.

## 2. Mục tiêu / Không phải mục tiêu / Phản mục tiêu

**Mục tiêu**
- Bản dài liền mạch, xem không thấy "máy cắt": không cắt giữa từ, không cắt giữa câu, không mất tiếng môi trường.
- Giữ nguyên **60fps** của footage gốc (anh Long chốt 02/11), không hạ khung.
- EDL là dữ liệu, không phải hành động: duyệt/sửa JSON rồi mới render.
- Một lần phân tích → hai đầu ra (bản dài, N short).
- Chạy lại cùng input phải ra cùng EDL (tất định), trừ khi bật `--judge`.

**Không phải mục tiêu (v1)**
- Không dựng B-roll, không chèn ảnh, không đổi bố cục cảnh.
- Không phụ đề karaoke trong bản dài (có thể bật sau; khung đã để chỗ).
- Không nhận diện người, không reframe theo mặt (short v1 cắt giữa khung, có offset tay).
- Không sửa màu, không grade.

**Phản mục tiêu (làm ra thứ này là thất bại dù chạy được)**
- Tự viết lại lời, tự sinh câu mới, đổi thứ tự ý.
- Cắt trợ từ ngữ pháp ("thì", "mà", "đấy") làm câu mất nghĩa.
- LLM được quyền sửa mốc thời gian.
- Bản dài ngắn hơn 60% bản gốc mà không có lý do hiển thị được cho từng phút bị bỏ.

## 3. Ràng buộc

- 0đ, chạy local trên Mac mini M4 16GB, không CUDA, không cài model lớn mới.
- Đã có: `whisper` CLI (models tiny/base/small/medium trong `~/.cache/whisper`), `ffmpeg 9.0.2`
  (có `xfade`, `acrossfade`, `loudnorm`, `silencedetect`), `ffprobe`, Python 3.9 hệ thống.
- Python 3.9: chỉ stdlib + subprocess, không `cv2`, không `numpy` bắt buộc.
- Code do worker Gemini viết (AGENTS.md §0); DSH chỉ viết spec, duyệt, verify bằng script.
- Không sửa tầng đóng băng (`~/.claude/skills/**`, `sokinl-ai/**`).
- Thời gian: footage 30 phút phải xong dưới 25 phút máy (whisper medium là phần chậm nhất).
- 60fps 1080p là chuẩn xuất: encode `libx264 -crf 19 -preset veryfast`; nếu chậm quá 2× thời lượng
  thì cho phép hạ sang `h264_videotoolbox -q:v 55` (nhanh gấp 4–6 lần, chất lượng thấp hơn một chút).
  Chọn encoder bằng cờ `--encoder auto|x264|vt`, mặc định `auto` = thử x264 rồi đo, vượt ngưỡng thì chuyển.

## 4. Các cách đã cân nhắc

| Cách | Nội dung | Vì sao chọn / bỏ |
|---|---|---|
| A. Luật cứng trên transcript | Whisper → lexicon + so khớp câu lặp → EDL → ffmpeg | Tất định, 0đ, nhưng máy không phân biệt "nói lại" với "nói tiếp", dễ cắt giữa lập luận |
| B. Giao LLM đọc transcript quyết toàn bộ | Transcript → LLM trả EDL | Chọn đoạn tốt hơn nhưng không tất định, hay bịa mốc thời gian, hỏng cả video |
| C. Hai tầng (đã chọn) | Luật cứng quyết phần cơ học; LLM chỉ chấm giữ/cắt trên ranh giới câu có sẵn | Phần đo được thì đo, phần cần hiểu ý thì hỏi LLM; LLM không có quyền sửa mốc |

Lý do chọn C: mọi thứ ảnh hưởng tới tính đúng (mốc thời gian, ranh giới từ) do luật tất định
quyết; LLM chỉ trả lời câu hỏi rời rạc "câu 12 có phải nói lại câu 11 không", "cụm 3–7 có đáng
làm short không". LLM sai thì rơi về luật, không làm hỏng timeline.

## 5. Cách hoạt động

Đường ống, mỗi bước ghi artifact ra đĩa để chạy lại không phải làm lại:

```
probe → transcribe → analyze(rules) → edl → [judge?] → review → render_long → render_shorts → qc
```

1. **probe** (`probe.py`): ffprobe lấy duration, fps, kích thước, sample rate, kênh. Chuẩn hoá fps
   về fps gốc (60 → giữ 60; nếu VFR thì về 30), audio về 48k mono cho phân tích, giữ stereo cho render.
2. **transcribe** (`transcribe.py`): `whisper <audio> --model medium --language vi --word_timestamps True
   --output_format json`, chạy trên WAV 16k mono tách bằng ffmpeg. Cache `transcript.json` theo
   hash(file + model + language). Định dạng từ giữ như `footage-in/words.json`: `{w,s,e,p}`.
3. **analyze** (`rules.py`) sinh danh sách **cắt** kèm lý do, mỗi cái có `reason` hiển thị được:
   - `silence`: khoảng không có từ nào > 0.60s (giữa 2 từ) → cắt phần giữa, chừa 0.12s trước
     từ kế và 0.18s sau từ trước.
   - `filler`: từ đơn nằm trong tập `{ừ, ừm, ờ, à, ơ, hử, ư, ờm, à ừ}` **và** đứng một mình
     (không có từ khác trong ±0.25s) → cắt cả từ. Không đụng trợ từ ngữ pháp.
   - `repeat`: hai câu liên tiếp có độ giống ≥ 0.72 (so khớp token, bỏ dấu, lower) → cắt câu
     trước, giữ câu sau (câu sau thường trôi hơn).
   - `false_start`: câu kết thúc bằng "à", "thì", "tức là" rồi ngắt > 0.5s và câu sau bắt đầu
     lại cùng chủ ngữ → cắt câu cụt.
   - `stumble`: từ bị lặp liền nhau ("cái cái", "là là") → cắt lần lặp đầu.
4. **edl** (`edl.py`): hợp nhất các cắt, áp **guard** cứng:
   - Không cắt vào giữa một từ (mọi mốc phải nằm trong khe giữa 2 từ hoặc ngoài biên từ).
   - Đoạn giữ tối thiểu 1.20s; cắt ngắn hơn bị gộp vào đoạn bên.
   - Hai cắt cách nhau < 0.30s thì gộp.
   - Không cắt 1.5s đầu và 1.0s cuối bản ghi.
   - Tổng thời lượng bị bỏ phải ≤ 45% bản gốc; vượt thì dừng và báo (nghi transcript sai).
   Ra `edl.json` (schema §6) + `edl.md` để đọc bằng mắt.
4b. **takes / patch** (`takes.py`): đầu vào có thể nhiều file. Cách anh Long làm việc là quay bản
   chính rồi **quay lại một đoạn** để thay chỗ nói hỏng, nên tool nhận `--patch`:
   - Mỗi patch được transcribe riêng, tìm cụm câu trong bản chính giống nhất (token Jaccard ≥ 0.50).
   - Nếu tìm được đúng 1 cụm: thay cụm đó bằng patch (cắt cả câu cũ, chèn câu patch), ghi
     `reason: "patch:<file>"` vào EDL.
   - Nếu ≥ 0.50 nhưng khớp 2 chỗ trở lên, hoặc < 0.50: **không tự thay**, ghi `warnings` và để anh
     chỉ định bằng `--patch-at <mm:ss>-<mm:ss>`.
   - Nhiều bản quay lại cả bài (không phải patch lẻ) thì xử lý ở P2 bằng chọn take theo điểm;
     P1 chỉ nhận 1 bản chính + N patch.
5. **judge** (`judge.py`, tuỳ chọn, `--judge`): gửi các cặp câu nghi `repeat`/`false_start` và
   danh sách cụm ứng viên short cho LLM free (`command-code -p -m reflection/beam:free`).
   LLM chỉ trả `{"cut": [ids], "shorts": [[id_start, id_end], ...]}`. Validate: id tồn tại,
   tăng dần, mỗi short 3–12 câu, tối đa 12 short. Sai → bỏ qua, dùng luật.
6. **review** (`render.py --preview`): render bản 480p `h264_videotoolbox` để xem nhanh, và
   `review.html` tự chứa: bảng từng cắt (mốc, lý do, chữ bị bỏ), tổng thời lượng trước/sau.
7. **render_long** (`render.py`): một lượt `filter_complex`: mỗi đoạn `trim`+`setpts` và
   `atrim`+`asetpts` theo cùng mốc, rồi `concat=n=N:v=1:a=1`; chế độ `--cuts hard` (mặc định)
   hoặc `dissolve` (`xfade` 4 frame + `acrossfade` 0.067s). Sau đó loudnorm 2 lượt về
   **−14 LUFS, TP −1.0 dBTP**, `libx264 -crf 19 -preset veryfast`, AAC 192k, `+faststart`.
8. **render_shorts**: cắt từ EDL (không phân tích lại), pad ±0.4s, crop 9:16 giữa khung
   (`--crop-x` để lệch), cùng loudness, đặt tên `short-01.mp4`.
9. **qc** (`qc.py`): soát bằng số, ghi `qc.json`, exit ≠ 0 nếu fail:
   - `duration(out) == sum(segment) ± 0.05s`; audio và video lệch < 1 frame.
   - Không mốc cắt nào rơi vào trong khoảng `[s,e]` của một từ.
   - Đo loudness bằng `loudnorm print_format=json`: I trong −15..−13, TP ≤ −1.0.
   - Không đoạn nào < 1.2s; tổng bỏ ≤ 45%.

## 6. Hợp đồng dữ liệu

`edl.json`:

```json
{
  "source": "du-an-01/Quay/A002.mp4",
  "fps": 60, "width": 1920, "height": 1080, "duration": 175.235,
  "generated_by": "auto-edit/1.0",
  "keep": [{"start": 0.0, "end": 12.4}, {"start": 13.1, "end": 40.2}],
  "cuts": [{"start": 12.4, "end": 13.1, "reason": "silence", "text": ""}],
  "removed_total": 27.6,
  "shorts": [{"start": 13.1, "end": 58.0, "score": 0.81, "why": "câu hỏi + số liệu"}],
  "warnings": []
}
```

`transcript.json`: `{"words": [{"w","s","e","p"}], "sentences": [{"text","start","end","word_ids":[]}]}`.

## 7. Giao diện dòng lệnh

```
tools/auto-edit.sh run <video> --out <dir> [--patch <video> ...] [--patch-at mm:ss-mm:ss]
                             [--model medium] [--cuts hard|dissolve] [--encoder auto|x264|vt]
                             [--judge] [--shorts N] [--crop-x 0.5] [--preview]
                             [--export ffmpeg|concat]
tools/auto-edit.sh edl <dir>            # in EDL dạng người đọc
tools/auto-edit.sh render <dir> [--only long|shorts]   # render lại từ edl.json
tools/auto-edit.sh qc <dir>             # soát bản đã render
```

Mã nguồn: `tools/auto-edit/` (`cli.py`, `probe.py`, `transcribe.py`, `rules.py`, `takes.py`, `edl.py`,
`judge.py`, `render.py`, `qc.py`, `concat_export.py`), wrapper shell `tools/auto-edit.sh`.
Không dùng thư viện ngoài.

## 8. Kiểm nhận (đo được, chạy bằng script)

Trên `du-an-01/Quay/A002.mp4` (175s, 1080p60), và một file ≥ 20 phút anh đưa sau:

1. `run` xong, có `edl.json`, `long.mp4`, `qc.json`; tổng thời gian < 3× thời lượng footage.
2. `qc` pass cả 4 điều kiện ở §5.9.
3. Chạy `run` hai lần trên cùng input → `edl.json` giống nhau từng byte.
4. Không có `--judge` → không phát sinh lệnh mạng nào (kiểm bằng cách chạy với mạng tắt hoặc grep log).
5. Bản dài xem liền: không chỗ nào tiếng cắt cụt giữa từ (soát 20 mốc cắt ngẫu nhiên bằng mắt, ghi vào `qc.json`).
6. Bản dài đúng **60fps**, cùng kích thước gốc, thời lượng = tổng đoạn giữ ±0.05s.
7. Chạy với 1 patch: cụm câu cũ biến mất, câu patch nằm đúng chỗ, `edl.json` có `reason: "patch:..."`;
   patch không khớp rõ thì tool **không thay** và ghi `warnings` (kiểm bằng 1 file patch cố tình lệch nội dung).

## 9. Phân kỳ

- **P1 (bắt buộc, ra sản phẩm dùng được)**: §5.1–5.4 + 5.7 + 5.9. Chưa judge, chưa short.
- **P2**: 5.5 judge + 5.8 shorts + 5.6 preview/review.html.
- **P3 (chỉ khi P1/P2 chạy ổn)**: phụ đề ASS cho short, crop theo mặt, mốc cắt theo nhịp thở.

## 10. Việc để worker tự quyết

Tên hàm, chia file trong `tools/auto-edit/`, cách cache, format `edl.md`, cờ phụ, thứ tự cắt khi
nhiều lý do trùng một chỗ, cách đo độ giống câu (token Jaccard hay difflib). Ghi lại trong README
của thư mục.

## 11. Các quyết định em đã tự chốt (anh soát giúp)

1. Ngưỡng lặng 0.60s, padding 0.12/0.18s, giống câu ≥ 0.72, đoạn giữ tối thiểu 1.20s, trần bỏ 45%.
2. Mặc định `--cuts hard` (jump cut sạch, nhanh); `dissolve` là tuỳ chọn vì xfade làm mờ chuyển động tay.
3. Loudness −14 LUFS vì đúng chuẩn nền tảng workspace đang dùng.
4. Short v1 cắt giữa khung, không nhận diện mặt (M4 không có cv2, thêm phụ thuộc là mất 0đ).
5. EDL là nguồn sự thật duy nhất; render lại luôn đọc `edl.json`, không đọc lại video gốc để phân tích.
6. Không đụng `auto-cut-footage.py`; tool mới đứng riêng, sau này có thể gọi nó như fallback.
7. Giữ 60fps, encoder tự chọn x264 hay videotoolbox theo thời gian render thực đo.

## 12. Quan hệ với Concat (`tools/concat/`, app CapCut thay thế)

Hai thứ **không thay nhau**, chia việc theo đúng chỗ mạnh:

| | auto-edit (tool này) | Concat |
|---|---|---|
| Việc | Quyết định **cắt ở đâu** (transcript, luật, patch) | Thực thi cắt/ghép trên timeline, sửa tay, title, caption |
| Đầu ra | `edl.json` + MP4 | project + MP4 |
| Chạy | CLI, không mở app | App GUI + MCP, có `concat.lock` mỗi project |

Ba điểm chạm phải xử lý, nếu không sẽ hỏng:

1. **Render lock dùng chung.** Luật COORDINATION §3: không render/ffmpeg song song. Mọi lệnh render
   của auto-edit phải giữ `agentvid-kits-2026-10/.claims/render` (chờ tối đa 30 phút), nhả sau khi
   xong kể cả khi lỗi. Concat export cũng phải nằm trong lock đó.
2. **Một lần nén, không hai.** Nếu anh muốn sửa tay sau khi máy cắt, dùng `--export concat`: tool
   **không render MP4**, chỉ sinh `steps.jsonl` (project_create, media_import, clip_sequence, clip_trim
   theo `keep[]`) để đẩy vào Concat, và Concat encode một lần. Render ffmpeg chỉ dùng khi anh muốn
   bản xem ngay, không sửa tay.
3. **Không ghi vào project Concat đang mở.** Tool chỉ ghi trong `--out` của mình. `steps.jsonl` là
   file đầu vào cho Concat, không sửa file project, không giữ `concat.lock`.

Trùng lặp chấp nhận được: Concat có auto-caption riêng (model whisper chưa tải). P1 không làm caption,
nên chưa đụng nhau; khi làm caption ở P3 thì chọn một chỗ, không sinh hai bộ phụ đề.
