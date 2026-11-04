# Studio từ mắt người mới — hành trình, chỗ tắc, cách gỡ

Bản phân tích này giả lập **một người thật bước vào trang studio ở "vị trí vô khám phá"** (không brief, không deadline, chỉ có tò mò + một mối nghi ngờ), rồi bóc từng chặng: điều gì giữ họ lại, thông điệp nào cho họ biết trang làm được những loại video gì, chuyện gì xảy ra khi ý tưởng loé lên ("dạy con học tiếng Anh"), và hai cửa *đã chuẩn bị* / *chưa chuẩn bị*.

Mọi nhận định "thực trạng" dưới đây đối chiếu với code đang chạy: `web/index.html` (màn đầu), `web/simple.js` (4 bước Nguyên liệu → Nội dung → Dựng phim → Xuất bản), `app/kits.mjs` (8 kit), `app/router.mjs` (auto-route), `app/tools/simple-draft.mjs` (sinh kịch bản).

---

## 1. Ba người bước vào, ba trạng thái khác nhau

| # | Chân dung | Câu họ tự nói khi vừa mở trang | Họ cần gì trong 10 giây |
|---|---|---|---|
| A | **Người tò mò** — thấy link từ TikTok/Zalo, chưa có nhu cầu | "Ủa cái này làm được gì ta?" | Một thứ để *xem*, không phải để *điền* |
| B | **Người có mối ngứa mơ hồ** — biết mình cần video nhưng chưa thành câu | "Không biết cái này có làm được video kiểu mình muốn không?" | Một tấm bản đồ "làm được những gì" |
| C | **Người có ý tưởng vừa loé** — "phải quay cho con học tiếng Anh" | "Làm sao ra video này **bây giờ**, trước khi mình nguội?" | Đường ngắn nhất tới *nhìn thấy hình hài ý tưởng* |

Hiện trạng trang đầu phục vụ tốt (A) ở tầng *đọc hiểu* (hero rõ, 3 bước, 8 kit), phục vụ (B) ở tầng *danh mục* (8 thẻ), nhưng phục vụ (C) gần như bằng 0 — vì mọi đường vào đều bắt đầu bằng **chọn kit**, trong khi đầu họ đang chứa **một câu ý tưởng**, không chứa "kit".

---

## 2. Mười giây đầu: ba câu hỏi ngầm

Bất kỳ ai cũng chạy ba câu này trong đầu, theo thứ tự, trước khi bấm bất cứ thứ gì:

1. **"Đây là cái gì?"** → định vị một dòng: xưởng dựng video dọc từ nguyên liệu của bạn.
2. **"Nó có làm được video *giống của tôi* không?"** → cần *bằng chứng*, không phải lời hứa.
3. **"Tôi phải bỏ ra bao nhiêu?"** → công sức (bao nhiêu tệp, bao nhiêu câu, bao lâu), tiền (0đ?), và **rủi ro riêng tư** (ảnh con tôi có bị lộ không?).

### Trang đang trả lời thế nào

| Câu hỏi | Thực trạng | Đánh giá |
|---|---|---|
| Đây là cái gì | Hero: "Từ ảnh, clip và một câu mô tả → video dọc 1080×1920" | Tốt |
| Có làm được của tôi không | `#recent` = **dự án trên chính máy này** → máy mới = danh sách trống | **Yếu nhất**. Người mới thấy "chưa ai dùng trang này" |
| Bao nhiêu công sức | Form yêu cầu: chọn kit → kéo tệp → viết 6 dòng mô tả | Nặng, và tới *sau* khi họ đã cuộn qua 8 thẻ + khối 3D |
| Bao nhiêu tiền | Không thấy "0đ" ở đâu trên trang | Thiếu |
| Riêng tư | "Không cần tài khoản. Dữ liệu lưu trên máy" — nằm cuối form, chữ nhỏ | Đúng nhưng bị chôn |

**Hệ quả:** người (A) có thể rời đi mà chưa từng thấy một video nào; người (C) phải đi qua một danh mục trước khi được nói câu ý tưởng đang bốc cháy trong đầu.

---

## 3. Điều gì khiến người ta Ở LẠI — năm lực giữ chân

Giữ người ở lại không phải bằng nội dung dài, mà bằng **năm lực theo thứ tự thời gian**:

1. **Nhận ra mình trong trang** ("trang này nói về người như mình"): một câu ví dụ đúng chân dung, hiện ngay trên màn đầu — mẹ dạy con, chủ shop, nhà vườn, giáo viên, người làm nghề tay chân.
2. **Thấy bằng chứng trước khi phải làm gì**: video mẫu 5–8 giây *xem được ngay tại chỗ*. Hiện 8 thẻ kit là **thẻ chữ** (`kp-word` + `kp-meta`), không có chuyển động, không có tiếng.
3. **Thấy đường ngắn nhất**: "bạn chỉ cần một câu" — thay vì danh mục 8 lựa chọn.
4. **Thấy rẻ**: 0đ · 0 tài khoản · 0 kỹ năng dựng phim · dữ liệu ở nhà. Đây là lợi thế thật của studio (VieNeu + nhạc CC0 + render local) nhưng đang **không được nói thành lời hứa**.
5. **Đã lỡ tay** (sunk cost tích cực): sau khi họ gõ một câu và thấy khung nháp hiện ra, chi phí rời trang tăng vọt. Vì vậy **khoảnh khắc "gõ câu đầu tiên" phải ở trên cùng, không ở cuối trang**.

Ngoài ra, một lực giữ rất thực dụng mà trang chưa có: **lý do quay lại** ("làm video số 2 cùng giọng, cùng bộ lỗi, thành series").

---

## 4. Thông điệp: "trang này tạo được những loại video nào?"

### Ba lỗi đang có

1. **Nhóm theo kỹ thuật sản xuất, không theo mục đích người xem.** "dẫn nguồn", "chỉ nhạc", "khổ ngang 16:9" là ngôn ngữ của người làm video, không phải của người cần video.
2. **Tên kit là tiếng Anh nội bộ**: Farm market / Tech brief / Comic hype / Option compare / Explainer AI / Product promo / Profile intro / English lesson. Người mới phải *dịch* trước khi hiểu.
3. **Không nói "cần đưa gì".** Người dùng phải đoán → đây chính là gốc của nỗi sợ "chắc tôi phải chuẩn bị nhiều lắm".

### Công thức thông điệp 3 tầng

**Tầng 1 — một dòng định vị (dưới H1):**
> 8 kiểu video dọc. Chọn theo *việc bạn cần làm*, không cần biết gì về dựng phim.

**Tầng 2 — ba nhóm theo người xem (giữ 3 nhóm hiện có, chỉnh tên):**
- Bán hàng & sản phẩm (2) — bán được món hàng đang có
- Dạy, giải thích, so sánh (4) — dạy con, giải thích nghề, giúp người ta chọn đúng
- Kể chuyện & hồ sơ (2) — kể chuyện thương hiệu, giới thiệu bản thân

**Tầng 3 — mỗi thẻ 4 dòng cố định (thay cho mô tả dài hiện tại):**

| Dòng | Nội dung | Ví dụ (English lesson) |
|---|---|---|
| Kết quả | 1 câu, thì hiện tại, có con số | "Video 75 giây sửa 3 lỗi tiếng Anh con bạn nói sai mỗi ngày." |
| Dành cho ai | 1 dòng chân dung | "Phụ huynh có con 6–11 tuổi, giáo viên tiểu học." |
| Cần đưa gì | ngắn, có "không cần" nếu không cần | "Chỉ 2–3 lỗi + 1 câu đúng. Không cần ảnh, không cần quay." |
| Xem thử | ▶ 6 giây mẫu | Bắt buộc — đây là *bằng chứng* |

### Bảng thông điệp 8 loại (bản nháp copy)

| Loại | Kết quả (1 câu) | Cần đưa gì | Câu mồi cho người chưa có gì |
|---|---|---|---|
| Farm market | Video 35 giây kể chuyện một món hàng bằng ảnh thật của bạn | 3–5 ảnh + 3 câu | "Nhà tôi bán mật ong rừng, 35 giây, giọng nữ Nam Bộ" |
| Product promo | Video 20 giây cho 1–6 sản phẩm, nhịp nhanh, không cần thu giọng | 1–6 ảnh sản phẩm | "Shop tôi có 3 mẫu túi da mới, làm video 18 giây" |
| Tech brief | Video 60 giây giải thích một tin công nghệ, có dẫn nguồn | 1 chủ đề + 1 link nguồn | "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu" |
| Explainer AI | Video 75 giây biến một việc làm tay thành quy trình có phần mềm làm thay | 1 quy trình + 1 số liệu trước/sau | "Nghề tôi đang ghi sổ tay, muốn giải thích cách tự động hoá" |
| Option compare | Video 48 giây đặt 3–4 lựa chọn cạnh nhau và chốt một cái | 3–4 phương án + 2 fact mỗi cái | "CapCut, Premiere hay AI editor cho người mới?" |
| English lesson | Video 75 giây sửa 2–3 lỗi tiếng Anh hay gặp, có phiên âm chuẩn | 2–3 lỗi (studio gợi ý được) | "Con tôi nói *I'm agree* mỗi ngày" |
| Comic hype | Video 35 giây truyện tranh cho một thông báo/ra mắt | 1 thông báo + 3 ý chính | "Ra mắt bộ 12 mẫu dựng mới" |
| Profile intro | Video 40 giây hồ sơ nghề nghiệp, khổ ngang, lấy từ website | 1 link website cá nhân | "Giới thiệu tôi là kiến trúc sư 12 năm nghề" |

### Một câu chưa ai nói, mà nên nói to

> **5 trong 8 kiểu video không cần ảnh, không cần clip — chỉ cần một câu mô tả.**
> (tech · comic · option-compare · explainer · english-learning — kiểm chứng ở `app/kits.mjs`, `requiredAssets: []`)

Đây là câu trả lời trực tiếp cho nỗi sợ "chắc tôi phải chuẩn bị nhiều", và nó biến điểm yếu thành điểm bán.

---

## 5. Khoảnh khắc loé sáng: "con tôi học tiếng Anh"

### Tâm lý của 120 giây vàng

Ý tưởng loé lên (thường buổi tối): *con nói sai, mình muốn sửa cho con, dạy thì con không nghe, video thì con xem*. Trong 120 giây đó người dùng cần đúng ba thứ, theo thứ tự:

1. **Thấy đường đi** — có loại video đúng cho việc này không?
2. **Thấy con mình trong ví dụ** — mẫu phải đúng ngách, không phải mẫu chung.
3. **Thấy bản nháp của chính mình** — không phải form 4 bước, mà là một khung hình trông giống ý mình.

Không có (3) trong vòng ~1 phút thì "cơn khát" nguội; họ đóng tab và quay lại việc khác.

### Các nút chặn hiện tại (đối chiếu code)

| Nút chặn | Chi tiết | Sửa |
|---|---|---|
| Đảo thứ tự nhận thức | Trang bắt **chọn kit trước**, rồi mới được nói ý tưởng. Trong khi đầu họ chỉ có câu ý tưởng | Đưa ô "Bạn muốn làm video về việc gì?" lên đầu + nút "Để studio chọn loại" (auto-route **đã có sẵn** ở `app/router.mjs` và server tự chọn khi không có kit — chỉ là UI không nói ra) |
| Ngách bị lạc | "English lesson" nằm thẻ thứ 6/8, mô tả "Sửa lỗi dùng từ · phiên âm chuẩn" nghe như **giáo trình người lớn**, không phải "video cho con" | Thêm biến thể ngách ngay trên thẻ: "Dạy con 6–11 tuổi" + 1 ảnh khung hình có vẹt xanh/giấy nhớ (style `sticky-doodle`) |
| Không có giọng | Kit này `voiceDefault: null`, "không voice, không caption" — phụ huynh dạy con mà video **im lặng** thì mất niềm tin ngay | Hai lựa chọn: (a) nói rõ "có phụ đề + phiên âm IPA + nhạc"; (b) bật giọng đọc mẫu câu bằng VieNeu (hạ tầng đã có) — khuyến nghị (b) cho nhánh "dạy con" |
| Người dùng phải tự biết 3 lỗi nào | Họ *không biết* chọn lỗi gì | "Gợi ý nội dung theo ngách": 12 lỗi người Việt hay sai (I'm agree / information**s** / I very like…), tick 1–3 cái → tự sinh kịch bản |
| Chờ mù | Draft chạy LLM local/Gemini 30–90 giây, không có "xem trước sớm" | Hiện khung đầu tiên trong ~10 giây; các bước "đang chọn lỗi → đang viết câu sửa → đang canh chữ" chạy chữ dần |
| Không có bước 2 | Xong video là hết đường | "Làm tiếp video số 2 cùng giọng, cùng bộ lỗi" → biến cơn khát thành series |

### Luồng đề xuất (người (C), từ lúc loé sáng tới lúc có video)

```
[ Đêm, ý tưởng loé ]
  → Ô duy nhất: "Con bạn hay nói sai câu gì?"  (chip gợi ý: "I'm agree", "informations", "I very like")
  → Bấm "Làm video dạy con" → hệ thống tự chọn english-learning + biến thể dạy-con
  → 10s: khung đầu tiên hiện ra (giấy nhớ + câu sai gạch chéo + câu đúng)
  → 30s: kịch bản 5–7 cảnh, mỗi cảnh 1 dòng, sửa được tại chỗ
  → 60s: nghe thử giọng đọc mẫu câu / hoặc xem bản có phụ đề IPA
  → Duyệt → Xuất MP4 + phụ đề + poster  →  "Gửi cho con" / "Làm video số 2"
```

Điểm mấu chốt: **không có bước nào hỏi người dùng một khái niệm họ chưa có** (kit, khổ hình, style, gate). Mọi câu hỏi đều là câu họ đã có sẵn câu trả lời.

---

## 6. Hai cửa: đã chuẩn bị / chưa chuẩn bị

### Cửa 1 — Người đã chuẩn bị (có video, văn bản, hình ảnh)

Vấn đề của họ **không phải "có gì"**, mà là: *có đủ không, đúng định dạng không, có phải up hết không, và nếu thiếu một cảnh thì sao*. Cần:

- **Bảng "cần tối thiểu" ngay trong bước Nguyên liệu**, không phải ở Bản chuyên sâu:
  farm 3 ảnh + 3 câu · promo 1–6 ảnh · tech 1 chủ đề + 1 link · compare 3–4 phương án + 2 fact · english 2–3 lỗi · explainer 1 quy trình + 1 số · profile 1 link · comic 1 thông báo.
- **Cho phép bỏ trống từng dòng** với nhãn "chưa có — gợi ý tôi": không bắt họ rời màn hình để đi chuẩn bị.
- **Nói rõ "cần gì cho cảnh nào"**: studio đã có validate thiếu asset (`app/edit-validate.mjs`) nhưng chỉ ở tầng chuyên sâu — nên đưa lên thành câu người thường hiểu: "Cảnh 3 đang thiếu ảnh — bỏ qua hay dùng ảnh mẫu?"
- **Nạp không chặn**: kéo tệp trong lúc vẫn xem mẫu; giới hạn 150MB / JPG-PNG-HEIC / MP4-MOV (đã có, chỉ cần đặt đúng chỗ).

### Cửa 2 — Người chưa chuẩn bị: năm lối thoát, xếp theo nỗ lực tăng dần

| # | Lối thoát | Hiện có? | Ghi chú |
|---|---|---|---|
| 1 | **Ý mẫu** (chips 3–5 câu theo từng loại) | Không (chỉ có placeholder 1 ví dụ dài) | Rẻ nhất, hiệu quả nhất: bấm là có prompt |
| 2 | **Sinh kịch bản từ 1 câu** | **Có** (`simple-draft.mjs` — Gemini/agy hoặc Gemma local, có fallback regex) | Nhưng không được nói ra; phải quảng cáo: "không cần viết gì, chỉ cần 1 câu" |
| 3 | **Sinh hình** | Một phần: "Sinh Blueprint kỹ thuật" (isometric 1080×1920) trong bước Nguyên liệu; AI footage ở Flow (ngoài) | Khoảng trống: ảnh minh hoạ/stock CC0/nền typography cho 3 kit cần ảnh (farm, promo, profile). Nên tách rõ **0đ** vs **tốn phí** |
| 4 | **Dùng dự án mẫu có sẵn** | Không (chỉ có 2 demo cũ ẩn sau nút "Ví dụ" ở Bản nâng cao) | Rất mạnh: "Bắt đầu từ bản mẫu, sửa 3 chỗ là thành video của bạn" — đặc biệt cho người chưa có gì |
| 5 | **Quay bằng điện thoại 5 phút** | Không | Checklist 3 cảnh cần quay + mẹo ánh sáng; cho lưu project, quay xong up sau |

Nguyên tắc chung cho cửa 2: **không bao giờ để người dùng đứng trước ô trống.** Mỗi ô nhập phải có 3 thứ: một câu ví dụ đúng ngách, một nút "gợi ý cho tôi", và một câu nói rõ *bỏ trống được*.

---

## 7. Sổ ghi chỗ tắc (friction ledger)

Sáu chặng, mỗi dòng: *người dùng băn khoăn gì → họ làm gì → thiếu sót hiện tại → sửa gì*. Ưu tiên: P0 = chặn mất người, P1 = làm nản, P2 = làm đẹp.

### Chặng 0 — Trước khi vào (từ link TikTok/Zalo)
| Băn khoăn | Biểu hiện | Thiếu sót | Sửa | Ưu tiên |
|---|---|---|---|---|
| "Có phải app AI giật tít?" | Do dự, đóng tab | Không có 1 câu định vị + 1 video thật ngay trên cùng | Video mẫu 6s tự chạy ở hero (muted, có phụ đề) | P0 |
| "Có mất tiền không?" | Hỏi trong comment/chat | "0đ" không có trên trang | Ghi "0đ · không cần thẻ · dữ liệu ở máy bạn" cạnh CTA | P0 |
| "Ảnh con tôi có bị lộ?" | Không dám up | Riêng tư chỉ nói ở chân form, chữ nhỏ | Đưa lên hero-facts: "Lưu trên máy bạn, không cần tài khoản" | P1 |

### Chặng 1 — Màn đầu (0–10 giây)
| Băn khoăn | Biểu hiện | Thiếu sót | Sửa | Ưu tiên |
|---|---|---|---|---|
| "Bắt đầu từ đâu?" | Nhìn 4 CTA cạnh tranh: chọn bộ dựng / bản chuyên sâu / Flow / khối 3D | Quá nhiều cửa, một trong đó là "bản chuyên sâu" (đáng ra phải ẩn) | 1 CTA chính duy nhất + "xem mẫu" phụ; đẩy 3D/Flow/chuyên sâu xuống | P0 |
| "Trang này có thật làm được không?" | Cuộn tìm video | `#recent` = dự án local → máy mới trống | Thay/thêm gallery **video mẫu tĩnh** (8 clip) không phụ thuộc dữ liệu máy | P0 |
| "kit là cái gì?" | Bỏ qua phần chọn | Thuật ngữ nội bộ | Đổi "bộ dựng/kit" → "kiểu video"; chỉ giữ chữ "kit" ở Bản chuyên sâu | P1 |

### Chặng 2 — Chọn kiểu video (10–40 giây)
| Băn khoăn | Biểu hiện | Thiếu sót | Sửa | Ưu tiên |
|---|---|---|---|---|
| "Video của tôi thuộc loại nào?" | Chọn theo cảm tính → giữa đường thấy sai | Không có ô nhập ý tưởng ở đầu; auto-route bị ẩn | Ô "việc bạn muốn làm" + nút "để studio chọn" | P0 |
| "1 video = 1 kit, vậy muốn trộn thì sao?" | Sợ bị giới hạn | Câu "1 video = 1 kit" đọc như luật cứng | "Chọn cái gần nhất — đổi được bất cứ lúc nào trước khi dựng" | P1 |
| "Tôi cần chuẩn bị những gì?" | Sợ, nản | Không có "cần đưa gì" trên thẻ | Dòng 3 của thẻ (mục 4) + câu "5/8 kiểu không cần ảnh" | P0 |

### Chặng 3 — Nạp liệu & mô tả (40 giây – 3 phút) — **vách rơi lớn nhất**
| Băn khoăn | Biểu hiện | Thiếu sót | Sửa | Ưu tiên |
|---|---|---|---|---|
| "Tôi phải viết gì vào ô này?" | Nhìn placeholder dài, gõ 2 chữ rồi xoá | Placeholder chỉ là 1 ví dụ đầy đủ, không có gợi ý từng bước | Chip ý mẫu + "gợi ý cho tôi" + câu hỏi dẫn (sản phẩm gì? cho ai? dài bao nhiêu?) | P0 |
| "Bao nhiêu ảnh là đủ? có cần đẹp?" | Up 20 ảnh hoặc 0 ảnh | Không có min spec per kit | "3–5 ảnh là đủ. Ảnh điện thoại là được, không cần studio" | P0 |
| "Tôi không có ảnh" | Bỏ ngang | Không có lối tắt | Nút "Tôi chưa có ảnh → dùng mẫu / sinh hình / chỉ dùng chữ" | P0 |
| "35 giây thì viết bao nhiêu chữ?" | Viết 300 chữ cho video 35s | Không có ước lượng (hệ thống biết 2,6 từ/giây) | Hiện ngay dưới ô: "35 giây ≈ 90 từ — hiện tại 240 từ, cắt bớt?" | P1 |
| "HEIC/Drive có được không?" | Lỗi khi up | Giới hạn có nhưng ở dưới, chữ nhỏ | Đặt ngay trên vùng kéo thả, dạng checklist | P2 |

### Chặng 4 — Chờ dựng nháp (30–120 giây)
| Băn khoăn | Biểu hiện | Thiếu sót | Sửa | Ưu tiên |
|---|---|---|---|---|
| "Treo rồi à?" | F5, bỏ đi | Không có tiến trình người-thường-hiểu | "Đang chọn lỗi → đang viết câu sửa → đang canh chữ" + ước lượng thời gian | P0 |
| "Có thấy gì sớm không?" | Chờ vô vọng | Không xem trước sớm | Khung đầu tiên trong 10s | P0 |
| "Nó có nói sai về sản phẩm của tôi?" | Lo | Không nói rõ "bạn sửa được mọi câu" | "AI viết nháp — bạn duyệt từng câu, không gì được đăng mà bạn chưa thấy" | P0 |

### Chặng 5 — Duyệt & xuất
| Băn khoăn | Biểu hiện | Thiếu sót | Sửa | Ưu tiên |
|---|---|---|---|---|
| "Sửa ở đâu, có phá gì không?" | Sợ sửa | Backup có nhưng chỉ ở tầng chuyên sâu | "Sửa thoải mái — bản cũ luôn được giữ" | P1 |
| "Cái này đăng được chưa?" | Không chắc | Không có nút "đăng" | "Xuất bản cho TikTok / Reels / Shorts" + caption + hashtag gợi ý | P1 |
| "gate A/B là gì?" | Rối | Nếu lọt ra UI thường là hại | Chặn hẳn khỏi luồng thường | P1 |

### Chặng 6 — Sau khi có video
| Băn khoăn | Biểu hiện | Thiếu sót | Sửa | Ưu tiên |
|---|---|---|---|---|
| "Xong rồi thì sao?" | Rời trang, không quay lại | Không có bước tiếp | "Làm video số 2 cùng giọng/cùng bộ lỗi" · "Gửi cho con" · lưu vào series | P1 |

---

## 8. Năm việc làm trước (đều tận dụng thứ đã có trong code)

1. **Đảo thứ tự**: ô "Bạn muốn làm video về việc gì?" lên ngay dưới hero + nút "Để studio chọn kiểu video" → dùng `routeRequest()` sẵn có trong `app/router.mjs`. Kit trở thành *kết quả*, không phải câu hỏi đầu tiên. (P0, ~nửa ngày)
2. **Tám clip mẫu 5–8 giây + một "dự án mẫu bấm-là-chạy"**. Render 1 lần rồi tái dùng; thay cho gallery `#recent` đang phụ thuộc dữ liệu máy. Đây là *bằng chứng* ở câu hỏi số 2. (P0)
3. **Thẻ kit 4 dòng chuẩn** (kết quả / dành cho ai / cần đưa gì / ▶ xem thử) + nhãn "không cần ảnh" cho 5 kiểu procedural. (P0, chỉ là copy + CSS)
4. **Ý mẫu + "chưa có gì?"** cho từng kiểu, nối vào sinh kịch bản đã có; nói to "chỉ cần 1 câu · 0đ". (P0)
5. **Biến thể ngách cho English lesson**: "Dạy con 6–11 tuổi" + 12 lỗi gợi ý + (khuyến nghị) bật giọng đọc mẫu câu. Đây là khoảnh khắc loé sáng điển hình — làm đúng ngách này thì kit thành ví dụ chuẩn cho mọi ngách khác. (P1)

### Chỉ số theo dõi
- % người bấm "Bắt đầu" trong 30 giây đầu.
- Thời gian tới lần *chọn kiểu video* đầu tiên (mục tiêu < 25s, hiện phải cuộn + đọc 8 thẻ).
- % dùng ý mẫu hoặc sinh kịch bản (đo mức "chưa chuẩn bị" thật của tệp người dùng).
- % hoàn thành bước Nội dung (điểm rơi lớn nhất).
- % tạo video thứ 2 trong 7 ngày (chỉ số "cơn khát được giải toả" bền, không phải nhất thời).

---

## 9. Phụ lục — bản copy màn đầu đề xuất

```
SoKinL studio

Làm video dọc 1080×1920 từ một câu mô tả.
5 trong 8 kiểu video không cần ảnh, không cần clip. 0đ, dữ liệu ở máy bạn.

[Bạn muốn làm video về việc gì? ______________________________]
[ Để studio chọn kiểu video ]   [ Xem 8 kiểu video ▶ ]

Gợi ý nhanh:  "Con tôi nói I'm agree"  ·  "Shop tôi có 3 mẫu túi mới"
              "Nhà tôi bán mật ong rừng"  ·  "Giải thích Wi-Fi 7 khác Wi-Fi 6"

── 8 kiểu video ──────────────────────────────
Bán hàng & sản phẩm   ·  Dạy, giải thích, so sánh  ·  Kể chuyện & hồ sơ

[mỗi thẻ: Kết quả · Dành cho ai · Cần đưa gì · ▶ 6 giây mẫu · nhãn "không cần ảnh"]

── Bạn đã có gì rồi? ─────────────────────────
○ Tôi có ảnh/clip    ○ Tôi có chữ/nội dung    ○ Tôi mới chỉ có ý tưởng
```

---

*Tài liệu này là bản phân tích sản phẩm, không phải cam kết kỹ thuật. Mọi mục "có sẵn" đã đối chiếu code ngày 2026-10-29.*
