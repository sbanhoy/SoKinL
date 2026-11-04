import json, os, subprocess, textwrap
ROOT = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(ROOT)
MASTER = os.path.join(PROJ, 'out', 'master-16x9.mp4')
CLIPS = [
    ('hook',   0.0,  'MỞ ĐẦU + TITLE (0:00-0:24)', 'đây là phần mở đầu phim, gồm lời mở và title sequence'),
    ('ch1',   49.0,  'CHƯƠNG 1 — ĐỨNG DẬY (0:49-1:13)', 'đoạn giữa chương 1 về Sahelanthropus/Orrorin/Ardi'),
    ('ch2',  119.0,  'CHƯƠNG 2 — BÀN TAY VÀ HÒN ĐÁ (1:59-2:23)', 'đoạn giữa chương 2 về Lucy, dấu chân Laetoli, đồ đá Oldowan'),
    ('ch3',  190.0,  'CHƯƠNG 3 — LỬA (3:10-3:34)', 'đoạn giữa chương 3 về Homo erectus, Turkana Boy, lửa'),
    ('ch4',  265.0,  'CHƯƠNG 4 — NGƯỜI ANH EM KHÁC LOÀI (4:25-4:49)', 'đoạn giữa chương 4 về Neanderthal, Denisovan, lai giống'),
    ('ch5',  347.0,  'CHƯƠNG 5 — TRÍ TƯỞNG TƯỢNG (5:47-6:11)', 'đoạn giữa chương 5 về Jebel Irhoud, Blombos, nghệ thuật hang'),
    ('ch6',  421.0,  'CHƯƠNG 6 — ĐI KHẮP HÀNH TINH (7:01-7:25)', 'đoạn giữa chương 6 về di cư khỏi châu Phi, nông nghiệp'),
    ('ch7',  494.0,  'CHƯƠNG 7 — CHÚNG TA (8:14-8:38)', 'đoạn giữa chương 7 về Çatalhöyük, chữ viết, công nghiệp, 8 tỷ người'),
    ('outro', 556.0, 'KẾT PHIM (9:16-9:40)', 'đoạn cuối phim, phần kết và chuyển sang credit'),
]
DUR = 24
for cid, st, label, desc in CLIPS:
    out = os.path.join(ROOT, 'clips', f'clip-{cid}.mp4')
    if not os.path.exists(out):
        subprocess.check_call(['ffmpeg','-v','error','-y','-ss',str(st),'-t',str(DUR),'-i',MASTER,
            '-vf',"scale=960:540:flags=lanczos",'-c:v','libx264','-crf','26','-preset','veryfast',
            '-c:a','aac','-b:a','96k',out])
    prompt = textwrap.dedent(f"""Đây là một đoạn trích {DUR} giây ({label}) từ phim tài liệu tiếng Việt "TỪ VƯỢN ĐẾN NGƯỜI" — phim 10 phút phong cách Discovery về tiến hoá loài người, làm hoàn toàn bằng pipeline lập trình (Remotion + FFmpeg + TTS local), ảnh từ Wikimedia Commons, nhạc tự soạn.

Bối cảnh đoạn này: {desc}.

Hãy XEM KỸ đoạn video này (hình + chữ + âm thanh) và đánh giá như một giám đốc sáng tạo khó tính đang duyệt phim cho kênh Discovery/Netflix. Chấm điểm 1-10 cho từng tiêu chí:
1. hinh_anh: bố cục, chất lượng ảnh tư liệu, chuyển động Ken Burns/zoom, đồ hoạ bản đồ/timeline/chữ
2. nhip: tốc độ kể, khoảng lặng chết, chuyển cảnh, độ đa dạng cảnh
3. chu_caption: kích thước, độ dễ đọc, có che mặt/che chi tiết không, lỗi dấu tiếng Việt, karaoke
4. am_thanh: giọng đọc, nhạc nền (to/nhỏ), hiệu ứng, độ cân bằng mix
5. ke_chuyen: độ rõ ràng, hấp dẫn, cảm xúc, có bị khô khan/sách giáo khoa không
6. chuyen_nghiep: cảm giác tổng thể so với phim tài liệu thật trên truyền hình
Cuối cùng:
- uu_diem: 3 điểm mạnh CỤ THỂ (nêu giây trong clip, ví dụ "giây 6-9")
- nhuoc_diem: 3 điểm yếu CỤ THỂ (nêu giây trong clip)
- loi_nghiem_trong: các lỗi mà khán giả sẽ bỏ xem ngay (nếu có), mức độ chặn 1-5
- goi_y: 5 gợi ý sửa ưu tiên, mỗi gợi ý nêu rõ sửa CÁI GÌ trong cảnh nào
- cam_xuc: một câu mô tả cảm giác của khán giả YouTube lần đầu xem đoạn này.
CHỈ đánh giá dựa trên những gì THỰC SỰ THẤY/NGHE trong clip, không suy diễn, không bịa. Trả lời bằng tiếng Việt, đúng định dạng JSON như sau:
{{"hinh_anh":8,"nhip":7,"chu_caption":6,"am_thanh":8,"ke_chuyen":7,"chuyen_nghiep":7,"uu_diem":["..."],"nhuoc_diem":["..."],"loi_nghiem_trong":[{{"loi":"...","muc_do":3}}],"goi_y":["..."],"cam_xuc":"..."}}""")
    open(os.path.join(ROOT,'prompts',f'clip-{cid}.txt'),'w').write(prompt)

# transcript critique on captions.srt
cap = os.path.join(PROJ,'out','captions.srt')
tp = textwrap.dedent("""Đây là TOÀN BỘ phụ đề (lời kể) của phim tài liệu tiếng Việt 10 phút "TỪ VƯỢN ĐẾN NGƯỜI" phong cách Discovery về tiến hoá loài người. Hãy đọc và đánh giá phần LỜI KỂ / KỊCH BẢN như biên tập viên:
1. hook 30 giây đầu: có kéo người xem không? câu mở có sáo rỗng/học thuật không?
2. độ humanize: có giọng văn tự nhiên, đời thường, có nhịp cảm xúc không? hay đọc như Wikipedia/sách giáo khoa?
3. nhịp thông tin: câu có quá dài, quá nhiều số liệu/niên đại không? chỗ nào nên cắt hoặc đổi cách diễn đạt?
4. lỗi chính tả/dấu tiếng Việt, thuật ngữ không nhất quán, từ lặp lại nhiều lần
5. tính Discovery: có hình ảnh hoá được không (mỗi câu có gợi được cảnh quay không), có kể chuyện (story) hay chỉ liệt kê sự kiện?
6. 5 câu/đoạn viết lại mẫu cho 5 chỗ yếu nhất — viết lại bằng tiếng Việt tự nhiên hơn, giữ nguyên sự thật.
Trả lời tiếng Việt, gọn, dạng JSON: {"diem_tong":0-10,"diem_hook":0-10,"diem_humanize":0-10,"diem_nhip":0-10,"diem_discovery":0-10,"uu_diem":["..."],"nhuoc_diem":["..."],"loi_chinh_ta":["..."],"cau_viet_lai":[{"goc":"...","moi":"..."}]}""")
open(os.path.join(ROOT,'prompts','transcript.txt'),'w').write(tp)

vp = textwrap.dedent("""Đây là CONTACT SHEET (lưới 12-16 khung hình đại diện toàn bộ phim tài liệu 10 phút "TỪ VƯỢN ĐẾN NGƯỜI", phong cách Discovery về tiến hoá loài người). Hãy đánh giá HỆ THỐNG HÌNH ẢNH / ART DIRECTION như giám đốc sáng tạo:
1. tính nhất quán: màu sắc, độ sáng, style filter, logo, font chữ giữa các cảnh
2. độ đa dạng hình: có bị lặp một kiểu cảnh quá nhiều không (ví dụ chỉ ảnh tĩnh + chữ)? tỷ lệ cảnh trống/bản đồ/chân dung?
3. chất lượng tư liệu: ảnh có bị mờ, răng cưa, sai tỷ lệ, crop lỗi, viền trắng/đen không?
4. đồ hoạ: chữ chương, bản đồ, timeline, lower-third — có dễ đọc, hiện đại, hay rối/già nua?
5. cảm giác tổng thể: nhìn 12 khung này có giống phim Discovery thật không, hay giống slide bài giảng?
Trả lời tiếng Việt, ngắn, dạng JSON: {"diem_art":0-10,"tinh_nhat_quan":0-10,"da_dang":0-10,"chat_luong_tu_lieu":0-10,"do_hoa":0-10,"uu_diem":["..."],"nhuoc_diem":["..."],"goi_y":["..."]}""")
open(os.path.join(ROOT,'prompts','visual.txt'),'w').write(vp)

json.dump({'clips':[{'id':c,'start':s,'label':l} for c,s,l,_ in CLIPS],
           'inputs':{'transcript':cap,'visual':os.path.join(PROJ,'out','contact-sheet.jpg')}},
          open(os.path.join(ROOT,'manifest.json'),'w'), ensure_ascii=False, indent=1)
print('setup ok')
