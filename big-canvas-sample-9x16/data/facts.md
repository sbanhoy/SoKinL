# Facts — Một video AI gồm những gì

Nguồn: quy trình sản xuất nội bộ của studio SoKinL AI (không có số liệu thị trường, không claim kết quả).

| Ý trên map | Thực tế quy trình |
|---|---|
| 3 giây đầu giữ người xem | quy tắc hook của playbook content |
| 4 nhịp kịch bản | cấu trúc mở–thân–chốt–kết của video ngắn |
| một take cho giọng | generate-voiceover thu một lần để giọng không đổi |
| nhạc nhỏ hơn giọng 4–5 dB | measure-mix-balance.py đo trên bản mix |
| khung 9:16, vùng an toàn | aspect.json 1080x1920 + safe box của kit |
| kiểm tra trước khi đăng | render-and-verify + qc-video gate |
