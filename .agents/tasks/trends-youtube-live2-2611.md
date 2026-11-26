# Task: chạy thật 1 lượt `pull.mjs` với nguồn YouTube (OAuth có sẵn)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=15
risk=R3
approved_by=anh
approved_at=2026-11-26T18:00+07:00
resource=normal
depends_on=trends-niche-v2-2611
subagents=no
constitution=
write_scope=.agents/state/trends/**
write_scope=.agents/runs/trends-youtube-live2-2611/**
qc=bash -c 'f=$(ls -t .agents/state/trends/*.json | head -1); python3 -c "import json,sys;d=json.load(open(sys.argv[1]));s={x[\"id\"] if \"id\" in x else x.get(\"name\"):x for x in d[\"sources\"]};y=s.get(\"youtube\");assert y and y[\"status\"]==\"ok\",y;n=[i for i in d[\"items\"] if i.get(\"source\")==\"youtube\"];assert len(n)>=1,len(n);assert all(i[\"url\"].startswith(\"https://youtu.be/\") for i in n);print(\"youtube ok\",len(n),\"items\")" "$f"'
qc=bash -c 'test -z "$(git status --porcelain -- tools/trends tools/youtube)"'
-->

## Mục tiêu
Chạy thật đúng 1 lần, ngân sách nhỏ, để chứng minh nguồn YouTube hoạt động với OAuth thật trong `.agents/state/youtube.env`.

## Việc phải làm
1. Chạy đúng lệnh: `node tools/trends/pull.mjs --yt-max-search 2` (≈ 201 đơn vị quota). Không chạy lại quá 1 lần nếu lỗi mạng.
2. Không sửa code, không sửa task, không đọc/in/chép giá trị trong `youtube.env`. Không gọi API nào khác.
3. Ghi vào RESULT.md: trạng thái từng nguồn (status + số item), `quota_units`, 5 item YouTube có view cao nhất (tiêu đề, kênh, view, url). Nếu youtube `status:error` thì chép nguyên lý do (đã được code che token).

## Acceptance
- [ ] Mọi `qc=` pass. Không file nào ngoài `write_scope` thay đổi.
- [ ] RESULT.md có mục **Lệch spec** (không lệch thì ghi `không`).
