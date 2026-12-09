---
name: ds-viet-writing
description: "Viết và biên tập tiếng Việt có gu: văn học/thơ, kịch bản/điện ảnh, nội dung dài. Dùng khi cần viết hay hơn, viết kịch bản hay hơn, chấm/sửa bản nháp, xây giọng Việt, luyện thơ, phân tích phim, hoặc chọn repo/skill viết. Gom repo phân tích, checklist, bài tập và repo sản xuất có kiểm soát; không để repo sinh nội dung thay giọng Việt."
metadata:
  version: 1.0.0
  tags: vietnamese, writing, poetry, screenwriting, film, craft, editing, repo-catalog
---

# DS Viết — kỹ năng viết tiếng Việt

Mục tiêu: biến một bản nháp tiếng Việt thành bản **có hình, có nhịp, có tứ, có giọng** — không phải văn AI chia dòng.

## 0. Chân lý phải nhớ

1. **Không repo nào tự làm em viết hay hơn.** Repo cho quy trình, checklist, corpus, tool; kỹ năng đến từ **đọc mẫu → viết → chấm → viết lại**.
2. **Repo phân tích/checklist** (lapian-notes, screenwriting-skills, director-master, screen-creative-skills) là **nâng kỹ năng**: dùng được.
3. **Repo sản xuất** (sinh truyện, sinh phim, short-drama pipeline) là **draft engine**: dùng 1 lần để lấy xương, rồi **rewrite 100%**. Dùng nhiều thành công thức, không lên tay.
4. **Không có repo nào xử lý giọng Việt.** Tiếng Việt có thanh điệu, lục bát, ca dao, thơ mới; repo Trung/Mỹ chỉ cho cấu trúc. Giọng Việt phải xây bằng **corpus Việt + rubric + đọc to**.
5. **Không copy kịch bản/phim/truyện có bản quyền.** Chỉ học cấu trúc, beat, thủ pháp; không tái bản câu chữ.

## 1. Khi nào dùng

Kích hoạt khi người dùng nói hoặc có ý:

- “viết hay hơn”, “viết kịch bản hay hơn”, “câu chữ chưa hay”, “thiếu thơ ca”
- “chấm bài này”, “sửa đoạn này”, “viết lại cho có hồn”
- “phân tích phim này”, “拉片”, “scene này thiếu gì”
- “repo nào giúp viết”, “cài skill viết”, “ds-viet-writing”
- “viết phim ngắn”, “viết TVC”, “viết nội dung dài”

Không dùng khi: chỉ cần format, dịch máy, đếm chữ, hoặc viết email hành chính ngắn.

## 2. Chọn lane trước khi viết

| Lane | Mục tiêu | Đầu ra | Công cụ chính |
|---|---|---|---|
| **Văn học / thơ** | hình ảnh, nhịp, tứ, giọng | bài thơ, đoạn văn xuôi thơ | `references/corpus-vi.md`, `references/rubrics.md`, `scripts/viet_style_check.py --mode poetry` |
| **Kịch bản / điện ảnh** | cảnh, conflict, turn, subtext | scene, beat sheet, short script | `google-flow-scripting`, `references/rubrics.md`, `scripts/viet_style_check.py --mode screenplay` |
| **Nội dung dài / social** | luận điểm, proof, giọng | bài, thread, script | `article-writing`, `brand-voice`, `content-engine` |
| **Sản xuất nhanh** | xương truyện / outline | draft thô | repo sản xuất, **chỉ 1 lần**, rồi rewrite |

Nếu người dùng không nói lane: suy ra từ format. Thơ/đoạn văn → văn học. Có cảnh, thoại, camera → kịch bản. Có hook/CTA → content.

## 3. Quy trình 7 bước

### Bước 1 — Chốt 4 thứ
- Khán giả là ai.
- Họ phải cảm/thấy gì sau khi đọc.
- Format: thơ, đoạn văn, scene, bài, script.
- Độ dài + ràng buộc (thể thơ, số cảnh, thời lượng).

Không viết câu nào trước khi chốt 4 thứ này.

### Bước 2 — Thu 5–20 mẫu
- Văn học: 5–10 đoạn thơ/ca dao cùng thể hoặc cùng giọng.
- Kịch bản: 3–5 scene cùng genre.
- Nội dung: 5–10 bài của chính tác giả/brand.

Mẫu phải **thật**, không phải mẫu do AI viết. Nếu không có mẫu, nói rõ: “đang viết không có corpus, chất lượng sẽ giảm”.

### Bước 3 — Phân tích mẫu
Với mỗi mẫu, ghi 5 dòng:
1. **Tứ**: bài/scene này muốn nói gì bằng hình?
2. **Hình ảnh cụ thể** nhất.
3. **Nhịp**: câu dài/ngắn, chỗ ngắt.
4. **Từ/giọng** đặc trưng.
5. **Cái họ không làm** (tránh cliché gì).

### Bước 4 — Viết bản 1, không sửa
- Viết liền, không quay lại.
- Với thơ: viết 2–3 bản tứ khác nhau, mỗi bản 4–8 câu.
- Với scene: viết đúng mục tiêu cảnh, conflict, turn.
- Với bài: viết theo outline 1 ý/đoạn.

### Bước 5 — Chấm bằng rubric + script
Chạy:
```bash
python scripts/viet_style_check.py --mode poetry --file draft.md
python scripts/viet_style_check.py --mode screenplay --file scene.md
```
Chấm 6 tiêu chí ở `references/rubrics.md`, thang 1–5. **Không khen chung chung.**

### Bước 6 — Viết lại 2 lần
- Bản 2: cắt 20–30% chữ; thay 1 tính từ cảm xúc bằng 1 hành động/hình.
- Bản 3: đọc to; sửa chỗ lúng túng; đổi 1 hình cliché thành hình cụ thể.
- Không đưa bản 1 cho người dùng trừ khi họ yêu cầu “bản thô”.

### Bước 7 — Lưu bài học
- Voice profile: dùng `brand-voice` nếu là nội dung dài.
- Ghi 1–3 dòng vào `content-kit/learnings.md`: hình nào hiệu quả, cliché nào lặp, nhịp nào hỏng.

## 4. Văn học & thơ

### 4.1 Luật
- **Hình ảnh cụ thể > tính từ cảm xúc.** “Mưa trên mái rạ” > “nỗi buồn man mác”.
- **Một bài một tứ.** Không nhồi 3 ý.
- **Cắt 20–30%.** Bài thơ hay thường ngắn hơn bản nháp.
- **Đọc to.** Chỗ lúng túng là chỗ nhịp hỏng.
- **Không dùng “buồn”, “nhớ”, “cô đơn”, “hạnh phúc”, “yêu thương”** nếu có thể thay bằng hành động/hình.
- **Không vần cưỡng.** Thà bỏ vần còn hơn vần sai nghĩa.

### 4.2 Nhịp Việt
- **Lục bát**: 6/8; vần chân; thanh bằng/trắc; nhịp 2/2/2 hoặc 3/3.
- **Song thất lục bát**: 7/7/6/8.
- **Thơ tự do**: nhịp theo hơi thở, không theo số chữ; vẫn cần chỗ ngắt.
- **Ca dao**: hình ảnh đời thường, so sánh, điệp; học cách “nói ít”.
- Tránh lạm dụng từ Hán-Việt nếu không đúng điển cố.

### 4.3 Bài tập
1. **2 câu lục bát**, cấm 4 từ: nhớ, buồn, tuổi thơ, quê.
2. **4 câu 7 chữ**, mỗi câu phải có 1 hình ảnh cụ thể.
3. **1 đoạn 80 chữ** văn xuôi thơ, không tính từ cảm xúc.
4. **Viết lại 1 câu cliché** thành 1 hành động.
5. **Đọc to 3 lần**, gạch chỗ phải lấy hơi giữa từ.

## 5. Kịch bản & điện ảnh

### 5.1 Scene engine
Mỗi scene phải trả lời:
- **Mục tiêu**: nhân vật muốn gì trong cảnh?
- **Conflict**: ai/cái gì cản?
- **Turn**: cuối cảnh thay đổi gì? (thông tin, quan hệ, quyết định)
- **Subtext**: điều không nói ra.
- **Vào muộn, ra sớm**: bắt đầu sau khi cảnh đã bắt đầu; kết thúc trước khi nó kết thúc.

Nếu scene không có turn → cắt hoặc gộp.

### 5.2 Thoại
- Nhân vật không nói đúng điều họ nghĩ.
- Mỗi câu thoại phải làm ít nhất 2 việc: đẩy cảnh + lộ tính cách/ẩn ý.
- Cắt “à”, “ừ”, “anh biết không”, giải thích thừa.
- Đọc to: thoại hay phải nói được, không chỉ đọc được.

### 5.3 拉片 (shot-by-shot)
1. Chọn 1 phim/scene có quyền xem.
2. Dùng `lapian-notes` hoặc tự ghi: timeline, structure tree, emotion curve.
3. Chọn 1 scene hay; tách **beat**.
4. Viết lại scene đó bằng bối cảnh của mình.
5. So: scene gốc làm gì mà mình chưa làm?

### 5.4 Checklist trước khi giao
- [ ] Scene có mục tiêu/conflict/turn.
- [ ] Có ít nhất 1 hình ảnh cụ thể.
- [ ] Thoại không giải thích thay hình.
- [ ] Vào muộn, ra sớm.
- [ ] Mỗi cảnh có chức năng; không cảnh nào chỉ “cho đẹp”.
- [ ] Có 1 dòng hook mở, 1 dòng kết đọng.

## 6. Repo stack

Chi tiết + link + license: `references/repo-catalog.md`.

### 6.1 Nâng kỹ năng (ưu tiên)
| Repo | Dùng cho |
|---|---|
| `bkingfilm/lapian-notes` | 拉片, structure tree, emotion curve |
| `jtydhr88/screenwriting-skills` | structure, scene, dialogue, writers-room |
| `Shanyin-ai/shanyin-director-master` | đạo diễn, storyboard 9 cột |
| `VanGong1999/screen-creative-skills` | 31 skill đánh giá/phát triển dự án |
| `chinese-poetry/chinese-poetry` | corpus thơ cổ Trung (học hình ảnh/nhịp) |

### 6.2 Sản xuất (draft engine)
| Repo | Dùng cho | Cấm |
|---|---|---|
| `zenstory-ai/drama-skills` | pipeline short drama | không lấy thoại/giọng |
| `MemeCalculate/moyin-creator` | sản xuất phim hàng loạt | không final |
| `PenglongHuang/chinese-novelist-skill` | xương truyện dài | không final, dễ网文公式 |
| `Agions/dramaxis` | narrative/commentary | không thay craft |

### 6.3 Quy tắc dùng repo sản xuất
1. Chỉ dùng để lấy **outline/xương**, không lấy câu chữ cuối.
2. Tối đa **1 lần** cho 1 dự án.
3. **Rewrite 100%** bằng lane văn học/kịch bản.
4. Chạy `viet_style_check.py`; nếu cliché > 3 → viết lại.
5. Không cài quá 3–5 skill; cài nhiều = loãng context + viết公式化.

## 7. Công cụ trong skill

### `scripts/viet_style_check.py`
Chạy:
```bash
python scripts/viet_style_check.py --mode prose --file draft.md
python scripts/viet_style_check.py --mode poetry --file poem.md
python scripts/viet_style_check.py --mode screenplay --file scene.md
cat draft.md | python scripts/viet_style_check.py --mode prose
```
Output: số câu, độ dài câu, cliché, từ cảm xúc trừu tượng, từ lặp, cảnh báo nhịp. Không thay thế đọc to.

### `references/corpus-vi.md`
Nguồn corpus Việt công khai + cách xây style bank.

### `references/rubrics.md`
Rubric 6 tiêu chí cho thơ và kịch bản; mẫu feedback.

## 8. Rubric (tóm tắt)

### Thơ (30 điểm)
1. Hình ảnh cụ thể (1–5)
2. Nhịp đọc (1–5)
3. Tiết chế (1–5)
4. Tứ/mạch (1–5)
5. Giọng/originality (1–5)
6. Tránh cliché (1–5)

**Đạt:** ≥ 22/30. **Veto:** cliché > 3 hoặc không có hình ảnh cụ thể.

### Kịch bản (30 điểm)
1. Mục tiêu/conflict (1–5)
2. Turn (1–5)
3. Subtext/thoại (1–5)
4. Kể bằng hình (1–5)
5. Cấu trúc/nhịp (1–5)
6. Giọng/originality (1–5)

**Đạt:** ≥ 22/30. **Veto:** scene không có turn hoặc không có conflict.

Chi tiết: `references/rubrics.md`.

## 9. Bài tập 4 tuần

**Tuần 1 — Nhìn**
- 3 ngày: mỗi ngày 1 scene phim; ghi mục tiêu/conflict/turn.
- 2 ngày: 1 bài thơ; gạch hình ảnh cụ thể.
- 2 ngày: viết 2 câu lục bát/ngày.

**Tuần 2 — Bắt chước**
- Viết lại 1 scene từ phim đã xem bằng bối cảnh Việt.
- Viết 1 bài thơ theo thể lục bát, không dùng từ cảm xúc.
- Chạy `viet_style_check.py` mỗi ngày.

**Tuần 3 — Cắt**
- Lấy bản tuần 2, cắt 30%.
- Đổi 3 tính từ thành hành động/hình.
- Đọc to, ghi chỗ lúng túng.

**Tuần 4 — Giọng**
- Viết 1 đoạn 150 chữ về một ký ức thật, không dùng “tôi cảm thấy”.
- Viết 1 scene 2 phút, chỉ 1 nhân vật, 1 mục tiêu.
- Nhờ người khác đọc; hỏi: “chỗ nào họ thấy giả?”.

## 10. Giới hạn & đạo đức

- **Không repo nào xử lý giọng Việt.** Skill này xử lý bằng corpus + rubric; repo chỉ là module.
- **Bản quyền**: không copy kịch bản/phim/truyện; chỉ học cấu trúc. Không đưa nguyên văn tác phẩm còn bản quyền vào output.
- **Người thật/ảnh thật**: cần consent khi dùng likeness, đặc biệt trẻ em.
- **Không bịa** số liệu, testimonial, giải thưởng.
- **Không dùng** repo sinh nội dung để thay thế phản biện của con người.

## 11. Output contract

Khi được nhờ viết/sửa, trả về:

1. **Lane + giả định** (1–2 dòng).
2. **Bản đã sửa** (không kèm lời khen).
3. **3 thay đổi chính** (cụ thể: cắt gì, đổi hình nào, sửa nhịp nào).
4. **Điểm rubric** (6 tiêu chí, thang 1–5) + 1 veto nếu có.
5. **Bài tập tiếp theo** (1 bài, 10–15 phút).

Nếu người dùng chỉ muốn “nhận xét”, trả 2 điểm mạnh + 3 điểm yếu + 1 câu sửa mẫu. Không dài dòng.
