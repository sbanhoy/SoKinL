# PLAYBOOK — kit-stickman-meme (Meme động người que)

Slot #37 · **1:1 1080×1080** · đúng **8 giây**, lặp vòng liền mạch · nét tay, không giọng đọc, một twist.
Research G1: `sokinl-ai/docs/research/KIT-STICKMAN-MEME.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Cần một meme lặp để đăng page/cộng đồng, hiểu trong dưới 2 giây.
- Có một tình huống đời thường + đúng **một** cú twist (đổi hướng, đổi màu, vật thể quay lại).
- Không cần lời, không cần số liệu, được phép "xấu" có chủ ý.

**Không dùng — sang kit khác:**
- Bố cục hình theo nhạc, không nhân vật → `beat-motion`.
- Dạy một việc trong ngách, có số liệu → `niche-explainer`.
- Bài giảng vẽ tay có TTS và phụ đề → `whiteboard-draw`.
- Linh vật thương hiệu 3D → `mascot-3d`.
- Chữ làm nhân vật → `kinetic-type`.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `text.value` | Có | Một dòng, ≤ 4 từ, đặt nửa dưới |
| `cues[]` | Có | Sáu mốc: `idle`, `open`, `out`, `twist`, `back`, `reset` (giây tuyệt đối) |
| `notes[]` | Không | Tối đa 5 vật thể twist: `to:[x,y]`, `rot` |
| `music` | Không | Bed 8 giây + một tiếng pop đúng mốc `twist` |

## 3. Bốn nhịp trong 8 giây

1. **0–2s dựng tình huống:** người que đứng, chữ hiện ở 0,3s.
2. **2–5s hành động chính:** mở ví, vật thể bay ra.
3. **5–6,5s twist:** vật thể đổi màu (đỏ), đầu giật nhẹ, tiếng pop.
4. **6,5–8s trở về trạng thái đầu:** vật thể bị hút về, ví đóng, mọi thứ `set` về 0s trước giây 7,2.

## 4. Ba lỗi hay gặp + cách tránh

1. **Vòng lặp giật vì frame cuối khác frame đầu** → mọi animation phải `set` về trạng thái 0 ở mốc `reset`; nhịp thở dùng chu kỳ chia hết cho 8 (0,8s × 10).
2. **Twist đến ở giây thứ 7** → không kịp đọc. Twist đặt ở 4,5s, chừa 3,5 giây cho cú quay về.
3. **Chữ dài 8–10 từ** → phải đọc hai lần. Trần 4 từ, một dòng, font viết tay (Mali).

## 5. Gate kiểm

**QC máy:**
- MP4 **1080×1080**, 30fps, đúng 8,0 giây, 0 khung đen, 0 freeze ≥ 2s.
- −14 LUFS ±1, true peak ≤ −1, audio 48 kHz stereo (bed + pop).
- `hyperframes check` 0 lỗi; tương phản chữ trên tờ tiền ≥ 3:1.

**Gate nội dung:**
- Đúng 8 giây, lặp vô hạn, không hai twist.
- Không logo/hình thương hiệu người khác; không nội dung miệt thị.
- File ≤ 4 MB để gửi được trong chat.

## 6. Lệnh dựng

```bash
node scripts/arrange-music.mjs     # cắt bed 8 giây từ nhạc CC0 trong kit
node scripts/build-loop.mjs        # mix bed + pop, dựng TIMING (không có giọng đọc)
node scripts/render-and-verify.mjs --out=renders/master-1x1.mp4 --low-memory
node ../../tools/kit-gate/qc-kit.mjs renders/master-1x1.mp4 --kit stickman-meme --aspect 1:1 --expect-sec 8
```
