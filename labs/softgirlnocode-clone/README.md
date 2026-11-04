# softgirlnocode.com — bản mirror local (2026-11-01)

Clone tĩnh của https://softgirlnocode.com để chạy offline trên máy. **Chỉ dùng để nghiên cứu/tham khảo cá nhân** — nội dung, hình ảnh, video thuộc bản quyền của Audrey / softgirlnocode; không đăng lại, không bán lại.

## Chạy
```bash
cd softgirlnocode-clone
python3 -m http.server 8123 --bind 127.0.0.1
# mở http://127.0.0.1:8123/  và  /ai-edit-suite/
```

## Đã mirror
| Thứ | Số lượng |
|---|---|
| Route (/, /ai-edit-suite, /resources + 4 bài, /zero-to-automate, /contact) | 9 trang |
| Bundle SPA (`assets/index-*.js`, `index-*.css`) | 1 bộ, chạy được như bản gốc |
| Font Kanit + Caveat | 29 file woff2, đã local hoá (không cần mạng) |
| Ảnh/khung demo autocut (`th/`, `brc/`, `fin/`) | 319 frame jpg |
| Card style/hook/title (jpg + webp + mp4) | 14 id |
| Clip b-roll demo (`broll-cut/hold/match`) | jpg + webp + mp4 |
| Hero + before/after AIOS video | 3 mp4 |
| `autocut/data.json` | 6 file thô · 58 segment · 368s (6:08) |

## Cái KHÔNG có trong bản public (nên không clone được)
- "Video Editor Kit" bán 89$ (preorder 71,20$): 4 style template, 8 hook, 17 title effect dạng file/prompt thật.
- 4 module bài giảng, cộng đồng, checklist.
- Trang chỉ có **ảnh preview** của kit + demo autocut mô phỏng, không có app/tool xử lý video nào chạy trên web.
