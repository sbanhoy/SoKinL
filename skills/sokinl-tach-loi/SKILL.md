---
name: sokinl-tach-loi
description: Use when a talking-head or voice clip (tiếng Việt) must be turned into a word-timed transcript and trimmed for meaning before cutting — "lấy voice", "chép lời", "cắt gọt lời", "dò văn bản", phụ đề không khớp giọng, bản cắt gãy nghĩa, whisper nghe kém vì tạp âm.
---

# Tách lời từ giọng (sokinl-tach-loi)

> **Máy chép là tinyasr, đã bỏ whisper (anh Long 30/12/2026).** Chạy trên VPS; chỗ nào bên dưới còn ghi «whisper» là số đo và bài học cũ, đọc là «máy nghe». Cài và giới hạn: `tools/nghe-tinyasr/` trong `~/sokinl-ws`. Đo 30/12: chữ sai 11,8 % (Diamond Sky, tiếng gốc ồn) và 4,9 % (TT Genesis). Cần soát tay: tên riêng (Diamond Sky → Raymonsky, tên người nói), số điện thoại, số lúc ghi chữ lúc ghi số. Chữ có `p` = 0.4 là hai lượt nghe khác nhau, soát trước; dấu này chỉ bắt được khoảng 18–30 % chữ sai nên vẫn phải đọc hết lời. Không dùng cho bài hát.

Anh Long đặt 15/12/2026. **Chữ trên video phải là lời anh nói thật; cắt gọt chỉ được BỎ chữ, không thêm, không đảo, không dời mốc.**

Sinh ra từ lỗi thật (Kin 14/12, bản v7 qua 5/5 bộ kiểm nhưng anh dò ra): chữ là bản «đã soát» (bỏ «cái», «gọi là»…) nên không khớp giọng; chọn đoạn theo câu whisper rồi không đọc lại cả bài nên gãy nghĩa 4 chỗ («Chuyển qua» mất «anh muốn», mất «đưa ra cái tin tức», câu cuối mất chủ ngữ, Flow mất câu dẫn).

## Quy trình (5 bước + 2b, theo đúng thứ tự)

| # | Ai | Lệnh / việc | Ra |
|---|---|---|---|
| 1 | DSH | `bash skills/sokinl-tach-loi/scripts/loc_giong.sh <raw.mp4> <J>/work/loi` | `goc48.wav`, `sach48.wav`, `loc_giong.json` (lệch ≤ 10 ms) |
| 2 | DSH | `source ~/mth-env/env.sh; python3 skills/sokinl-tach-loi/scripts/chep_loi.py --wav <J>/work/loi/sach48.wav --out <J>/work/loi --prompt <J>/work/p1/asr_prompt.txt` (đưa cả file, không chia khúc) | `loi_tho.json` (mốc từng chữ), `loi_tho.txt` (chữ kèm số `[i]`) |
| 2b | DSH | `~/ext/align-venv/bin/python skills/sokinl-tach-loi/scripts/can_moc.py --loi <J>/work/loi/loi_tho.json --wav <J>/work/loi/sach48.wav` | `loi_tho.json` mốc căn CTC (bản whisper: `loi_tho.whisper.json`) |
| 3 | **Chỉ huy (Opus)** | Đọc **toàn bộ** `loi_tho.txt`, viết `chon.json` (mẫu dưới) | `chon.json` |
| 4 | Chỉ huy | `python3 skills/sokinl-tach-loi/scripts/cat_got.py --loi <J>/work/loi/loi_tho.json --chon <J>/work/loi/chon.json --out <J>/work/loi --luot <lượt> --wav <J>/work/loi/goc48.wav` | `loi_chuan.txt/json`, `bo.txt`, `keep_<lượt>.json` |
| 5 | DSH | Phiếu cắt P1 của `dsh-talking-head` với `MTH_KEEP` = file bước 4 (copy vào `<J>/work/p1/`) | bản cắt + bộ kiểm |

Bước 1–2b cơ khí → phiếu DSH. Bước 3 là gu/nghĩa → chỉ huy tự làm, không giao DSH.
Số đo 15/12 (Kin 14/12, 304 s): chép **cả file một lần** sót trọn 108–125 s và bịa «Cảm ơn các bạn» ở chỗ lặng → `chep_loi.py` chép **theo khúc VAD ≤ 20 s**. Theo khúc: bản lọc và bản gốc khớp 96 %; bản gốc sót cả câu «Và DSH là cơ khí, đúng không nè» và bịa câu cuối, bản lọc đủ → dùng bản lọc. Chỗ hai bản khác nhau = chỗ chỉ huy phải nghe lại.
**Bước 2b, căn mốc (16/12):** whisper chỉ để NGHE CHỮ; mốc chữ whisper giãn (Kin 14/12: 34 chữ dài > 1,2 s, «rất» 5 s, ranh mảnh lệch 1 chữ → v10 p1d dừng «P09 khong co dao speech»). `can_moc.py` căn lại bằng torchaudio MMS_FA (CTC đa ngữ; tiếng Việt bỏ dấu, số đọc thành chữ) rồi nới mép theo năng lượng ≤ 0,3 s. Đo trên tiếng gốc (`check-mth-moc-chu`): E2 chữ nằm trên tiếng 81,7 % → 94,4 %, chữ dài > 1,2 s 34 → 2, chữ đầu khớp tiếng đầu. venv `~/ext/align-venv` (torch, torchaudio, soundfile; mô hình MMS_FA tải về `~/.cache/torch`, ~1,2 GB). Chạy lại trên bản đã căn thì báo lỗi: căn lại từ `loi_tho.whisper.json`.
HarmoChrono là **lọc giọng**, không phải ASR; trọng số CC BY-NC-SA: chỉ dùng để nghe/chép nội bộ, tiếng trong video vẫn là tiếng gốc.

## Bước 3: đọc hiểu rồi mới cắt

1. Đọc liền cả `loi_tho.txt` một lượt. Viết `y`: bài nói gì, các ý chính theo thứ tự (vd «giao 3 việc: (1) đội hình…, (2)…, (3)…; dặn thêm…»).
2. Chọn khoảng giữ `[i_dau, i_cuoi]`. Mỗi ý giữ phải **tự đứng được**: có chủ ngữ/vị ngữ, có câu dẫn nếu nhắc tên mới (Flow, Gem…), từ nối («chuyển qua», «hoặc là») phải còn vế mà nó nối.
3. Bỏ: ngập ngừng, lặp, nói lại, chuyện nội bộ anh đã cho bỏ. Bỏ một vế → đọc lại câu trước + câu sau: còn nghĩa không?
4. `cat_got.py` in «ĐỌC LIỀN» trong `loi_chuan.txt`: **đọc thành tiếng cả bản đó** trước khi giao bước 5. Chỗ nào phải đoán ý = gãy → sửa `giu`.
5. Gửi anh `loi_chuan.txt` + `bo.txt` khi bỏ cả một ý (anh duyệt ý bỏ).

Mẫu `chon.json`:
```json
{"y": "Anh giao 3 việc: (1) đội hình chuẩn, dùng Flow thay API; (2) video chất lượng, chuyển sang thời sự; (3) tinh gọn hệ thống. Dặn: hiệu ứng phải có nghĩa.",
 "giu": [[12, 30], [41, 77]],
 "dau": {"30": ".", "77": ","},
 "nghe_nham": {"55": {"w": "Gem", "ly_do": "anh nói Gem (tên worker), whisper ghi game"}}}
```

## Luật cứng (script `cat_got.py` chặn, exit 1)

- Chữ giữ = dãy con của lời thô, đúng thứ tự, mốc gốc. Muốn câu khác đi → chọn khoảng khác, không viết lại.
- `nghe_nham`: 1 chữ → đúng 1 chữ, cùng vị trí, có `ly_do`; chỉ cho tên riêng/thuật ngữ whisper nghe sai. Từ đệm anh nói thật («cái», «gọi là», «thì») **giữ nguyên** hoặc bỏ hẳn bằng `giu`, không «làm đẹp».
- `loi_that` (anh Long duyệt 15/12): **chỉ người nói** sửa được lời thành nhiều chữ khi whisper nghe sai/gộp (vd «phải nghĩa nha» → anh xác nhận «phải ý nghĩa nha»); `nguon` ghi anh xác nhận ngày nào. Chỉ huy không tự điền `loi_that`: nghi thì hỏi anh, kèm giây trên clip gốc.
- Độ dài theo ý, không theo nỗi sợ tốn token/dài (anh 15/12: bản 134 s được nếu giữ trọn ý). Không cắt ý để video ngắn lại.
- Dấu câu chỉ `, . ? !`; khoảng cuối kết bằng `. ? !`; chữ đầu câu tự viết hoa (chỉ đổi hoa/thường). Hết câu phải có chấm (luật nhịp N1).

## Bước 5: phiếu cắt cho DSH (đo nhịp thở)

- Copy `keep_<lượt>.json` vào `<J>/work/p1/`; chỉ huy viết `nhip_<lượt>.json` (chỉ khai khe thật ≥ 120 ms) theo `dsh-talking-head` P1 bước 2.
- DSH chạy `p1d → p1e → p1f` (dựng transcript mới) rồi vòng `p1i → p1d → p1e → p1f` (≤ 3 vòng); chạy p1i trước p1f là đọc transcript lượt cũ. Xoá `.tmp/gap_adjust.json` của lượt cũ trước khi bắt đầu.
- `cat_got` tách mảnh ở cuối câu và ở khe ≥ 0,40 s giữa hai chữ giữ (mốc CTC tin cậy, điểm ≥ 0,3, hoặc khe ≥ 1 s); mảnh < 0,2 s gộp vào mảnh kề có khe nhỏ hơn; mép mảnh nằm trong đảo tiếng mà mảnh phủ < 50 % đảo (chữ kéo dài, «ờ» dính liền) thì gắn `cat_giua` (luật OVL_FRAC của p1d). **Trước khi giao DSH:** chạy thử p1d trên bản sao (symlink raw + `.tmp/audio*.wav` + asr, copy keep/nhịp vào `/tmp/<job>`), phải ra «XONG».
- Dấu chấm chỉ đặt ở chỗ nguồn có ngừng thật (≥ ~0,4 s); nói liền thì dùng phẩy, nếu không p1d chèn khoảng nghỉ cuối câu vào giữa tiếng. `chuyen_y` = chữ cuối khoảng mà sau đó chuyển ý (nghỉ 0,70 s). `p1d_auto` đo mép bằng năng lượng tiếng và **giữ trọn hơi thở**; `cat_giua` trong keep báo mép nằm giữa đảo tiếng (khe < 120 ms tới chữ bỏ kề bên).
- `qc=` bắt buộc: `check-mth-p1.py` (T5 ≥ 95 %), `check-mth-moc-chu.py`, `nghe-nhip.py --luat nhip_<lượt>.json` (N1–N7: nghỉ cuối câu, hơi thở, tiếng vào), `so-mau-cat.py`, nghe lại `NGHE-LAI.md`.
- Nghiệm thu của chỉ huy: whisper bản cắt ↔ «ĐỌC LIỀN» khớp; anh nghe bản `-14 LUFS` vừa dò `loi_chuan.txt`.

## Lỗi hay gặp

| Lỗi | Dấu hiệu | Sửa |
|---|---|---|
| Dùng chữ «đã soát» thay lời thật | anh dò thấy chữ khác giọng | chỉ `nghe_nham` 1:1 cho tên riêng |
| Chọn theo câu whisper, không đọc cả bài | từ nối treo, câu thiếu chủ ngữ | bước 3 mục 1, 4 |
| Bộ kiểm xanh = xong | 5/5 PASS mà gãy nghĩa | bộ kiểm không đo nghĩa; đọc liền là cổng riêng |
| Cắt theo mốc whisper | mảnh lệch 1 chữ, p1d «không có đảo speech» | bước 2b `can_moc.py` trước bước 3 |
| Lấy tiếng đã lọc đưa vào video | tiếng «nhựa», vi phạm giấy phép | bản sạch chỉ để chép lời |
| Tin mốc CTC sau chỗ ngập ngừng | bản cắt nghe «chứ còn bằng là» thay «yêu cầu» | mục Soát 1–2, `moc_tay` |
| Giữ cả lần nói hụt | «Banana… Banana… Banana 3» thành «Banana, Banana,» | nghe từng cụm, `moc_tay` chọn lần rõ + `noi_lien` |

## Soát trước khi giao DSH (bài học Kin 14/12: v11 → v18 mất 8 lượt; làm đủ mục này thì 1 lượt)

Chỉ huy làm, mỗi mục có lệnh và tiêu chí đạt. Chỗ nào không đạt thì sửa `chon.json` rồi chạy lại `cat_got.py`, KHÔNG giao DSH để «chạy thử xem».

1. **Mép mảnh giữa tiếng:** `python3 skills/sokinl-tach-loi/scripts/soat_mep.py <J>` → mỗi dòng «vao/ra GIUA DAO» cần mở nghe. Nghe bằng whisper từng cụm nhỏ (đệm 0,3 s, chạy cả có và không có `initial_prompt`) và in năng lượng 10 ms. Mảnh ngắn < 0,6 s thì whisper không làm thước: đọc năng lượng tách âm tiết (đỉnh − đáy ≥ 6 dB), khó thì hỏi anh nghe.
2. **Mốc CTC lệch sau chỗ ngập ngừng:** whisper bỏ sót chữ (nói lắp, «ờ», «bạn làm») thì CTC ép chữ sau vào chỗ sai, lệch tới 0,4 s, điểm vẫn cao (Kin: «yêu» 106,06 thật 105,69; «Banana» lần 3 bị lấy làm «3»). Sửa bằng `moc_tay` có `nguon`. Đã thử và bỏ: token «*» của MMS_FA (không đổi mốc); lùi đầu mảnh tự động về đầu đảo (kéo chữ lạ «rồi» vào).
3. **Nói lắp giữa câu:** `noi_lien` + `moc_tay` cho chữ hai bên + `loi_that` nếu thiếu chữ (anh xác nhận). `noi_lien` tự khai `cat_giua` hai bên (thiếu thì p1d giữ cả đảo, chồng mảnh, p1e «khung nguon khong tien dan»).
4. **Dấu câu:** `text` mảnh mang dấu lời duyệt (`cat_got` tự chép); kiểm `grep '"text"' keep` không còn dấu chấm whisper ở chỗ lời duyệt là phẩy (Kin C07 «tốn tiền.» đỏ oan 3 vòng).
5. **Khe hơi kéo:** khe cuối câu mà nguồn là hơi kéo / thở (năng lượng trên ngưỡng nghe-nhip, không thanh) thì luật nhịp khai `"hoi": true` (xem `dsh-talking-head`); không khai thì p1i không bao giờ đạt.
6. **Chạy thử p1d trên bản sao** (mục Bước 5) phải ra «XONG» và không có hai mảnh cùng đảo trong `cat_bao_cao.md`.
7. **Phiếu DSH:** ghi «chạy từng bước tiền cảnh, chờ xong mới sang bước sau» (v12 thoát khi p1e chạy nền → mp4 5,8 s); trả claim của thợ đã thoát bằng `DSH_SESSION_ID=<ID đầy đủ> scope-claim.sh release`.
8. **Nghiệm thu:** T5 của `check-mth-p1` là whisper cả bài, có lượt loạn (Kin v18: 89,5 % vì bỏ cả cụm ở chỗ không đụng). Đọc `NGHE-LAI.md` theo cửa sổ 6 s; T5 đỏ mà cửa sổ ổn thì gửi anh nghe (`tools/tg.sh file`) đúng giây cần nghe, ghi rõ «chưa xanh T5, anh nghe duyệt».

**Sửa mốc tay và gọt nói lắp (16/12, Kin P24):** `chon.json` có thêm 2 mục. `moc_tay {i: {t0, t1, nguon}}` chỉ dùng khi mốc CTC sai mà có bằng chứng đo lại (năng lượng 10 ms, nghe khúc nhỏ); `nguon` bắt buộc; mốc tay được tính là mốc tin cậy khi tách khe. `noi_lien [i]`: gọt chỗ nói lắp ở giữa câu thì tách mảnh sau chữ i, khe tới mảnh sau là `lien` (p1d 0,08 s), không chèn ngắt phẩy. Chữ anh nói thật mà whisper bỏ sót thì vẫn đi qua `loi_that` (nguồn = anh xác nhận).

