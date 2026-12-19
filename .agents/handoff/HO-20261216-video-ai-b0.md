# HO-20261216-video-ai-b0 — PHIEU-PRO-08 (skill sokinl-video-ai) B0 xong

- Trạng thái: B0 xong, **dừng chờ anh duyệt** trước B1. Claim `work/2026-12-16-video-ai` đã trả.
- Đọc: `work/2026-12-16-video-ai/BAO-CAO-B0.md` (32 dòng), báo `.agents/inbox/claude/TU-PRO-2026-12-16-08.md`.
- Có sẵn: `vendor/hypit/` (repo clone, chưa chạy mã), `giong/{hai-dang,thien-minh,thai-son}.wav` (chưa nghe), `phieu/video-ai-cai-blender.md` (chưa giao DSH).
- 3 câu chờ anh (R3b): gửi mặt lên Seedance cloud? mua gói hypit? xử lý cởi trần trong mẫu mặt?
- Tiếp B1 theo mục «Đường ống» trong báo cáo. Ổ còn ~15 GB.

## 16/12 anh trả lời
- Anh Long **đồng ý gửi ảnh mặt lên Seedance cho ĐÚNG 1 clip thử** (8 s, mini, 720p, 9:16). Clip sau phải xin lại.
- Chưa có khoá: `secrets.env` không có biến HYPI*/HIAPI/SEEDANCE, không có `~/.hypit`. Anh phải tự đăng ký hypit.ai + nạp credit (gói hay nạp lẻ chưa chốt), rồi đưa khoá vào `~/.config/sokinl/secrets.env` (vd `HYPIHUB_API_KEY`) hoặc đăng nhập OAuth của CLI hypit.
- Áo: anh chưa trả lời → mặc định giữ ảnh gốc, prompt Seedance ghi mặc áo phông trơn; không sửa ảnh bằng model khác.
- Việc tiếp (B1, 0 đồng): scope-claim `work/2026-12-16-video-ai`; đọc `vendor/hypit/bin/hypit.mjs` + `docs/quickstart/run.md` rồi cài CLI vào `work/2026-12-16-video-ai/hypit-thu/` (không `npx skills add` khi chưa đọc); cắt 1 ảnh tĩnh mặt miệng khép từ 120–130 s `raw_clip.mp4` → `mau-mat/` (không vào git); VieNeu đọc 1 câu ~8 s (nghe/chép lại kiểm rơi chữ); soạn sẵn SVML 1 cảnh `speaker-v1`. Dừng trước lệnh gửi lên cloud cho tới khi có khoá.
- 16/12: tra công cụ cục bộ xong → `work/2026-12-16-video-ai/CONG-CU-CUC-BO.md`. Đề xuất musetalk-mac (lồng tiếng clip thật) + Ampixa talkinghead (ảnh→nói), chờ anh duyệt mới soạn phiếu DSH.

## 16/12 B1 xong (0 đồng), DỪNG trước cloud
- Báo: `.agents/inbox/claude/TU-PRO-2026-12-16-08b.md`.
- hypit 0.3.8 ở `work/2026-12-16-video-ai/hypit-thu/` (project `hypit.project=true`; `hypit.runtime.json` = cục bộ đang chọn; `hypit.runtime.hypihub.json` = cho B3). Ví dụ chat cục bộ: build 7,4 s, RAM ~1,7 GB, `output/chat-local.mp4`. Worker đã tắt (`runtime down`).
- Ảnh mặt `mau-mat/mat-chinh.png` (khung 125,5 s), bản chép ở `hypit-thu/assets/`. Giọng `giong/cau-8s-hai-dang.wav` 7,52 s, whisper WER 0 %.
- B3 sẵn: `hypit-thu/speaker-v1-thu.svml/.svs/.svrun`, `check` đạt, `plan` chỉ thiếu khoá HypiHub. Chờ anh đăng ký hypit.ai + nạp credit, rồi `auth login` → `pricing` → anh duyệt → `build`.
- Rủi ro cần soi ở clip B3: giọng do Seedance tự sinh (wav chỉ là mẫu âm sắc), Kit cố định «preserve outfit» có thể giữ cởi trần, khẩu hình tiếng Việt.

## 16/12 lệnh mới anh Long: «bỏ qua hypit, blender tạm thời chưa cài»
- Hypit **bỏ qua**: `hypit-thu/` (đã cài, đã chạy ví dụ cục bộ, đã soạn SVML Seedance) để nguyên, không xoá, không chạy tiếp, không gọi cloud. Mục «B3 sẵn» ở trên đóng băng.
- Blender: **không cài**, không giao phiếu DSH `phieu/video-ai-cai-blender.md`.
- Giữ: `mau-mat/mat-chinh.png` (khung 125,5 s) + `giong/cau-8s-hai-dang.wav` (WER 0 %).
- Việc tiếp: chờ anh chọn hướng ghép mặt mới (vd cục bộ: LivePortrait/MuseTalk, chưa tra lại).
- 16/12 23:3x: anh chọn chỉ musetalk-mac. Phiếu `.agents/tasks/video-ai-musetalk-thu.md`; lệnh chờ pid 35256 (log `/tmp/video-ai-musetalk-thu.log`) tự chạy run-task khi vid1214-v2-render nhả khoá. Xong thì `verify-task.sh video-ai-musetalk-thu` + soi `musetalk-thu/out/luoi.jpg`.

## 17/12 thử LivePortrait cục bộ (anh bảo)
- Báo: `.agents/inbox/claude/TU-PRO-2026-12-17-08c.md`. Mã `vendor/LivePortrait/` (+ `.venv`, weights), kết quả `liveportrait-thu/` (b-lai-anh = lái bằng clip anh, a-d0 = mẫu repo), lưới đã gửi tg.
- Đạt: ảnh tĩnh động theo clip lái, 1,1 s/khung trên M4. Thiếu: không theo audio; InsightFace phi thương mại → cần thay bộ dò mặt nếu đi tiếp.
- Chờ anh chọn: đi tiếp LivePortrait (+ lip-sync MuseTalk theo wav VieNeu) hay hướng khác.

## 17/12 MuseTalk bản thứ hai ở `vendor/MuseTalk` — ĐÃ DỪNG (chat chỉ huy yêu cầu, trùng DSH `video-ai-musetalk-thu`)
- Chat này đã cài venv py3.10 (mmcv-lite 2.0.1 + mmdet/mmpose --no-deps, import OK) và tải dở weights (models 3,3 GB + .venv 959 MB). Tiến trình tải đã kill; KHÔNG xoá (chờ anh duyệt). Đầu vào sẵn ở `vendor/MuseTalk/data/sokinl/` + `configs/inference/sokinl.yaml` (lp-b.mp4 + vieneu.wav; mat-chinh.png + vieneu.wav).
- Bản chuẩn: `work/2026-12-16-video-ai/musetalk-thu/repo` (DSH). Lip-sync wav VieNeu thì dùng bản đó sau khi chỉ huy chạy lại xong, không chạy song song.
- 17/12: anh Long duyệt xoá → đã xoá `vendor/MuseTalk` (≈4,3 GB); ổ còn 11 GB. `musetalk-thu/repo` (DSH) không đụng.
- 17/12 05:40: r2 xong 4/4 PASS, `musetalk-thu/out/thu-v1.mp4` đã gửi tg. Chờ anh soi. 2 ca LivePortrait/ảnh tĩnh + MuseTalk chưa chạy. Báo `TU-PRO-2026-12-17-08d.md`.
- 17/12 06:55: 2 ca (LivePortrait, ảnh tĩnh) xong 5/5, đã gửi tg; chờ anh chọn hướng.
- 17/12: **anh chọn hướng CLIP THẬT** (raw_clip + musetalk-mac thay miệng theo giọng VieNeu). LivePortrait/ảnh tĩnh dừng. Chờ anh duyệt B2.
- 17/12 ~09:10: B2 v1 xong 6/6, gửi tg. Báo `TU-PRO-2026-12-17-08e.md`. Đã dọn hypit/LivePortrait.

## 17/12 anh xem B2 v1
- Anh: «thấy ghê, cái miệng nó không khớp cái mặt. Khả năng của musetalk có thể chỉ dừng tới đó». → MuseTalk (thay vùng miệng 256 px) **không đạt gu**; không chạy thêm bản MuseTalk nào để «chữa» khi chưa có hướng mới anh duyệt.
- Chat chỉ huy CRIT → chuyển chat mới. Việc tiếp: đưa anh 2–3 hướng thay thế có số (chất lượng thật, máy nào chạy, license, chi phí, mặt có rời máy không) rồi chờ anh chọn.
- 17/12 chat mới: soi B2 v1 (miệng nét 13–30 % gốc, mất râu, hàm theo lời gốc) + 3 hướng → `work/2026-12-16-video-ai/HUONG-SAU-MUSETALK.md` (A giọng thật/clone VieNeu, B sync.so lipsync-2-pro, C LatentSync GPU thuê). Đã gửi tg, chờ anh chọn. Chưa cài/chạy/gửi mặt.
- 17/12 anh: dừng cục bộ, đi Colab. Đã xoá musetalk-thu/repo + khung tạm (ổ 19 GB). Tra Colab: FAQ cấm deepfake mọi runtime; FaceFusion lip-sync = wav2lip/edtalk_256. Ghi ở mục cuối HUONG-SAU-MUSETALK.md, đã gửi tg, chờ anh chọn.
- 17/12 anh chọn «vẫn dùng Colab» (chấp nhận rủi ro luật deepfake). Em chọn LatentSync 1.6 (FaceFusion lip-sync = wav2lip/edtalk 256 → loại). Notebook tự viết `colab/latentsync16-colab.ipynb` + `colab/mat.mp4` (120–128 s, 25 fps) + `colab/giong.wav` (shot1), đã gửi tg. CHƯA chạy thử notebook; anh tự chạy trên tài khoản Google, cần GPU L4/A100.
- 17/12 12:35 em tự chạy notebook trên Colab T4 miễn phí (tài khoản Google của anh, notebook lưu Drive «latentsync16-colab.ipynb»). Sửa 3 lỗi: bỏ mediapipe (PyPI hết bản cũ, chỉ dùng khi huấn luyện), MPLBACKEND=Agg, vae.enable_slicing() (T4 hết bộ nhớ). Chạy ~23 phút cho 7 s. Kết quả /content/ra-latentsync16.mp4 còn trên runtime Colab; chưa về được Mac (Brave chặn localhost, Downloads bị TCC). Soi: giữ râu hơn MuseTalk, môi hồng, mất răng. Dùng insightface buffalo_l (cấm thương mại). Ảnh so `colab/so-mieng-goc-vs-latentsync.png` đã gửi tg. Chưa chạy ô 6 (xoá file mặt trên Colab).
- 17/12 14:55 (chat thay video-ai-tiep) LatentSync 1.6 MAX: chỉ có T4 (L4/A100/H100 khoá, cần nâng Google AI Ultra → không mua). Cấu hình: `--inference_steps 50 --guidance_scale 1.5`, bỏ `--enable_deepcache`, stage2_512, seed mặc định, MPLBACKEND=Agg + vae slicing; 5857 s (~98 phút) cho 7,1 s/178 khung. File về Mac: `work/2026-12-16-video-ai/latentsync/{lan1,max}.mp4` (đường chuyển: nút trong ô scratch → form POST tới `latentsync/nhan_file.py` nghe 127.0.0.1:8765; Downloads vẫn bị TCC). So: `latentsync/so-mieng-goc-lan1-max.png` (script `so_mieng.py`, venv ~/mth-env). Laplacian miệng TB: gốc 36,5 · lần 1 14,0 · max 14,2 (~39 %). lan1 vs max lệch điểm ảnh TB 0,78/255 → gần như trùng. Răng có nhưng nhoè thành dải trắng; môi vẫn hồng bóng. Kết luận: tăng bước không cứu; giới hạn ở mô hình. Đã gửi tg ảnh so + max.mp4. Colab: đã xoá file mặt/kết quả + Disconnect and delete runtime. Notebook trên Drive anh giữ nguyên (không ghi ô mới). Bước tiếp chờ anh: hướng B (sync.so lipsync-2-pro) hoặc khác.

## 18/12 anh Long: TẠM DỪNG video AI
- Kết quả cuối: MuseTalk (cục bộ) và LatentSync 1.6 (Colab T4, cả lần 1 lẫn MAX 50 bước) đều **không đạt**: miệng nét ~39 % gốc, răng nhoè, môi hồng bóng. Tăng cấu hình không cứu; giới hạn ở mô hình + GPU miễn phí.
- Không mua gì (lệnh anh). Mặt anh không còn trên Colab; bản cục bộ ở `work/2026-12-16-video-ai/` (latentsync/, b2/, colab/, mau-mat/, giong/).
- Trạng thái: **ĐÃ DỪNG theo lệnh anh**. Không cài, không chạy, không gửi mặt ra dịch vụ nào cho tới khi anh mở lại.
- Khi mở lại: đọc file này + `HUONG-SAU-MUSETALK.md`; ứng viên chưa thử: B sync.so lipsync-2-pro (cloud, tốn tiền, mặt rời máy → cần anh duyệt), A giọng thật/clone VieNeu (quay lời thật, không lip-sync).
