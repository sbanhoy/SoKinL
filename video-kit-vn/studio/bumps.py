#!/usr/bin/env python3
"""bumps.py — Engine "bum thông tin nổi" + animation cho overlay 9:16.

Vì sao có module này (góp ý anh Long 2026-11-01):
  Video chỉ có footage + karaoke là phẳng. Cần các BUM (stamp, card, số liệu, mũi tên,
  chữ slam) xuất hiện đúng nhịp nội dung để ý chính đập vào mắt người xem.

Nguyên tắc kỹ thuật:
  - Overlay được chụp từng khung (playwright + __seek(t)), nên MỌI chuyển động phải tính
    bằng JS theo t, KHÔNG dùng CSS keyframes (keyframe chạy theo giờ thật -> lệch khung).
  - Mỗi bump có vòng đời: vào (0–18%) -> giữ (18–88%) -> ra (88–100%).
  - Toạ độ/anchor tính theo px trên khung 1080x1920.

Loại bump:
  stamp   — con dấu xác thực (✓ ĐÃ XÁC THỰC)
  card    — thẻ thông tin (icon + tiêu đề + phụ đề)
  stat    — số liệu đếm lên (đếm số theo thời gian)
  chip    — nhãn nhỏ (⚡ MIỄN PHÍ)
  kinetic — chữ slam giữa khung
  arrow   — mũi tên chú thích
  progress— thanh tiến trình có nhãn
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

# Vùng an toàn: footage quay dọc/ngang crop 9:16 thì MẶT nằm giữa khung (y ~300-1400).
# Bài học 2026-11-01: bump đặt ở "mid" cũ (y=830) che kín mắt người nói.
# Từ nay bump nằm ở lower-third (1150-1450), caption ở 1590+, watermark ở 96-160.
ANCHORS: dict[str, dict[str, int]] = {
    # Đo thực tế trên footage này: đỉnh đầu 28%, cằm 63% -> mặt chiếm y 538..1210.
    # Vùng trống an toàn: trên đầu y 170..480 và dưới cằm y 1220..1470.
    "top": {"x": 540, "y": 300, "w": 900},
    "mid": {"x": 540, "y": 1240, "w": 900},
    "low": {"x": 540, "y": 1400, "w": 900},
    "hud": {"x": 540, "y": 1240, "w": 860},
}

BUMPS_CSS = """
    /* ===== Bump layer (bum thông tin nổi) ===== */
    #bump-layer { position:absolute; inset:0; z-index:70; pointer-events:none; }
    .bump {
      position:absolute;
      will-change: transform, opacity;
      transform-origin: 50% 60%;
      opacity: 0;
      display: none;
    }
    .bump-stamp {
      border: 8px solid var(--stamp, #DC2626);
      background: #FFFFFF;
      color: var(--stamp, #DC2626);
      border-radius: 22px;
      padding: 18px 44px;
      text-align: center;
      box-shadow: 0 0 0 10px rgba(220,38,38,.22), 12px 12px 0 rgba(0,0,0,.55);
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    .bump-stamp .t { font-size: 66px; font-weight: 900; line-height: 1.05; white-space: nowrap; }
    .bump-stamp .s { font-size: 24px; font-weight: 800; margin-top: 8px; letter-spacing: 3px; opacity: .92; }

    .bump-card {
      background: var(--bg, #FFFFFF);
      color: var(--fg, #14110F);
      border: 5px solid var(--bd, #14110F);
      border-radius: 26px;
      box-shadow: 10px 10px 0 var(--sh, #14110F);
      padding: 24px 32px;
      display: flex;
      align-items: center;
      gap: 22px;
    }
    .bump-card .ic {
      width: 76px; height: 76px; flex: 0 0 76px;
      border-radius: 20px;
      display: flex; align-items: center; justify-content: center;
      font-size: 40px; font-weight: 900;
      background: var(--ac, #FFE853);
      color: #14110F;
      border: 4px solid var(--bd, #14110F);
    }
    /* 2026-11-01: min-width:0 + flex:1 để .tx không nở rộng hơn thẻ (chữ tràn ra ngoài mép thẻ trắng) và thẻ không cao vống lên vì dòng flex bị đẩy. */
    .bump-card .tx { display: flex; flex-direction: column; gap: 4px; flex: 1 1 auto; min-width: 0; }
    .bump-card .t { font-size: 40px; font-weight: 900; line-height: 1.12; letter-spacing: -.5px; }
    .bump-card .s { font-size: 24px; font-weight: 700; opacity: .74; line-height: 1.2; }

    .bump-stat {
      text-align: center;
      background: var(--ac, #FFE853);
      border: 6px solid var(--bd, #14110F);
      border-radius: 26px;
      box-shadow: 10px 10px 0 var(--sh, #14110F);
      padding: 18px 40px 22px;
      color: #14110F;
    }
    .bump-stat .n { font-size: 96px; font-weight: 900; line-height: 1; letter-spacing: -3px; }
    .bump-stat .l { font-size: 26px; font-weight: 800; margin-top: 6px; text-transform: uppercase; letter-spacing: 1px; }

    .bump-chip {
      background: #14110F;
      color: #FFFFFF;
      border: 3px solid var(--ac, #FFE853);
      border-radius: 999px;
      padding: 12px 28px;
      font-size: 30px;
      font-weight: 900;
      letter-spacing: .5px;
      box-shadow: 6px 6px 0 rgba(0,0,0,.35);
      white-space: nowrap;
    }
    .bump-chip .u { color: var(--ac, #FFE853); }

    .bump-kinetic { text-align: center; width: 1000px; }
    .bump-kinetic .t {
      font-size: 132px; font-weight: 900; line-height: .95;
      color: #FFFFFF;
      text-transform: uppercase;
      letter-spacing: -3px;
      text-shadow: 0 6px 0 #14110F, 8px 8px 0 rgba(0,0,0,.45);
      -webkit-text-stroke: 3px #14110F;
    }
    .bump-kinetic .t .hl {
      color: var(--ac, #FFE853);
      -webkit-text-stroke: 3px #14110F;
    }
    .bump-kinetic .bar {
      height: 16px; width: 70%; margin: 12px auto 0;
      background: var(--ac, #FFE853);
      border: 4px solid #14110F;
      border-radius: 999px;
    }

    .bump-arrow { display: flex; align-items: center; gap: 10px; }
    .bump-arrow .line { height: 8px; background: var(--ac, #FFE853); border-radius: 4px; border: 2px solid #14110F; }
    .bump-arrow .head { font-size: 54px; color: var(--ac, #FFE853); -webkit-text-stroke: 2px #14110F; }
    .bump-arrow .lb {
      font-size: 26px; font-weight: 900; color: #14110F;
      background: var(--ac, #FFE853); padding: 6px 16px; border-radius: 12px; border: 3px solid #14110F;
      white-space: nowrap;
    }

    .bump-progress { width: 860px; }
    .bump-progress .lb { font-size: 26px; font-weight: 900; color: #FFFFFF; text-shadow: 0 2px 6px rgba(0,0,0,.8); margin-bottom: 8px; letter-spacing: 1px; }
    .bump-progress .track {
      height: 26px; border-radius: 999px; background: rgba(0,0,0,.55);
      border: 3px solid #FFFFFF; overflow: hidden;
    }
    .bump-progress .fill { height: 100%; background: var(--ac, #FFE853); width: 0%; }
"""

BUMPS_JS_TEMPLATE = """
    // ===== Bump engine: mọi chuyển động tính bằng t, không dùng CSS keyframes =====
    const BUMPS = {bumps_json};
    const BUMP_LAYER = document.getElementById('bump-layer');

    function easeOutBack(x) {{
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }}
    function easeOutCubic(x) {{ return 1 - Math.pow(1 - x, 3); }}
    function clamp01(x) {{ return x < 0 ? 0 : (x > 1 ? 1 : x); }}

    function buildBumpEl(b) {{
      const el = document.createElement('div');
      el.className = 'bump';
      el.id = 'bump-' + b.id;
      const ac = b.color || '#FFE853';
      el.style.setProperty('--ac', ac);

      if (b.type === 'stamp') {{
        el.classList.add('bump-stamp');
        el.style.setProperty('--stamp', b.color || '#DC2626');
        el.innerHTML = `<div class="t">${{b.title || ''}}</div>` +
                       (b.sub ? `<div class="s">${{b.sub}}</div>` : '');
      }} else if (b.type === 'stat') {{
        el.classList.add('bump-stat');
        el.innerHTML = `<div class="n" data-to="${{b.value || 0}}">0</div>` +
                       `<div class="l">${{b.title || ''}}</div>`;
      }} else if (b.type === 'chip') {{
        el.classList.add('bump-chip');
        el.innerHTML = b.title || '';
      }} else if (b.type === 'kinetic') {{
        el.classList.add('bump-kinetic');
        el.innerHTML = `<div class="t">${{b.title || ''}}</div>` +
                       (b.sub ? `<div class="bar"></div>` : '<div class="bar"></div>');
      }} else if (b.type === 'arrow') {{
        el.classList.add('bump-arrow');
        const w = b.width || 300;
        el.innerHTML = (b.dir === 'left' ? `<span class="head">◀</span>` : '') +
                       `<span class="line" style="width:${{w}}px"></span>` +
                       (b.dir === 'left' ? '' : `<span class="head">▶</span>`) +
                       (b.title ? `<span class="lb">${{b.title}}</span>` : '');
      }} else if (b.type === 'progress') {{
        el.classList.add('bump-progress');
        el.innerHTML = `<div class="lb">${{b.title || ''}}</div>` +
                       `<div class="track"><div class="fill"></div></div>`;
      }} else {{
        el.classList.add('bump-card');
        el.dataset.disp = 'flex';  // card là flex ngang (icon + khối chữ)
        el.innerHTML = `<div class="ic" style="background:${{ac}}">${{b.icon || '✓'}}</div>` +
                       `<div class="tx"><div class="t">${{b.title || ''}}</div>` +
                       (b.sub ? `<div class="s">${{b.sub}}</div>` : '') + `</div>`;
      }}
      BUMP_LAYER.appendChild(el);
      return el;
    }}

    const BUMP_ELS = BUMPS.map(buildBumpEl);

    function updateBumps(t) {{
      for (let i = 0; i < BUMPS.length; i++) {{
        const b = BUMPS[i], el = BUMP_ELS[i];
        const st = b.start, du = b.dur || 2.2;
        const p = (t - st) / du;
        if (p < 0 || p >= 1) {{ el.style.display = 'none'; el.style.opacity = 0; continue; }}

        el.style.display = el.dataset.disp || 'block';
        const anchor = {anchors_json}[b.anchor || 'mid'] || {{x: 540, y: 830, w: 900}};
        const wpx = b.w || anchor.w;

        // Vào: 0 -> 0.18 ; Ra: 0.86 -> 1
        let op = 1, sc = 1, dx = 0, dy = 0, rot = 0;
        if (p < 0.18) {{
          const q = p / 0.18;
          const e = easeOutBack(q);
          op = clamp01(q * 1.8);
          sc = 0.72 + 0.28 * e;
          dy = (1 - e) * 60;
          rot = (1 - e) * (b.rotate || -6);
        }} else if (p > 0.86) {{
          const q = (p - 0.86) / 0.14;
          op = 1 - easeOutCubic(q);
          sc = 1 - 0.06 * q;
          dy = -22 * q;
        }}

        // Nhịp thở nhẹ khi đang giữ
        const breathe = (p > 0.18 && p < 0.86) ? Math.sin((t - st) * 3.2) * 1.2 : 0;

        if (b.type === 'kinetic') {{
          sc *= 1 + Math.sin(t * 2.4) * 0.012;
        }}
        if (b.type === 'stamp') {{
          rot = (b.rotate !== undefined ? b.rotate : -6) + Math.sin(t * 1.6) * 0.8;
        }}

        el.style.opacity = op.toFixed(3);
        el.style.left = (anchor.x - wpx / 2) + 'px';
        el.style.top = anchor.y + 'px';
        el.style.width = wpx + 'px';
        el.style.transform =
          `translate(0px, ${{(dy + breathe).toFixed(2)}}px) scale(${{sc.toFixed(4)}}) rotate(${{rot.toFixed(2)}}deg)`;

        if (b.type === 'stat') {{
          const nEl = el.querySelector('.n');
          if (nEl) {{
            const to = Number(b.value || 0);
            const q = clamp01((p - 0.12) / 0.55);
            const val = Math.round(to * easeOutCubic(q));
            nEl.textContent = (b.prefix || '') + val.toLocaleString('vi-VN') + (b.suffix || '');
          }}
        }}
        if (b.type === 'progress') {{
          const fEl = el.querySelector('.fill');
          if (fEl) {{
            const q = clamp01((p - 0.1) / 0.75);
            fEl.style.width = (100 * easeOutCubic(q)).toFixed(1) + '%';
          }}
        }}
      }}
    }}
"""


def bumps_css() -> str:
    return BUMPS_CSS


def bumps_html() -> str:
    return '  <div id="bump-layer"></div>\n'


def bumps_js(bumps: list[dict[str, Any]]) -> str:
    return BUMPS_JS_TEMPLATE.format(
        bumps_json=json.dumps(bumps, ensure_ascii=False),
        anchors_json=json.dumps(ANCHORS, ensure_ascii=False),
    )


def normalize_bumps(raw: list[dict[str, Any]], duration: float) -> list[dict[str, Any]]:
    """Chuẩn hoá + kẹp thời gian bump vào trong video, bỏ bump rỗng."""
    out: list[dict[str, Any]] = []
    for i, b in enumerate(raw or []):
        if not isinstance(b, dict):
            continue
        try:
            start = float(b.get("start", 0.0))
            dur = float(b.get("dur", 2.2))
        except (TypeError, ValueError):
            continue
        if dur <= 0.2:
            continue
        start = max(0.0, min(start, max(0.0, duration - 0.4)))
        dur = min(dur, max(0.4, duration - start))
        item = dict(b)
        item["id"] = str(b.get("id") or f"b{i}")
        item["start"] = round(start, 3)
        item["dur"] = round(dur, 3)
        item["type"] = str(b.get("type") or "card")
        out.append(item)
    out.sort(key=lambda x: float(x["start"]))
    # Không cho 2 bump chiếm cùng vùng cùng lúc (chồng chữ)
    kept: list[dict[str, Any]] = []
    for b in out:
        dup = False
        for k in kept:
            if str(k.get("title")) == str(b.get("title")) and abs(float(k["start"]) - b["start"]) < 6.0:
                dup = True
                break
        if dup:
            continue
        clash = False
        for k in kept:
            same_anchor = k.get("anchor", "mid") == b.get("anchor", "mid")
            overlap = not (b["start"] >= k["start"] + k["dur"] or k["start"] >= b["start"] + b["dur"])
            if same_anchor and overlap:
                clash = True
                break
        if not clash:
            kept.append(b)
    return kept


def load_bumps(path: Path | str) -> list[dict[str, Any]]:
    p = Path(path)
    if not p.is_file():
        return []
    data = json.loads(p.read_text(encoding="utf-8"))
    if isinstance(data, dict):
        data = data.get("bumps", [])
    return data if isinstance(data, list) else []


def auto_bumps(
    captions: list[dict[str, Any]],
    plan: dict[str, Any] | None = None,
    duration: float = 60.0,
) -> list[dict[str, Any]]:
    """Sinh bump mặc định khi người dùng chưa có plan: mở đầu, giữa, kết.

    Đây chỉ là lưới an toàn — bump "đắt" phải do content_plan sinh theo nội dung thật.
    """
    if plan and plan.get("bumps"):
        return normalize_bumps(plan["bumps"], duration)
    if not captions:
        return []

    bumps: list[dict[str, Any]] = []
    bumps.append(
        {
            "id": "hook",
            "type": "kinetic",
            "start": 0.35,
            "dur": 2.0,
            "anchor": "hud",
            "title": "GIỮ CHÂN 3 GIÂY",
            "color": "#FFE853",
        }
    )
    mid = duration * 0.45
    bumps.append(
        {
            "id": "proof",
            "type": "stamp",
            "start": mid,
            "dur": 1.6,
            "anchor": "mid",
            "title": "✓ ĐÃ XÁC THỰC",
            "sub": "SOKINL AI",
            "color": "#DC2626",
            "rotate": -5,
        }
    )
    bumps.append(
        {
            "id": "end",
            "type": "card",
            "start": max(1.0, duration - 3.4),
            "dur": 3.0,
            "anchor": "low",
            "icon": "★",
            "title": "SoKinL AI",
            "sub": "studio.kimminso.com",
            "color": "#52D6A4",
        }
    )
    return normalize_bumps(bumps, duration)
