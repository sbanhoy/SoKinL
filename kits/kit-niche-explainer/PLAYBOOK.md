# PLAYBOOK — kit-niche-explainer (Video giải thích ngắn theo ngách)

Slot #35 · 9:16 1080×1920 · **60–90 giây** · một mascot cố định + tối đa 2 widget số · TTS Việt + phụ đề.
Research G1: `sokinl-ai/docs/research/KIT-NICHE-EXPLAINER.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Kênh làm **một ngách hẹp** và cần dấu nhận diện lặp lại (mascot + widget) để làm 50 video không thiết kế lại.
- Câu hỏi ngách trả lời được trong 60–90 giây, có 2–3 mảnh và một lỗi phổ biến.
- Có số liệu **tự tính được** (thời gian, tỉ lệ, chênh lệch) thay vì số liệu ngành phải dẫn nguồn.

**Không dùng — sang kit khác:**
- Explainer trung tính, không nhân vật → `explainer`.
- Clip 30 giây hình điện ảnh, không nhân vật lặp → `cinematic-explain`.
- Linh vật 3D promo thương hiệu, không dạy nội dung → `mascot-3d`.
- Dạy nghe tiếng Anh song ngữ → `english-listening`.
- Meme 8 giây không lời → `stickman-meme`.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `scenes[].lines[]` | Có | 5 cảnh; hook ≤ 4 giây và phải chứa **từ ngách nguyên văn** |
| `widgets[]` | Có | Mỗi widget: `kind` (`number`/`bars`/`clock`), `label`, số liệu, `when: [dòng, chờ]` |
| `widgets[].rows[].minutes` | Với `bars` | Thanh vẽ theo đúng tỉ lệ phút; `total` phải khớp tổng |
| `widgets[].kind` thêm | Không | `meter` (`ticks[]`, `to` 0–1, `warn`), `compare` (`cols[2]`, `rows[{name,a,b}]`, `best` 0/1, `note`); `clock` có `face` (chữ giữa) |
| `widgets[].prop` | Không | `"watch"`: mascot cầm đồng hồ khi widget hiện |
| `scenes[].card` | Không | Thẻ của cảnh `s02-why` / `s04-mistake` / `s05-now`, cùng dạng một widget (`when` tuỳ chọn; `bars.rows[].when` cho từng hàng mọc theo lời) |
| `scenes[].bubble`, `scenes[].prop`, `scenes[].cta` | Không | Bóng nói cảnh hook; `"watch"` ở cảnh cuối; nút lưu cảnh cuối |
| — | — | Không còn chữ nội dung cứng trong `scenes/*.js`: mọi chữ trên hình lấy từ `storyboard.json`; thẻ/tiêu đề dài tự co (≥ 0,6 lần) trong ô của nó |
| `mascot` | Không | Mặc định Sên (ốc sên đeo kính, SVG tự vẽ trong kit) |
| `brand` | Không | Mặc định brand SoKinL AI |

## 3. Năm nhịp dựng

1. **0–4s hook:** câu hỏi có từ ngách + mascot vào khung, bong bóng một từ.
2. **4–15s vì sao quan trọng:** một thẻ "sức còn lại" cạn dần, để người xem thấy mất gì.
3. **15–55s ba mảnh:** mỗi mảnh một widget (thẻ số → thanh so sánh → đồng hồ); widget sau thay widget trước.
4. **55–70s một lỗi phổ biến:** hai thanh đối chiếu, thanh sai màu đỏ, không liệt kê 5 lỗi.
5. **70–90s việc làm được ngay:** một con số + một câu, CTA ngắn.

## 4. Ba lỗi hay gặp + cách tránh

1. **Mascot xuất hiện dày, lấn nội dung** → mascot 3–6 lần/cảnh trình, luôn ở góc dưới trái, không che widget.
2. **Widget trang trí, không mang số** → mỗi widget phải có ít nhất một con số đọc được; số phải khớp tổng (5+6+8 = 19 phút).
3. **Số liệu ngách bịa** → chỉ dùng số tự tính từ dữ liệu người xem nhập, hoặc bỏ. Ngách y tế/tài chính/pháp lý phải có chuyên gia duyệt trước khi lên video.

## 5. Gate kiểm

**QC máy:**
- 1080×1920, 30fps, 0 khung đen, 0 freeze ≥ 2s, motion energy đạt, −14 LUFS ±1, true peak ≤ −1.
- `hyperframes check` 0 lỗi: contrast ≥ 3:1, không chồng chữ (đã từng fail vì `line-height: 1` trên số lớn).

**Gate nội dung:**
- Từ ngách có trong 4 giây đầu, nguyên văn.
- Mỗi widget mang số; tổng trên thanh khớp phép cộng.
- Một lỗi phổ biến; không claim y tế/tài chính.

## 6. Lệnh dựng

```bash
node scripts/arrange-music.mjs
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs
node scripts/build-timeline.mjs
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
```
