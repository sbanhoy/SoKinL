#!/usr/bin/env python3
"""overlay.py — Sinh HTML overlay trong suốt (1080x1920) cho bản dựng footage.

Khác biệt so với bản v2 (bài học 2026-11-01):
  1. Caption dạng CỬA SỔ: mỗi khung chỉ hiện 1 cụm 3–4 chữ, không in cả câu 15–20 chữ.
  2. Karaoke chạy theo word-timestamp thật (từ captions.py), khớp tiếng nói.
  3. Có lớp BUM thông tin nổi (bumps.py) — stamp, card, số liệu, chữ slam, mũi tên.
  4. CHỈ MỘT watermark: SoKinL AI (nhãn kênh bịa đã bỏ ngày 2026-11-01).
  5. Hook/hero lấy từ plan nội dung, không hardcode câu quảng cáo giả.

Toàn bộ chuyển động được tính bằng JS trong __seek(t) để khớp từng khung khi render.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import bumps as bump_engine

BRAND = {
    "name": "SoKinL AI",
    "primary": "#52D6A4",
    "secondary": "#264A40",
    "accent": "#FFC21A",
    "url": "editor.kimminso.com",
}

THEMES: dict[str, dict[str, str]] = {
    "bang-kem": {
        "ink": "#14110F",
        "accent": "#FFE853",
        "accent_alt": "#52D6A4",
        "caption_bg": "rgba(16,14,12,0.90)",
        "badge_bg": "#FFFFFF",
    },
    "studio-toi": {
        "ink": "#FFFFFF",
        "accent": "#52D6A4",
        "accent_alt": "#FFC21A",
        "caption_bg": "rgba(10,20,18,0.90)",
        "badge_bg": "#0E1A17",
    },
    "bao-giay": {
        "ink": "#24211E",
        "accent": "#FFC21A",
        "accent_alt": "#DC2626",
        "caption_bg": "rgba(20,17,15,0.90)",
        "badge_bg": "#FFFFFF",
    },
    "avatar": {
        "ink": "#FFFFFF",
        "accent": "#52D6A4",
        "accent_alt": "#FFC21A",
        "caption_bg": "rgba(15,18,26,0.90)",
        "badge_bg": "#121826",
    },
}


def _rel(kit_dir: Path, out_html: Path, *parts: str) -> str:
    return os.path.relpath(kit_dir.joinpath(*parts), out_html.parent)


def generate_overlay_html(
    edl_data: dict[str, Any],
    style: str,
    hook_name: str | None,
    title_name: str | None,
    kit_dir: Path,
    out_html: Path,
    plan: dict[str, Any] | None = None,
    bump_list: list[dict[str, Any]] | None = None,
) -> None:
    """Ghi overlay_render.html — nguồn để playwright chụp từng khung PNG trong suốt."""
    plan = plan or {}
    duration = float(edl_data.get("duration", 10.0))
    th = THEMES.get(style, THEMES["bang-kem"])

    fonts_css = _rel(kit_dir, out_html, "assets/fonts/fonts.css")
    script_css = _rel(kit_dir, out_html, "assets/fonts/script.css")
    logo_rel = _rel(kit_dir.parent, out_html, "sokinl-brand/assets/logo-mark.png")

    captions = edl_data.get("captions") or []
    if not captions:
        # Chế độ TTS / không có word-timestamp: vẫn chia cụm ngắn, không in cả câu
        for seg in edl_data.get("segments", []):
            toks = str(seg.get("text", "")).split()
            if not toks:
                continue
            groups = [toks[i:i + 4] for i in range(0, len(toks), 4)]
            seg_dur = float(seg.get("dur", 2.0))
            step = seg_dur / max(1, len(groups))
            for gi, g in enumerate(groups):
                gs = float(seg.get("start", 0.0)) + gi * step
                wstep = step / max(1, len(g))
                captions.append(
                    {
                        "s": round(gs, 3),
                        "e": round(gs + step, 3),
                        "text": " ".join(g),
                        "words": [
                            {"w": w, "s": round(j * wstep, 3), "e": round((j + 1) * wstep, 3)}
                            for j, w in enumerate(g)
                        ],
                    }
                )
    hooks = plan.get("hook") or {}
    hook_line = str(hooks.get("line") or "").strip()
    hook_badge = str(hooks.get("badge") or "").strip()
    hook_hl = str(hooks.get("highlight") or "").strip()
    hook_dur = float(plan.get("hook_dur") or (2.4 if hook_line else 0.0))
    if not hook_line:
        hook_dur = 0.0

    if bump_list is None:
        bump_list = bump_engine.auto_bumps(captions, plan, duration)
    # Bỏ bum trùng nội dung với hook (hook đã hiện đúng câu đó) — tránh 2 lớp chữ chồng nhau
    if hook_dur > 0:
        def _k(x: str) -> str:
            return "".join(ch for ch in x.lower() if ch.isalnum())
        hook_keys = {_k(hook_line), _k(hook_badge)} - {""}
        bump_list = [
            b for b in bump_list
            if not (
                float(b.get("start", 0)) < hook_dur + 0.4
                and _k(str(b.get("title", ""))) in hook_keys
            )
        ]
    bump_list = bump_engine.normalize_bumps(bump_list, duration)

    cta_text = str(plan.get("cta") or "").strip()
    spell_json = json.dumps(plan.get("spelling") or [], ensure_ascii=False)

    html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=1080, height=1920">
  <title>SoKinL AI — Overlay</title>
  <link rel="stylesheet" href="{fonts_css}">
  <link rel="stylesheet" href="{script_css}">
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    html, body {{
      width: 1080px; height: 1920px; overflow: hidden;
      background: transparent !important;
      font-family: 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, sans-serif;
      position: relative;
      -webkit-font-smoothing: antialiased;
    }}

    /* ===== Watermark duy nhất: SoKinL AI ===== */
    .wm {{
      position: absolute; top: 96px; right: 56px;
      display: flex; align-items: center; gap: 14px;
      background: rgba(12,18,16,0.55);
      border: 2px solid rgba(82,214,164,0.55);
      border-radius: 999px;
      padding: 10px 26px 10px 14px;
      z-index: 120;
      backdrop-filter: blur(6px);
    }}
    .wm img {{ width: 46px; height: 40px; object-fit: contain; }}
    .wm .n {{
      font-size: 30px; font-weight: 900; color: #FFFFFF; letter-spacing: .2px;
      text-shadow: 0 2px 6px rgba(0,0,0,.65);
    }}
    .wm .n b {{ color: {BRAND['primary']}; }}

    /* ===== Hook (chỉ khi plan có hook) ===== */
    .hook {{
      position: absolute; top: 1215px; left: 56px; width: 968px;
      display: none; flex-direction: column; align-items: center; gap: 14px;
      z-index: 110;
    }}
    .hook .bd {{
      background: #E11D48; color: #fff; font-size: 28px; font-weight: 900;
      padding: 8px 26px; border-radius: 999px; letter-spacing: 2px;
      border: 3px solid #fff; text-transform: uppercase;
      box-shadow: 0 6px 18px rgba(0,0,0,.35);
    }}
    .hook .ln {{
      background: rgba(12,12,12,0.92);
      border: 4px solid {th['accent']};
      border-radius: 26px;
      padding: 26px 34px; text-align: center;
      font-size: 58px; font-weight: 900; line-height: 1.16; color: #fff;
      box-shadow: 10px 10px 0 rgba(0,0,0,.55);
      letter-spacing: -1px;
    }}
    .hook .ln em {{ font-style: normal; color: {th['accent']}; }}

    /* ===== Caption cửa sổ (3–4 chữ) ===== */
    .cap-wrap {{
      position: absolute; left: 0; right: 0; bottom: 210px;
      display: flex; justify-content: center;
      z-index: 90;
    }}
    .cap {{
      max-width: 960px;
      background: {th['caption_bg']};
      border: 3px solid rgba(255,255,255,0.16);
      border-radius: 22px;
      padding: 18px 34px;
      text-align: center;
      opacity: 0;
      box-shadow: 0 12px 30px rgba(0,0,0,.45);
    }}
    .cap .w {{
      display: inline-block;
      font-size: 66px; font-weight: 900; line-height: 1.18;
      color: #FFFFFF; letter-spacing: -1px;
      padding: 0 6px;
      transform-origin: 50% 80%;
    }}
    .cap .w.on {{
      color: #14110F;
      background: {th['accent']};
      border-radius: 12px;
    }}
    .cap .gap {{ display: inline-block; width: 14px; }}

    /* ===== CTA cuối ===== */
    .cta {{
      position: absolute; left: 56px; right: 56px; bottom: 300px;
      display: none; z-index: 100;
      background: {BRAND['primary']};
      color: #0B1512; border: 5px solid #0B1512;
      border-radius: 24px; padding: 18px 28px;
      font-size: 40px; font-weight: 900; text-align: center;
      box-shadow: 9px 9px 0 rgba(0,0,0,.55);
    }}

    /* ===== Thanh tiến trình mảnh ===== */
    .pbar {{
      position: absolute; left: 0; bottom: 0; height: 6px; width: 100%;
      background: rgba(255,255,255,0.12); z-index: 200;
    }}
    #pfill {{ height: 100%; width: 0%; background: {BRAND['primary']}; }}

    /* ===== Bảng đánh vần: Đ + O + (HUYỀN) = ĐÒ ===== */
    .spell {{
      position: absolute; left: 0; right: 0; bottom: 205px;
      display: none; align-items: center; justify-content: center; gap: 12px;
      z-index: 96; padding: 0 40px;
    }}
    .spell .sp {{ font-weight: 900; opacity: 0; will-change: transform, opacity; }}
    .spell .lt, .spell .tn {{
      background: rgba(12,12,12,0.88); border: 3px solid rgba(255,255,255,0.20);
      border-radius: 18px; color: #FFFFFF; box-shadow: 0 8px 22px rgba(0,0,0,.45);
    }}
    .spell .lt {{ font-size: 78px; line-height: 1; padding: 12px 20px; }}
    .spell .op {{ font-size: 46px; color: {th['accent']}; padding: 0 2px;
                  text-shadow: 0 4px 14px rgba(0,0,0,.6); }}
    .spell .tn {{ font-size: 38px; line-height: 1; padding: 10px 16px; color: #FFE853;
                  letter-spacing: 1px; }}
    .spell .rs {{
      font-size: 112px; line-height: 1; padding: 10px 30px; letter-spacing: 1px;
      color: #14110F; background: {th['accent']};
      border: 6px solid #14110F; border-radius: 24px;
      box-shadow: 10px 10px 0 rgba(0,0,0,.55);
    }}
    #fx {{ position: absolute; inset: 0; z-index: 120; pointer-events: none; }}

{bump_engine.bumps_css()}
  </style>
</head>
<body>
{bump_engine.bumps_html()}
  <div class="wm">
    <img src="{logo_rel}" alt="SoKinL AI">
    <span class="n">SoKin<b>L</b> AI</span>
  </div>

  <div class="hook" id="hook">
    <div class="bd" id="hook-badge" style="display:{'block' if hook_badge else 'none'}">{hook_badge}</div>
    <div class="ln" id="hook-line">{hook_line}</div>
  </div>

  <div class="cap-wrap"><div class="cap" id="cap"></div></div>
  <div class="spell" id="spell"></div>
  <canvas id="fx" width="1080" height="1920"></canvas>
  <div class="cta" id="cta">{cta_text}</div>
  <div class="pbar"><div id="pfill"></div></div>

  <script>
    const EDL = {json.dumps(edl_data, ensure_ascii=False)};
    const CAPTIONS = {json.dumps(captions, ensure_ascii=False)};
    const TOTAL_DUR = {duration};
    const HOOK_DUR = {hook_dur};
    const CTA_START = {float(plan.get('cta_start') or (duration - 3.2))};
    const CTA_DUR = {float(plan.get('cta_dur') or 3.0)};

    const SPELL = {spell_json};
    const spellEl = document.getElementById('spell');
    const fxCanvas = document.getElementById('fx');
    const fxCtx = fxCanvas.getContext('2d');
    let spellOn = false;
    let curSpell = -2;
    let spellParts = [];

    const capEl = document.getElementById('cap');
    const hookEl = document.getElementById('hook');
    const ctaEl = document.getElementById('cta');
    const pfill = document.getElementById('pfill');

    function easeOutBack(x) {{
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }}
    function clamp01(x) {{ return x < 0 ? 0 : (x > 1 ? 1 : x); }}

    let curChunk = -2;
    let wordEls = [];

    function buildChunk(idx) {{
      const c = CAPTIONS[idx];
      capEl.innerHTML = '';
      wordEls = [];
      if (!c) return;
      const words = c.words && c.words.length
        ? c.words
        : String(c.text || '').split(/\\s+/).map((w, i, arr) => ({{ w, s: i * 0.3, e: (i + 1) * 0.3 }}));
      words.forEach((w, i) => {{
        const sp = document.createElement('span');
        sp.className = 'w';
        sp.textContent = w.w;
        capEl.appendChild(sp);
        wordEls.push({{ el: sp, s: Number(w.s || 0), e: Number(w.e || 0) }});
        if (i < words.length - 1) {{
          const gap = document.createElement('span');
          gap.className = 'gap';
          capEl.appendChild(gap);
        }}
      }});
    }}

    function findChunk(t) {{
      for (let i = 0; i < CAPTIONS.length; i++) {{
        const c = CAPTIONS[i];
        if (t >= c.s && t < c.e) return i;
      }}
      return -1;
    }}

    function updateCaption(t) {{
      if (spellOn) {{ capEl.style.opacity = '0'; return; }}
      const idx = findChunk(t);
      if (idx < 0) {{ capEl.style.opacity = '0'; curChunk = -2; return; }}
      if (idx !== curChunk) {{ buildChunk(idx); curChunk = idx; }}

      const c = CAPTIONS[idx];
      const local = t - c.s;
      const dur = Math.max(0.15, c.e - c.s);

      // Vào nhanh 120ms, ra mềm 90ms cuối cụm
      let op = 1, sc = 1, dy = 0;
      if (local < 0.12) {{
        const q = clamp01(local / 0.12);
        op = clamp01(q * 1.6);
        sc = 0.90 + 0.10 * easeOutBack(q);
        dy = (1 - q) * 14;
      }} else if (dur - local < 0.09) {{
        op = clamp01((dur - local) / 0.09);
      }}
      capEl.style.opacity = op.toFixed(3);
      capEl.style.transform = `translateY(${{dy.toFixed(1)}}px) scale(${{sc.toFixed(3)}})`;

      for (let i = 0; i < wordEls.length; i++) {{
        const w = wordEls[i];
        const on = local >= w.s && local < w.e;
        if (on) {{
          if (!w.el.classList.contains('on')) w.el.classList.add('on');
          const q = clamp01((local - w.s) / 0.10);
          const s2 = 1.0 + 0.07 * easeOutBack(q);
          w.el.style.transform = `scale(${{s2.toFixed(3)}})`;
        }} else {{
          if (w.el.classList.contains('on')) w.el.classList.remove('on');
          w.el.style.transform = 'scale(1)';
        }}
      }}
    }}

    function buildSpell(b) {{
      spellEl.innerHTML = '';
      spellParts = [];
      const mk = (cls, txt, at, dur) => {{
        const d = document.createElement('div');
        d.className = 'sp ' + cls;
        d.textContent = txt;
        spellEl.appendChild(d);
        spellParts.push({{ el: d, at: Number(at || 0), dur: Number(dur || 0.18) }});
      }};
      mk('lt', b.letter, b.t_letter, 0.20);
      mk('op', '+', Number(b.t_letter) + 0.06, 0.16);
      mk('lt', b.vowel, b.t_vowel, 0.20);
      mk('op', '+', Number(b.t_vowel) + 0.06, 0.16);
      mk('tn', '(' + b.tone + ')', b.t_tone, 0.20);
      mk('op', '=', Number(b.t_tone) + 0.05, 0.16);
      mk('rs', b.result, b.t_result, 0.26);
    }}

    function updateSpell(t) {{
      let hit = -1;
      for (let i = 0; i < SPELL.length; i++) {{
        if (t >= Number(SPELL[i].start) && t < Number(SPELL[i].end)) {{ hit = i; break; }}
      }}
      if (hit < 0) {{
        spellOn = false;
        spellEl.style.display = 'none';
        curSpell = -2;
        return;
      }}
      spellOn = true;
      const b = SPELL[hit];
      if (hit !== curSpell) {{ buildSpell(b); curSpell = hit; }}
      spellEl.style.display = 'flex';
      const tail = Number(b.end) - t;
      spellEl.style.opacity = tail < 0.16 ? clamp01(tail / 0.16).toFixed(3) : '1';

      for (let i = 0; i < spellParts.length; i++) {{
        const p = spellParts[i];
        const q = clamp01((t - p.at) / p.dur);
        if (q <= 0) {{ p.el.style.opacity = 0; p.el.style.transform = 'scale(.6)'; continue; }}
        const e = easeOutBack(q);
        p.el.style.opacity = clamp01(q * 1.6).toFixed(3);
        p.el.style.transform = 'translateY(' + ((1 - e) * 26).toFixed(1) + 'px) scale(' + (0.55 + 0.45 * e).toFixed(3) + ')';
      }}
      // chữ kết quả thở nhẹ sau khi hiện xong để mắt dừng lại ở đó
      const last = spellParts[spellParts.length - 1];
      if (last && t > last.at + last.dur) {{
        const g = 1 + 0.022 * Math.sin((t - last.at) * 4.6);
        last.el.style.transform = 'scale(' + g.toFixed(3) + ')';
      }}
    }}

    /* ===== Pháo hoa cho bump có fx:"fireworks" ===== */
    let FX_BURSTS = null;
    function ensureFx() {{
      if (FX_BURSTS) return;
      FX_BURSTS = (function () {{
      const out = [];
      (typeof BUMPS !== 'undefined' ? BUMPS : []).forEach(function (b) {{
        if (b.fx !== 'fireworks') return;
        const origins = [[540, 1330, 0.00], [430, 1270, 0.14], [650, 1270, 0.26]];
        origins.forEach(function (o, oi) {{
          const parts = [];
          const n = 46;
          for (let i = 0; i < n; i++) {{
            const ang = (i / n) * Math.PI * 2 + (i % 4) * 0.15;
            const spd = 210 + ((i * 53) % 9) * 34;
            const cols = ['#FFE853', '#52D6A4', '#FFC21A', '#FFFFFF', '#E11D48'];
            parts.push({{ ang: ang, spd: spd, col: cols[(i + oi) % cols.length], r: 3 + ((i + oi) % 3) }});
          }}
          out.push({{ x: o[0], y: o[1], t0: Number(b.start) + o[2], parts: parts }});
        }});
      }});
      return out;
      }})();
    }}

    function drawFx(t) {{
      ensureFx();
      fxCtx.clearRect(0, 0, 1080, 1920);
      for (let i = 0; i < FX_BURSTS.length; i++) {{
        const f = FX_BURSTS[i];
        const dt = t - f.t0;
        if (dt < 0 || dt > 1.7) continue;
        const fade = Math.max(0, 1 - dt / 1.45);
        for (let k = 0; k < f.parts.length; k++) {{
          const p = f.parts[k];
          const x = f.x + Math.cos(p.ang) * p.spd * dt;
          const y = f.y + Math.sin(p.ang) * p.spd * dt + 0.5 * 780 * dt * dt;
          fxCtx.globalAlpha = fade * fade;
          fxCtx.fillStyle = p.col;
          fxCtx.beginPath();
          fxCtx.arc(x, y, p.r * (0.55 + 0.45 * fade), 0, 6.2832);
          fxCtx.fill();
        }}
      }}
      fxCtx.globalAlpha = 1;
    }}

    window.__seek = function(t) {{
      pfill.style.width = Math.min(100, Math.max(0, (t / TOTAL_DUR) * 100)) + '%';

      if (HOOK_DUR > 0) {{
        if (t < HOOK_DUR) {{
          hookEl.style.display = 'flex';
          const q = clamp01(t / 0.16);
          hookEl.style.opacity = (1 - clamp01((t - (HOOK_DUR - 0.18)) / 0.18)).toFixed(3);
          hookEl.style.transform = `scale(${{(0.94 + 0.06 * easeOutBack(q)).toFixed(3)}})`;
        }} else {{
          hookEl.style.display = 'none';
        }}
      }}

      if (t >= CTA_START && t < CTA_START + CTA_DUR) {{
        ctaEl.style.display = 'block';
        const q = clamp01((t - CTA_START) / 0.2);
        ctaEl.style.opacity = q.toFixed(3);
        ctaEl.style.transform = `translateY(${{((1 - easeOutBack(q)) * 40).toFixed(1)}}px)`;
      }} else {{
        ctaEl.style.display = 'none';
      }}

      updateSpell(t);
      updateCaption(t);
      updateBumps(t);
      drawFx(t);
    }};

{bump_engine.bumps_js(bump_list)}

    window.__seek(0.0);
  </script>
</body>
</html>
"""
    out_html.write_text(html, encoding="utf-8")
