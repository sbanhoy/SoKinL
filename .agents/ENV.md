# ENV — môi trường máy (DSH chịu trách nhiệm)

- Tạo: 2026-10-31 15:16 +0700 · máy: arm64 · macOS 26.7.1
- Tái tạo: `bash tools/env-doctor.sh` · **Agent GUI không cài tool** — thiếu thì ghi vào result handoff.

## Tool
| Tool | Phiên bản | Đường dẫn |
|---|---|---|
| ffmpeg | ffmpeg version 9.0.2 Copyright (c) 2000-2026 the FFmpeg developers | /opt/homebrew/bin/ffmpeg |
| node | v26.13.0 | /opt/homebrew/bin/node |
| python3 | Python 3.9.6 | /usr/bin/python3 |
| git | git version 2.50.1 (Apple Git-155) | /usr/bin/git |
| brew | Homebrew 7.0.11 | /opt/homebrew/bin/brew |
| jq | jq-1.7.1-apple | /usr/bin/jq |
| rsvg-convert | rsvg-convert version 2.63.4 | /opt/homebrew/bin/rsvg-convert |
| command-code | 1.88.2 | /opt/homebrew/bin/command-code |
| pnpm | 11.1.3 | /opt/homebrew/bin/pnpm |

## App / CLI agent
| Gemini app | đã cài | `/Applications/Gemini.app` |
| Antigravity CLI (agy) | đã cài, CHƯA trong PATH | `/Applications/Gemini.app/Contents/Helpers/agy` |
| DSH CLI | 0.2.1-rc.5 | `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh` (chưa trong PATH) |

## Cổng (không được chiếm khi studio live)
`4317:ĐANG MỞ 4318:ĐANG MỞ 4399:trống`

## Khoảng trống đã biết
- Thiếu trong PATH (thêm vào ~/.zshrc nếu agent CLI cần): ` vieneu hyperframes python-vieneu`
- Argon: **chỉ có trong app Gemini**, không có qua agy/Antigravity CLI → phải handoff tay.
- VieNeu TTS: cài tay trên Mac, cần terminal accept → DSH cài trước khi handoff.
- `agy` dùng chung 1 slot keychain: chạy bridge `gem-task` cùng lúc app Gemini GUI dễ đổi account.

## Dựng lại nhanh (DSH chạy, không giao agent GUI)
```bash
brew install ffmpeg node python@3.12 jq librsvg
npm i -g @google/gemini-cli
npm i -g command-code   # worker nhẹ: command-code -p -m reflection/beam:free
```
