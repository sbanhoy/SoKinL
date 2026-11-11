# Design: Chống nhàm nội dung + sổ não tự học từ dữ liệu thật

- Ngày: 2026-11-11
- Người duyệt cuối: anh Long
- Trạng thái: chờ duyệt (chưa viết code)
- Phạm vi file: `tools/youtube/user-loop/`, `sokinl-ai/data/`, `.agents/state/` (dữ liệu), không đụng tầng đóng băng kit.

## 1. Vấn đề, có bằng chứng

| # | Lỗ | Bằng chứng |
|---|---|---|
| 1 | Chủ đề lặp y nguyên mỗi vòng | `buildTopic()` ở `tools/youtube/user-loop/run-user-shift.mjs:99` nhận `dayIndex` nhưng không dùng; chỉ có 2 khuôn (06h kể chuyện, 17h lợi ích + CTA) |
| 2 | Điểm A/B luôn 0 | candidate do user-loop ghi không có `rubricThamMyV1_1`; `pickWinner` chấm `?? 0` cả hai → `selectedWinner.rubricScore100 = 0` (queue 11/11 10:36) |
| 3 | Chấm máy là giả, không dùng được | `measureVideoRubricV1_1` (`tools/youtube/run-shift.mjs:134`) viết cứng A3=4, A4=4, A5=3, A6=3, A7=4; A1 chỉ xét thời lượng |
| 4 | Không còn ai ghi bài học | `dailyLessonsLearned` dừng ở 2 entry (09/11, 10/11); người ghi cũ là Gemini (`tmp/merge-ledger.mjs:43`), Gemini chết 09/11 |
| 5 | Hoà điểm thì mặc định 17h thắng | `pickWinner` dùng `s17 >= s6`, trái luật A/B: chênh < 2 điểm là hoà, hoà thì so A1 (trọng số 16) |

## 2. Mục tiêu

1. Mỗi vòng quay lại một kit, chủ đề mới thật, không lặp câu mẫu; có lịch sử để chứng minh không lặp.
2. Điểm thẩm mỹ 0-100 chấm bằng LLM theo đúng `RUBRIC-THAM-MY-v1.1.md`, ghi vào candidate trước khi chọn thắng.
3. Video mẫu từng kit là mốc so (baseline): bản mới so được với mẫu, không phải so với số 0.
4. Mỗi ngày tự ghi 1 bài học vào sổ não, thay Gemini, để `injectLearning()` có dữ liệu mới bơm vào lần sinh kịch bản sau.
5. Đo được cụm chủ đề (góc kể) nào hút, không chỉ điểm kit.

### Không nằm trong lần này
- Không đổi trọng số rubric, không đổi ngưỡng mức (rubric đã khoá).
- Không đổi lịch 06/17/20/00.
- Không làm video dài 8 phút (chuyện kiếm tiền bàn riêng, đã nêu với anh).
- Không bám trend/từ khoá ngoài (Google Trends, YouTube search) — cần nguồn dữ liệu ngoài, để sau.
- Không sửa tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/app/kits.mjs`.

### Chống mục tiêu (làm xong vẫn tính thất bại nếu)
- Chấm LLM chậm/lỗi làm ca 17h không kịp render hoặc không đăng được video.
- Điểm LLM không ổn định đến mức đổi thứ tự thắng giữa 2 lần chấm cùng một video.
- Chủ đề mới nhưng lạc kit (video nói về thứ không có trong ảnh kit).

## 3. Ràng buộc

- Chi phí: ~2 lần chấm/ngày. Mỗi lần 12 frame + transcript + số đo, ước ~20k token; model chấm `deepseek/deepseek-v4.1-flash` qua `.agents/state/cmdcode.env` (đã có sẵn đường trong `tools/review-llm.mjs`).
- Không được chặn đăng: LLM lỗi thì candidate có `rubricThamMyV1_1 = null`, vẫn chọn thắng theo fallback (bản 17h), ghi cảnh báo vào `notes`, Telegram 1 dòng.
- Mọi lần ghi `.agents/state/*.json` phải backup trước (đã có `backupQueue`, `writeJson`).
- Ca 17:00 hôm nay 11/11 sẽ chạy: code mới chỉ bật cho ca 17h nếu test xong trước 16:30; không kịp thì để 17h chạy code cũ, bật sau.
- Máy khoá màn hình vẫn chạy: script chấm không được cần Chrome headed.

## 4. Phương án đã cân nhắc

### Chấm điểm
- **A. LLM chấm theo rubric có sẵn (CHỌN).** Dùng 12 frame + transcript + số đo ffmpeg, prompt là nguyên văn rubric v1.1, model trả JSON 10 tiêu chí + lý do + luật cho lượt sau. Ưu: khớp rubric đã kiểm định 5 video (lệch ≤10 điểm), có lý do để viết bài học. Nhược: tốn token, cần kiểm ổn định.
- B. Đo máy thuần (sửa `measureVideoRubricV1_1` cho thật). Ưu: 0đ, nhanh. Nhược: chỉ đo được nhịp cắt/âm lượng/vị trí chữ; bench cho thấy chấm máy lệch 20-30 điểm so với chấm người (25,0 vs 48,8; 36,8 vs 65,5), không đo được hook/bằng chứng → không dùng để xếp hạng.
- C. Lai: máy đo A1/A6/A9, LLM chấm phần còn lại. Nhược: hai nguồn thang điểm khác nhau, khó giải thích bài học; để dành khi cần tiết kiệm token.

### Chủ đề
- **A. Bảng góc kể xoay vòng + chống lặp (CHỌN).** 12 góc kể cố định (mất mát thật, so sánh 2 lựa chọn, chi phí thật, quy trình 3 bước, hậu quả nếu làm sai, người mới hay sai ở đâu, trước/sau, một ngày làm nghề, đối chiếu hiểu lầm, con số gây sốc, lời khuyên 1 câu, câu hỏi mở). Chọn góc theo `(dayIndex + hash(kitId) + shiftOffset) % 12`, loại 3 góc đã dùng gần nhất của kit. Ưu: 0đ, kiểm soát được, chứng minh được "không lặp".
- B. Để LLM tự nghĩ mỗi lần, kèm danh sách chủ đề cũ. Ưu: đa dạng hơn. Nhược: không kiểm soát, dễ trôi khỏi kit, khó chứng minh không lặp.
- C. Bám từ khoá/trend ngoài. Nhược: cần API/crawl, chưa có nguồn, làm chậm.

### Lưu bài học
- **A. Append vào `dailyLessonsLearned` của sổ não hiện có (CHỌN).** `injectLearning()` đã đọc đúng cấu trúc này, không phải sửa tầng Studio.
- B. File riêng rồi sửa `intelligence-ledger.mjs`. Nhược: phải sửa tầng Studio đang chạy, rủi ro cao hơn lợi ích.

## 5. Thiết kế chi tiết

### 5.1 `tools/youtube/user-loop/topic-plan.mjs` (mới)

```js
export const ANGLES = [
  { id: "mat-mat-that", text: "một mất mát thật của người làm nghề khi chọn sai" },
  { id: "so-sanh-2-lua-chon", text: "so sánh 2 lựa chọn, nêu rõ bên nào hơn ở điểm nào" },
  { id: "chi-phi-that", text: "chi phí thật, tính bằng tiền và thời gian" },
  { id: "quy-trinh-3-buoc", text: "quy trình 3 bước làm được ngay hôm nay" },
  { id: "hau-qua-lam-sai", text: "hậu quả cụ thể nếu làm sai" },
  { id: "nguoi-moi-sai", text: "người mới hay sai ở đâu, sửa thế nào" },
  { id: "truoc-sau", text: "trước và sau khi làm đúng, có số đo" },
  { id: "mot-ngay-lam-nghe", text: "một ngày làm nghề, kể bằng một chi tiết đáng tin" },
  { id: "be-hieu-lam", text: "bẻ một hiểu lầm phổ biến, đưa bằng chứng" },
  { id: "con-so-gay-soc", text: "một con số gây sốc nhưng kiểm chứng được" },
  { id: "loi-khuyen-1-cau", text: "một lời khuyên 1 câu, kèm lý do và bằng chứng" },
  { id: "cau-hoi-mo", text: "mở bằng câu hỏi người xem đang tự hỏi" },
];

export function pickAngle({ kitId, dayIndex, shift, history = [] }) { ... }
// loại các góc nằm trong 3 phần tử cuối của history[kitId]
// index = (dayIndex * 7 + hash(kitId) + (shift === "17h" ? 5 : 0)) % ANGLES.length, nhảy tới góc hợp lệ kế tiếp

export function pushHistory(history, kitId, angleId, date) { ... } // giữ 3 phần tử/kit
```

`buildTopic()` đổi thành: nhận `angle`, ghép `"<kitTitle>: <góc kể><suffix theo ca>.<ground>"`; giữ nguyên phần `ground` (sản phẩm thật trong ảnh kit) để không lạc kit.

Suffix theo ca giữ nguyên như hiện tại, không gộp: 06h giữ "kể bằng hình ảnh và một chi tiết đáng tin", 17h giữ "kèm một lời mời chốt đơn cụ thể ở cuối video" (A10 thưởng CTA, A/B đang so mode nên phải giữ khác biệt). Chỉ phần chủ đề thay đổi, không đổi khung ca.

Lịch sử lưu trong queue: `queue.topicHistory = { "<kitId>": [{date, angle, shift}] }` (thêm field, không phá schema cũ; `schemaVersion` lên 1.4.0).

### 5.2 `tools/youtube/user-loop/rubric-score.mjs` (mới)

Đầu vào: `mp4Path`, `kitId`, `shift`, `transcriptPath?`, `timelinePath?`.
Các bước:
1. Trích 12 frame đều nhau vào thư mục tạm (`tmp/rubric/<shift>-<ts>/frame-NN.jpg`, cạnh ≤ 1280px, JPEG q≈6) bằng ffmpeg.
2. Đo tín hiệu khách quan có sẵn: `qc-motion-energy.mjs` (spikes), `ffmpeg -vf scdet` (mốc cắt), `ebur128` (LUFS, true peak), `qc-frames.py` (bbox/std).
3. Dựng packet gồm: tên file, thời lượng, 12 frame, mốc cắt, LUFS/peak, bbox, transcript (nếu có), nguyên văn rubric 10 tiêu chí + cách tính + quy tắc hoà.
4. Gọi model `deepseek/deepseek-v4.1-flash` (fallback `reflection/beam:free`), temperature 0.1, yêu cầu CHỈ trả JSON:

```json
{"diem":0,"muc":{"A1":0,"A2":0,"A3":0,"A4":0,"A5":0,"A6":0,"A7":0,"A8":0,"A9":0,"A10":0},
 "ly_do":{"A1":"..."},"flaws":["tối đa 3 lỗi cụ thể"],
 "noi_luc":{"inspiration":0.0,"clarity":0.0,"dna":0.0,"ly_do":"≤200 ký tự"},
 "luat_cho_luot_sau":["tối đa 2 luật, mỗi luật ≤200 ký tự, mệnh lệnh, đo được"]}
```

`noi_luc` là 3 thành phần nội lực chấm trong **cùng một lần gọi** (dùng chung frame + transcript đã trích), thang đúng trọng số rubric khoá: `inspiration` 0-2,0 · `clarity` 0-1,5 · `dna` 0-1,0. Thành phần thứ tư `visualAudioPacing` (1,5) **không** cho model tự chấm, lấy từ điểm thẩm mỹ:

```
internal60 = inspiration + clarity + dna + (diem_tham_my / 100 * 1.5)
total10    = internal60 + youtubeSubtotal4
```

Lý do ghép như vậy: mô tả khoá của `visualAudioPacing` là "1080x1920 sắc nét, tương phản chuẩn, không đứng hình >1,5s, âm thanh -14 LUFS", đúng phần A1/A2/A5/A9 của rubric thẩm mỹ. Ba thành phần còn lại (cảm hứng, giản dị, DNA) là chuyện nội dung và thương hiệu, rubric thẩm mỹ khai rõ **không chấm** (mục `khong_cham_duoc`), nên để LLM chấm riêng.

5. Kiểm JSON: đủ 10 tiêu chí, `muc` 0-4, `diem` = Σ(trọng số × muc/4) tự tính lại từ `muc` (không tin số model tự cộng; lệch >3 điểm thì lấy số tự tính và ghi cảnh báo).
6. Trả `{ diem, muc, ly_do, flaws, luat_cho_luot_sau, cong_cu, model, at }`.

Lỗi/timeout 120s: trả `null`, không ném; caller ghi `notes`.
Fallback model không có vision (`reflection/beam:free` nằm ngoài `VISION_CAPABLE` của `review-llm.mjs`): **không được trả điểm**, trả `null` và ghi `reason: "fallback_no_vision"`. A3/A5/A6/A7 chấm mù thì điểm vào A/B là điểm rác có hệ thống.

**Chống nhiễu giám khảo:** mỗi video chấm 3 lần (temperature 0.1, cùng packet), lấy **trung vị** từng tiêu chí rồi tính điểm từ trung vị đó; ghi `spread = max - min` của tổng điểm 3 lần. `spread > 2` thì đánh dấu `unstable: true` và báo Telegram. Ngưỡng hoà 2 điểm của rubric giữ nguyên (rubric đã khoá); nếu kiểm định §7 cho thấy `spread` trung bình > 2 điểm thì dừng lại báo anh, không tự nới. Chi phí: 3 lần × 2 ca ≈ 60k token/ngày, vẫn rẻ.

### 5.3 `sokinl-ai/data/kit-baseline-rubric.json` (mới) + script `tools/youtube/user-loop/kit-baseline.mjs`

- Chấm 1 lần **39** video mẫu `out/g3-samples/<kit>/master-9x16.mp4` (đếm thật: 39 file, không phải 40; `compact`/xem lại lúc chạy), ghi `{ "<kitId>": { diem, muc, at, source: "g3-sample", hasTranscript } }`.
- Mẫu không có transcript (`data/timeline.json` không đi kèm). Bổ sung bằng whisper `small` chạy nền một lần (39 video, ước 30–45 phút, 0đ, local), ghi `tmp/kit-baseline/<kit>.srt` và `transcriptSource: "whisper-small"`. Whisper lỗi/thời gian quá thì bỏ, `hasTranscript: false`.
- Prompt chấm **phải nói rõ** "video này thiếu transcript" khi thiếu, để model không đoán bừa. Khi thiếu, bỏ hẳn câu "bản của bạn phải ≥ mẫu" và ghi "mốc tương đối, đo khác hệ".
- 5 video trong `CHAM-5-VIDEO-CU-v1.1.json` **không** dùng làm baseline; chỉ dùng làm bảng đối chiếu kiểm định LLM ở §7.
- Kit không có mẫu hợp lệ (3 kit: `profile-intro` chỉ có 16:9 và đã bị kit-contract chặn, `stickman-meme` là 1080x1080, `unboxing` không có mẫu): **vẫn chạy, vẫn chấm, vẫn đăng**, chỉ không có `baselineDiem` và báo cáo ghi "không có mốc". Không bỏ ca, không chặn đăng (ràng buộc §3).
- Dùng cho: (a) bơm vào prompt topic string "mẫu kit này 76,0/100 (chấm không transcript), bản của bạn nên bằng hoặc hơn"; (b) báo cáo "hôm nay 78 vs mẫu 76" cho anh; (c) tính `deltaVsBaseline` (null nếu không có mốc).

### 5.4 Sửa `pickWinner` (`tools/youtube/user-loop/queue-writer.mjs`)

- Đọc `rubricThamMyV1_1.diem`; nếu một bên `null` thì bên còn lại thắng; cả hai null thì giữ fallback 17h và ghi `pickFallback: true`.
- Luật hoà đúng guide: `|s6 - s17| < 2` là hoà → chọn bên có `muc.A1` cao hơn; A1 bằng nhau thì chọn 17h.
- Ghi `selectedWinner.rubricScore100`, `mucA1`, `baselineDiem` (mẫu kit), `deltaVsBaseline`, `unstable`.
- **Điểm nội lực kết hợp (anh chốt 11/11):** `internalScore60` **có** được ghi, theo công thức §5.2: 3 thành phần do LLM chấm + `visualAudioPacing` lấy từ điểm thẩm mỹ quy đổi. Các `maxPoints` trong `scoringRubric` giữ nguyên (2 + 1,5 + 1,5 + 1 = 6), không đổi trọng số, chỉ đổi nguồn chấm của 1 thành phần.
- Khi ghi lần đầu, ledger thêm vào `ownerDecisionsLocked` (không xoá quyết định cũ): `scoringRubric.internalComposition = { visualAudioPacing: "diem_tham_my_v1_1 / 100 * 1.5", others: "llm/user-loop", approvedBy: "anh Long", approvedAt: "2026-11-11" }`. `scoringRubricLocked` giữ `true`.
- Điểm thẩm mỹ thô vẫn lưu riêng ở `rubricThamMyV1_1` và `selectedWinner.rubricScore100` để so với mốc mẫu kit.

### 5.5 `tools/youtube/user-loop/ledger-writer.mjs` (mới) — thay Gemini

Sau `pickWinner`, append 1 entry vào `dailyLessonsLearned`:

```json
{
  "date": "2026-11-11", "round": 1, "day": 3, "kitId": "tech",
  "abEvaluation": {
    "winner": {"id":"Ngay03_tech_v1_6h_Basic","internalScore60":4.92,"rubricScore100":78.0,"muc":{"A1":3},"flaws":["..."]},
    "loser":  {"id":"...","internalScore60":4.31,"rubricScore100":68.5,"muc":{"A1":2},"flaws":["..."]},
    "margin": 9.5, "hoa": false, "unstable": false
  },
  "aiEvolutionRuleForNextRun": ["mệnh lệnh cụ thể ≤200 ký tự lấy từ luat_cho_luot_sau của bản thắng"],
  "topicCluster": "chi-phi-that",
  "baselineDiem": 76.0,
  "writtenBy": "user-loop/rubric-llm"
}
```

- Backup ledger (`ledger.bak-<ts>.json`) trước ghi, ghi atomic (tmp + rename).
- Chống trùng: đã có entry cùng `date + kitId` thì cập nhật thay vì thêm.
- Nếu LLM chấm cả hai đều null: vẫn ghi entry với `aiEvolutionRuleForNextRun: null` và `note: "chấm lỗi, không có bài học"`.

### 5.6 Đo theo cụm chủ đề

- Mỗi candidate ghi thêm `topicCluster: "<angleId>"`.
- `tools/youtube/metrics.mjs` (trong scope, không phải tầng Studio): khi cộng dồn view/like/retention theo kit, cộng thêm theo `topicCluster` vào `ledger.topicClusters[cluster] = { n, viewsTotal, videoIds[] }`; `score` chỉ tính khi `n >= 3`.
- Việc **đọc** `topicClusters` để bơm vào prompt sinh kịch bản nằm trong `sokinl-ai/app/tools/intelligence-ledger.mjs` → **không sửa lần này**. Ghi dữ liệu trước, để dành; baseline được bơm qua topic string (scope `tools/youtube`), không qua learning block. Khi anh cho phép đụng tầng Studio thì mở việc riêng.

### 5.8 Phạm vi ghi (chốt)

| Đường dẫn | Ghi? |
|---|---|
| `tools/youtube/**` (kể cả `user-loop/**`, `metrics.mjs`) | có |
| `sokinl-ai/data/kit-baseline-rubric.json` (file dữ liệu mới) | có |
| `.agents/state/daily-publish-queue.json`, `sokinl-intelligence-ledger.json` | có, qua module có backup |
| `tmp/**` (frame, srt, log) | có |
| `sokinl-ai/app/**` (Studio đang chạy) | **không** |
| `out/g3-samples/**`, `~/.claude/skills/**`, `sokinl-ai/app/kits.mjs` | **không** |

### 5.7 Nối vào luồng ca 06h/17h

Trong `run-user-shift.mjs` sau khi `check.ok`:
1. `score = await scoreVideo(...)` (mục 5.2) — timeout 120s, lỗi → null.
2. `entry.rubricThamMyV1_1 = score` + `entry.topicCluster`.
3. `writeCandidate(...)` → `pickWinner(...)` (đã sửa) → `appendLesson(...)` (5.5).
4. `summary.rubric = { diem, baseline, delta }` để Telegram 1 dòng có số.

`--no-score` để tắt chấm (dùng khi cần chạy gấp, hoặc test).

## 6. Test

- `topic-plan.test.mjs`: 3 vòng liên tiếp cùng kit phải ra 3 góc khác nhau; lịch sử giữ đúng 3; cùng `dayIndex+shift` cho cùng kết quả (tất định).
- `rubric-score.test.mjs`: parse JSON hợp lệ; model trả thiếu tiêu chí → null; `diem` tự tính lệch >3 → lấy số tự tính + cảnh báo; timeout → null; chấm 3 lần lấy trung vị đúng; 3 lần lệch >2 điểm → `unstable: true`; fallback không vision → null; không gọi mạng (inject `callModel` giả).
- `queue-writer.test.mjs` (sửa): hoà 1,5 điểm → xét A1; A1 bằng nhau → 17h; một bên null → bên kia thắng.
- `ledger-writer.test.mjs`: append đúng shape; trùng ngày+kit thì cập nhật; backup tạo ra; ghi atomic.
- `kit-baseline.test.mjs`: có 40 kit, mỗi entry có `diem` 0-100.
- Không đụng test cũ đang pass 117/117; chạy lại toàn bộ sau khi xong.

## 7. Kế hoạch cuốn chiếu

1. `topic-plan` + sửa `buildTopic` + queue `topicHistory` (không phụ thuộc LLM, làm trước, rủi ro thấp).
2. `rubric-score` + test mock.
3. Chấm lại **5 video của `CHAM-5-VIDEO-CU-v1.1.json`** bằng chính LLM này rồi so với điểm đã chấm tay: sai lệch ≤ 10 điểm (ngưỡng rubric đã kiểm định) là đạt; đây là cổng kiểm định thật vì có 5 mốc độc lập. Chỉ mẫu tech 28s có mốc 76,0 dùng làm `baselineDiem` thật.
4. `kit-baseline` chấm 40 mẫu (chạy nền, ~30-40 phút).
5. `ledger-writer` + `pickWinner` + nối luồng.
6. Chạy lại ca 6h ở chế độ `--dry-write` để kiểm toàn tuyến trước khi để 17h chạy thật.

Mốc an toàn: nếu 16:30 mà bước 3 chưa đạt, ca 17h hôm nay giữ code cũ; phần mới bật từ ca 06h ngày 12/11.

## 8. Phần để builder tự quyết

- Tên hàm, tách file, cách chia module.
- Cách trích frame (ffmpeg `fps=1/5` hay `select` đều nhau) miễn 12 frame và ≤1280px.
- Có thêm retry 1 lần khi model trả JSON hỏng hay không.
- Định dạng log ra `shift-runs.log` (miễn giữ 1 dòng/ca).

## 9. Builder check — đã xử lý

Builder độc lập nêu 8 câu. 7 câu đã chốt trong doc (baseline thiếu transcript, kit không mốc, nhiễu giám khảo, mốc kiểm định, phạm vi ghi Studio, suffix 17h, fallback không vision). 1 câu thuộc anh, ghi dưới.

## 10. Quyết định của anh Long (đã chốt 2026-11-11)

**Điểm thẩm mỹ kết hợp vào điểm nội lực.** Không thay rubric khoá, không bỏ thành phần nào:
`internal60 = inspiration(0-2) + clarity(0-1,5) + dna(0-1) + diem_tham_my/100*1,5`, đúng 4 thành phần
của `scoringRubric` (2 + 1,5 + 1,5 + 1 = 6). `total10 = internal60 + youtubeSubtotal4`, giữ nguyên
công thức mà `tools/youtube/metrics.mjs` đang dùng cho nhánh `abEvaluation.winner.internalScore60`.
Ghi quyết định này vào `ownerDecisionsLocked.scoringRubric.internalComposition` như §5.4, có
`approvedBy: "anh Long"`, `approvedAt: "2026-11-11"`.

Hệ quả được chấp nhận: từ 11/11 trở đi `total10` đo được đủ 10 điểm (nội lực chấm hằng ngày + YouTube
chấm theo chu kỳ 41 ngày). Lịch sử `total10` trước 11/11 chỉ có 2 mốc, không so trực tiếp được, khi
báo cáo phải ghi rõ mốc ngày để không lẫn.

### Ngưỡng hoà A/B: GIỮ 2 ĐIỂM (anh Long chốt 11/11/2026 12:18)

Số đo thực tế: nhiễu giữa 3-5 lần chấm cùng một video là 0 đến 7,5 điểm. Ngưỡng hoà của rubric v1.1
là chênh dưới 2 điểm (rồi so A1). Anh chốt **giữ nguyên 2 điểm**, không nới theo nhiễu, vì:
- nới ngưỡng là đổi luật xếp hạng đã khoá, sẽ phải chấm lại lịch sử;
- nhiễu đã được ghi minh bạch bằng cờ `unstable` (spread > 2) ở candidate, `selectedWinner` và bài học,
  nên chỗ nào chọn thắng trong vùng nhiễu đều truy được.

Hệ quả chấp nhận: những cặp chênh 2-7 điểm vẫn có thể đổi người thắng nếu chấm lại. Cách xử lý về sau
(không làm lần này): chấm thêm lần nữa cho video `unstable` khi cần chốt, hoặc dùng trung vị của nhiều
ngày thay vì một lần chấm.
