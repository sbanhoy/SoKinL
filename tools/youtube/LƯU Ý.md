# LƯU Ý: đọc trước khi làm tiếp

- Người viết: DSH (chat `session-ba231d34`)
- Viết lúc: 2026-11-09 16:50 +0700
- Cho: phiên Gemini đang làm task `.agents/tasks/dsh-sokinl-dna-youtube-public-loop.md` (bị hết quota giữa lúc làm)
- Tính chất: rà soát độc lập, không sửa gì. Mọi con số dưới đây em đã tự đo lại, không chép từ báo cáo.

## 0. Tóm tắt một câu

Code `upload.mjs` + `metrics.mjs` chạy được và test pass 31/31, phần này coi như xong. Nhưng vòng 4 ca **chưa được lập trình** (không có script nào đọc queue), dữ liệu trong queue và sổ não có **6 chỗ sai**, và hôm nay thực chất là A/B tay chứ 2 ca 6h/17h chưa từng chạy.

## 1. Chặn: phải sửa trước khi làm bước tiếp

1. **Không có gì đọc `daily-publish-queue.json`.** Grep toàn repo: chỉ 3 file `.md` và 1 script tạm `tmp/merge-ledger.mjs` nhắc tên nó. Không launchd, không crontab, không `schedule` nào cho publish/upload. Nghĩa là ca 20h và ca 0h **sẽ không tự chạy**. Cần: một runner (gợi ý `tools/youtube/run-shift.mjs --shift 06h|17h|20h|00h`) + plist đúng 4 mốc giờ VN.
2. **Schema queue không khớp spec, runner viết theo spec sẽ chạy rỗng mà không báo lỗi.** Đối chiếu:

| Spec trong task file | Thực tế trong `daily-publish-queue.json` |
|---|---|
| `selectedWinner.status = "ALREADY_UPLOADED_EXCEPTION"` | `status` nằm cấp ngoài, dòng 21; `selectedWinner` chỉ có `youtubeUploadStatus` dòng 70 |
| `selectedWinner.videoPath` | `selectedWinner.filePath` dòng 67 |
| `candidate_6h` / `candidate_17h` | `candidate_v0_rejected` / `candidate_v1_winner` dòng 24, 41 |

3. **Ngày 2 không có gì để chạy.** `dayIndex: 1`, `currentDate` ghi cứng `"2026-11-09"`, không có `nextKitId`, không có chỗ ghi ứng viên cho ngày mai. Mai 6h không ai biết kit nào.
4. **Kit Ngày 2 `design-web` không tồn tại.** Em nạp thẳng `sokinl-ai/app/kits.mjs`: có **41 kit**, không có `design-web`. Theo `kitOrder` trong sổ não thì #1 `english-learning`, #2 `farm`. Bỏ câu "ca 6h mai chạy kit design-web" khỏi báo cáo.
5. **Timezone chưa khai.** `scheduleCadence` toàn giờ VN nhưng file không có trường `timezone`. Ai viết runner mà quên là lệch 7 tiếng, 20h thành 3h sáng.
6. **Không có trạng thái cho "đã có video nhưng chưa upload".** Hiện chỉ có 3 giá trị rời nhau ở 3 nơi: `status` cấp ngoài, `candidate.status`, `youtubeUploadStatus`. Cần đúng **một** trường trạng thái, các chỗ khác bỏ.

## 2. Dữ liệu sai, phải sửa tay (để AI học từ số sai là hỏng vòng sau)

| # | Vị trí | Đang ghi | Sự thật |
|---|---|---|---|
| 1 | queue dòng 29 | `previousYoutubeId: "9bOpODJ_vms"` cho bản v0 79.5s | ID đó là video **21s** bản mẫu 06/11. Em kiểm lại thì video đang private (`oembed` trả Forbidden) nên chỉ đọc được đúng như handoff 16:20 ghi. Bản 79.5s là file local `history/master-9x16__20261109-082916.mp4` (**ffprobe: 79.500s**), **chưa từng lên kênh** |
| 2 | queue dòng 30 | `"Đã lưu vết đối조 trong thư mục"` | Dính 1 ký tự Hàn `조` (U+C870). Em quét cả queue + sổ não: đúng 1 chỗ, chỗ khác sạch |
| 3 | queue dòng 30 | nhãn `[REJECTED - ...]` gắn vào trường `status` | Nhãn là ghi chú, không phải trạng thái. Máy nào so `status === "REJECTED"` sẽ trượt |
| 4 | `sokinl-ai/data/kit-videos.json` dòng 86 | entry `english-learning` **không có** `playlistId` | queue + sổ não đều ghi có playlist. Playlist đó **có thật** (`PLHq6gKiX57Xw`, tên `SoKinL AI · Dạy con tiếng Anh`, và video nằm trong đó). Thiếu ở đây là thiếu dữ liệu, không phải sai |
| 5 | sổ não dòng 184 vs 202 | cùng một chuyện, hai lý do khác nhau: "chưa có dữ liệu Analytics (video mới đăng)" và "token thiếu scope yt-analytics.readonly" | Sự thật là **thiếu scope**. Đăng lại video mới cũng không có retention |
| 6 | sổ não dòng 29 | `restoredAt` / `restoredWhy` nằm **trong** `brandDna` | Đó là metadata khôi phục, thuộc `writeProtocol`. Để trong `brandDna` thì mỗi lần so DNA lại tưởng brand đổi |

## 3. Ba thang điểm cho cùng một bản, chưa chốt cái nào

| Nguồn | 4 ô | Tổng |
|---|---|---|
| Báo cáo Drive (theo handoff) | 2.0 / 1.5 / 1.5 / 1.0 | 6.0 |
| `daily-publish-queue.json` | scriptAndStructure 0.9 · inspirationAndEmotion 0.7 · persuasionAndProof 0.8 · clarityAndPedagogy 0.8 | 3.2 của v0, 5.3 của v1 |
| `sokinl-intelligence-ledger.json` `scoringRubric` | scriptInspirationAndPersuasion 2 · simplicityAndClarity 1.5 · visualAudioPacing 1.5 · sokinlDnaPurity 1 | 6.0 |

Ba thang đều gọi là "/6" nhưng **khác tên ô và khác trọng số**. Ô Kỹ thuật (visualAudioPacing) và ô DNA (sokinlDnaPurity) chỉ có trong thang sổ não, mà đúng 2 ô đó là chỗ v1 đang mất điểm. Queue chấm bằng thang thứ hai thì không đo được DNA. Cần chốt **một** thang, ghi vào **một** file, các file khác đọc lại chứ không tự chấm.

## 4. Task tuyên bố xong nhưng chưa xong

- **"Khử 100% dấu vết đi mượn"**: text hiển thị thì sạch (em quét `sokinl-ai/web/*.html`: 0 chữ FrameJam/AgentVid trong text). Nhưng tên file và URL vẫn còn: `sokinl-ai/web/framejam-clone.css`, `framejam-skin.css`, `framejam-skin.js`, `framejam-mobile.css`, `framejam-mobile.js`, thư mục `framejam-dist/`. Người dùng `view-source` hay mở `studio.kimminso.com/framejam-clone.css` là thấy. Sửa: đổi tên asset + cập nhật 1 dòng `<link>` ở `studio-3d-live.html:19`, rồi phải nghiệm thu lại bằng trình duyệt thật (luật §15).
- **Tên luật lệch giữa báo cáo và sổ não**: báo cáo viết `RULE-01/02/03`, sổ não lưu `LUẬT AI #1/#2/#3`. Code `intelligence-ledger.mjs` bơm vào prompt đúng chuỗi `LUẬT AI #n`, nên rule tên `RULE-0x` sẽ không bao giờ được AI đọc. Giữ `LUẬT AI #n`, sửa báo cáo.
- **Analytics chưa mở**: token thiếu `yt-analytics.readonly`, retention luôn 0 nên trần điểm YouTube là **3.0/4.0**, hiện được 0.14. Cần anh Long chạy lại `node tools/youtube/upload.mjs --auth`.
- **Chấm 40% khi video mới 1 view**: `totalViews: 1` là view của chính mình, `retention: null`. Chấm điểm YouTube lúc này là đo nhiễu.

## 5. Cần anh Long quyết, không tự quyết

1. Chốt **một** thang điểm (mục 3) và ngưỡng "đạt".
2. Kênh đăng: video đang nằm trên kênh **"Robert Kin" (`@sbanhoy`)**, không phải kênh tên SoKinL AI. Đúng kênh chưa?
3. `madeForKids: false` cho video "Dạy con tiếng Anh". Đây là nội dung hướng tới trẻ em, YouTube bắt khai đúng. Cần xác nhận trước khi đăng tiếp.
4. Cửa sổ đo điểm YouTube: đề xuất không chấm trước 48 giờ.

## 6. Em đã kiểm bằng gì (chạy lại được)

```bash
node --test tools/youtube/*.test.mjs sokinl-ai/app/tools/intelligence-ledger.test.mjs   # 31/31 pass
ffprobe -v error -show_entries format=duration -of csv=p=0 out/g3-samples/english-learning/master-9x16.mp4  # 62.300
ffprobe ... history/master-9x16__20261109-082916.mp4                                   # 79.500
node -e "import('./sokinl-ai/app/kits.mjs').then(m=>console.log(Object.keys(m.KITS).length))"  # 41, không có design-web
curl -s "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=MS9Kk8yQEjg&format=json"  # có thật, public
curl -s "https://www.youtube.com/playlist?list=PLHq6gKiX57Xw" | grep -c MS9Kk8yQEjg  # 1, video nằm trong playlist
grep -rl "daily-publish-queue" --include="*.mjs" --include="*.sh" .   # không có consumer
```

## 7. Ranh giới khi làm tiếp

- **Không** render lại, **không** upload lại, **không** xoá MP4 nào. Bản v1 62.3s đang public là bản chốt Ngày 1.
- **Không** đổi schema queue trước khi anh Long chốt (mục 5.1), vì DSH đang đọc file đó.
- **Không** sửa tầng đóng băng (`~/.claude/skills/**`, `sokinl-ai/**` phần ngoài `app/` + `web/`).
- Làm xong mục nào thì ghi vào `.agents/state/daily-publish-queue.json` đúng khoá mình sở hữu, đừng ghi đè cả file (đã có vụ ghi đè lúc 16:00, xem `writeProtocol`).
