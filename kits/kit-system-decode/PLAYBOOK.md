# PLAYBOOK — kit-system-decode (Giải mã hệ thống)

Slot #34 · 9:16 1080×1920 · 60–150 giây · chữ + đồ hoạ khối, không footage, không người lên hình · TTS Việt + phụ đề cháy máy.
Research G1: `sokinl-ai/docs/research/KIT-SYSTEM-DECODE.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có **một hệ thống đang chạy** mổ được thành 3–5 khối, mỗi khối có đầu vào và đầu ra rõ (dây chuyền, quy trình duyệt, tuyến giao, hệ thống cấp nước).
- Người xem cần hiểu **vì sao đúng thứ tự đó** — tức là có một chỗ hỏng thật để chỉ.

**Không dùng — sang kit khác:**
- Giải thích một hiện tượng trong 30 giây, không có sơ đồ khối → `cinematic-explain`.
- Dạy một khái niệm theo giáo trình, nhiều chương → `animated-lecture`.
- Kể chuyện đã xảy ra theo mốc thời gian → `documentary`.
- Chỉ có danh sách bộ phận mà không nói được cái gì vào, cái gì ra → **không làm**, đó là bài đọc danh mục.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `system` | Có | 1 hệ thống cụ thể, đang chạy; không phải "quy trình chung chung" |
| `stations[]` | Có | 3–5 khối; mỗi khối: nhãn ≤ 4 từ, 1 câu chức năng, 1 đầu ra |
| `bottleneck` | Có | Đúng 1 khối là chỗ hỏng, kèm lý do cơ chế (vì sao khối đó nghẽn) |
| `vo_text` | Không | Không có thì sinh từ các trường trên; giọng kể nghề, không lên gân |
| `brand` | Không | Mặc định brand SoKinL AI |
| `music` | Không | Ambient tối giản 92 bpm; cấm nhạc hùng tráng |

## 3. Bốn nhịp dựng

1. **Mở — 0–6s:** đầu vào và đầu ra bằng hình, chưa nói cơ chế. Không chào hỏi, không đọc tên hệ thống hai lần.
2. **Bung khối — 6–25s:** các khối hiện dần theo lời đọc, mỗi khối một nhãn ≤ 4 từ. Khối chưa tới thì để mờ (opacity thấp), không ẩn hẳn: người xem thấy trước độ dài dây chuyền.
3. **Chạy thử — 25–90s:** một sản phẩm đi qua các khối, dừng ở mỗi khối đúng lúc giọng đọc nói tên khối đó. Khối đi qua rồi thì hạ sáng, đổi chip sang xanh (đầu ra đã có).
4. **Chỗ hỏng — 90–150s:** đèn rọi đúng khối nghẽn, tem đỏ, cho thấy hàng xếp hàng chờ; nói cơ chế nghẽn; rồi chốt bằng câu người xem mang đi được.

Video ngắn hơn 90s vẫn đúng kit nếu đủ bốn nhịp; mẫu hiện tại 60s gộp nhịp 3 và 4.

## 4. Ba lỗi hay gặp + cách tránh

1. **Bung 8–10 khối trong 90 giây** → không khối nào đọng lại. Giữ 3–5 khối; khối thứ 6 phải gộp vào khối trước hoặc cắt.
2. **Không có cảnh chạy thử** → video thành bài đọc danh mục. Bắt buộc có ít nhất một cảnh "một sản phẩm đi qua", khối sáng dần theo giọng.
3. **Chỗ hỏng lộ quá sớm** → mất bất ngờ, người xem bỏ qua phần cơ chế. Tem đỏ chỉ hiện ở nhịp 4; trước đó khối đó vẫn bình thường.

## 5. Gate kiểm

**QC máy (script, bắt buộc PASS trước khi giao):**
- MP4, 9:16, đúng **1080×1920**, **30fps**, **0 khung đen**, **0 freeze > 1,2s**.
- Loudness **−14 LUFS ±1**, true peak ≤ −1 dBTP.
- Thời lượng 60–150s (mẫu 60s).
- Phụ đề có và khớp audio; chữ không đè khối trạm, khối cuối không bị phụ đề che.

**Gate nội dung (người duyệt):**
- Mỗi khối nói được **một đầu vào, một đầu ra**; sai một cái là sai cả sơ đồ.
- Đúng **một** chỗ hỏng, nêu được cơ chế nghẽn, không chỉ nói "hay bị chậm".
- Không bịa thông số kỹ thuật (công suất, tốc độ, nhiệt độ) khi không có tài liệu của chính hệ thống đó.
- Không vẽ bộ phận không tồn tại, không sai thứ tự lắp.
- Nhãn ≤ 4 từ; thuật ngữ lạ giữ tiếng Việt kèm tiếng Anh trong ngoặc ở lần đầu.

## 6. Lệnh dựng

```bash
node scripts/generate-voiceover.mjs      # 1 take, cắt theo cảnh
node scripts/align-voiceover.mjs         # khớp từ với audio
node scripts/build-timeline.mjs          # timeline + mix + TIMING/STORYBOARD
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
node ../../tools/kit-gate/qc-kit.mjs ../../out/system-decode/master-9x16.mp4 --kit system-decode --out ../../out/system-decode/qc.json
```

Nhạc: `bgm-raw.mp3` chỉ 52s, video dài hơn thì `data/music-arrangement.json` phải có segment lặp
(`{"to":[80,100],"from":0}`), và `fadeOut.beat` phải nằm trong thời lượng video.
