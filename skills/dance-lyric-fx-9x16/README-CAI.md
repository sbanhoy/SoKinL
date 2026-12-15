# Cài đặt trên máy này — dance-lyric-fx-9x16

Cài ngày 2026-11-06 từ `~/Downloads/dance-lyric-fx-9x16.zip` (bản gốc AgentVid/ReelCrew).

## Đã cài ở đâu

| Nơi | Đường dẫn |
|---|---|
| DSH nạp skill | `~/.agents/skills/dance-lyric-fx-9x16` |
| Mirror cho Claude/Codex | `~/.claude/skills/dance-lyric-fx-9x16` |

Hai bản giống nhau. Sửa lỗi thì sửa cả hai.

## Khác bản gốc (1 dòng)

`scripts/dfx.py` dòng kiểm tra công cụ có phần tử `'-nostdin'` (không phải tên lệnh) nên
`setup` luôn báo thiếu và thoát. Đã bỏ phần tử đó ở cả hai bản; không sửa gì khác.

## Môi trường chạy (lite, không cần Reelcrew)

Máy chưa có `reelcrew`, nên kit chạy chế độ lite: faster-whisper chép lời, RVM tách người,
OpenCV bám đầu, ffmpeg mix. Môi trường đặt **trong workspace** cho khỏi phình `$HOME`:

```bash
export DFX_HOME="/Users/luongthanhvanlong/VScode/Content Creater/tmp/dfx-home"
python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py setup
```

`setup` tạo venv Python 3.11, cài faster-whisper/OpenCV/onnxruntime, tải model tách người
(~15 MB), model chép lời `small` (~470 MB), `puppeteer-core`. Lần đầu 2–5 phút tuỳ mạng.

Muốn dùng mặc định `~/.cache/dance-lyric-fx` thì bỏ biến `DFX_HOME`.

## Dùng

```bash
DFX_HOME=".../tmp/dfx-home" python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py --help
```

Quy trình đầy đủ trong `SKILL.md`. Tóm tắt: `init <proj> --src <url|file>` → `matte` (nền) →
`analyze` (cần `data/loi-bai.txt` là lời thật) → viết `data/cues.js` → `render` → `mix` → `final`.

## Giới hạn đã biết

- Không có Reelcrew: chép lời và tách nền chậm hơn, giờ chữ có thể lệch 0,1–0,4 s; phải nhờ
  người dùng bấm "Chấm giờ" ở các chữ đập quan trọng.
- Không có ảnh AI (`reelcrew image`): dùng SVG có sẵn trong `props.js` hoặc ảnh người dùng đưa.
- Model tải về nằm ngoài gói, không commit.
