import base64, json, sys, os, urllib.request, re
ENV='/Users/luongthanhvanlong/VScode/Content Creater/.agents/state/gemini-provider.env'
key=None
for line in open(ENV):
    if 'ADMIN_API_KEY' in line:
        key=line.split('=',1)[1].strip().strip('"').strip("'")
api='http://127.0.0.1:9788/v1/chat/completions'
def img(f):
    b=base64.b64encode(open(f,'rb').read()).decode()
    return {"type":"image_url","image_url":{"url":"data:image/jpeg;base64,"+b}}
def call(files, model="gemini-3.8-flash-high"):
    content=[{"type":"text","text":"Ảnh là các frame liên tiếp của 1 video TikTok tiếng Việt dạy dựng video bằng Claude Code. Với TỪNG ảnh theo thứ tự, chép lại CHÍNH XÁC toàn bộ chữ hiển thị (giữ dấu tiếng Việt, giữ xuống dòng, kể cả chữ nhỏ/footer). Định dạng: '### 1' rồi text. Không bịa, không mô tả hình, không thêm bình luận."}]
    for f in files: content.append(img(f))
    body={"model":model,"messages":[{"role":"user","content":content}],"temperature":0}
    req=urllib.request.Request(api, data=json.dumps(body).encode(), headers={"Content-Type":"application/json","Authorization":"Bearer "+key})
    with urllib.request.urlopen(req, timeout=180) as r:
        d=json.load(r)
    return d["choices"][0]["message"]["content"]
if __name__=="__main__":
    model=sys.argv[1]; files=sys.argv[2:]
    print(call(files, model))
