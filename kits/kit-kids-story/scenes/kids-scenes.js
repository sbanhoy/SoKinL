/* kids-scenes.js: Renderers cho 7 cảnh chuẩn của kit agentvid-kids-story-9x16:
 * 1. hook-character: 0-3 s, giới thiệu nhân vật bằng 1 câu + hình khối hình học + mắt chấm
 * 2. problem: đặt vấn đề mùa đông lạnh giá
 * 3. beat-1: thỏ tìm được 2 củ cải, reo câu lặp refrain (lần 1)
 * 4. beat-2: thỏ mang tặng dê con
 * 5. beat-3: dê tặng hươu, hươu mang trả thỏ (vòng tròn yêu thương)
 * 6. refrain: câu lặp hiện to, đọc chậm (lần 2, to rõ)
 * 7. moral: bài học 1 câu <= 20 từ, giữ 3s + credit tên truyện & nguồn
 */
(function () {
  const { esc, reg } = window.TB;

  // Helper SVG graphics
  function svgStageDecor(variant = "meadow") {
    if (variant === "winter") {
      return `
        <svg class="stage-bg-decor" viewBox="0 0 880 680" width="880" height="680">
          <defs>
            <linearGradient id="winterSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#E1F5FE"/>
              <stop offset="100%" stop-color="#FFFFFF"/>
            </linearGradient>
          </defs>
          <rect width="880" height="680" fill="url(#winterSky)"/>
          <!-- Soft snow hills -->
          <ellipse cx="240" cy="680" rx="420" ry="200" fill="#ECEFF1"/>
          <ellipse cx="680" cy="700" rx="460" ry="220" fill="#F5F7F8"/>
          <!-- Soft clouds -->
          <ellipse cx="200" cy="120" rx="70" ry="35" fill="#FFFFFF" opacity="0.9"/>
          <ellipse cx="250" cy="110" rx="55" ry="40" fill="#FFFFFF" opacity="0.9"/>
          <ellipse cx="680" cy="140" rx="80" ry="40" fill="#FFFFFF" opacity="0.9"/>
          <!-- Gentle snowflakes -->
          <circle cx="160" cy="220" r="7" fill="#B3E5FC"/>
          <circle cx="340" cy="180" r="5" fill="#B3E5FC"/>
          <circle cx="520" cy="260" r="8" fill="#B3E5FC"/>
          <circle cx="720" cy="210" r="6" fill="#B3E5FC"/>
          <circle cx="440" cy="340" r="6" fill="#B3E5FC"/>
        </svg>
      `;
    }
    // Default sunny storybook meadow
    return `
      <svg class="stage-bg-decor" viewBox="0 0 880 680" width="880" height="680">
        <defs>
          <linearGradient id="meadowSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFF9C4" stop-opacity="0.6"/>
            <stop offset="60%" stop-color="#E1F5FE" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#FFFFFF"/>
          </linearGradient>
        </defs>
        <rect width="880" height="680" fill="url(#meadowSky)"/>
        <!-- Soft rolling green hills -->
        <ellipse cx="200" cy="690" rx="460" ry="230" fill="#C8E6C9"/>
        <ellipse cx="700" cy="710" rx="480" ry="240" fill="#A5D6A7"/>
        <!-- Fluffy white clouds -->
        <ellipse cx="180" cy="100" rx="60" ry="30" fill="#FFFFFF" opacity="0.95"/>
        <ellipse cx="230" cy="90" rx="50" ry="35" fill="#FFFFFF" opacity="0.95"/>
        <ellipse cx="720" cy="120" rx="75" ry="35" fill="#FFFFFF" opacity="0.95"/>
        <!-- Soft golden sun -->
        <circle cx="440" cy="80" r="45" fill="#FFE082" opacity="0.85"/>
      </svg>
    `;
  }

  // Geometric SVG characters with dot eyes
  function svgBunny(x = 240, y = 140, scale = 1) {
    if (!heroIsBunny()) return svgKid(x, y, scale);
    return `
      <g class="char-bunny" transform="translate(${x}, ${y}) scale(${scale})">
        <!-- Ears -->
        <rect x="145" y="40" width="36" height="115" rx="18" fill="#FFFFFF" stroke="#EDE7DB" stroke-width="4"/>
        <rect x="153" y="55" width="20" height="85" rx="10" fill="#F8BBD0"/>
        <rect x="219" y="40" width="36" height="115" rx="18" fill="#FFFFFF" stroke="#EDE7DB" stroke-width="4"/>
        <rect x="227" y="55" width="20" height="85" rx="10" fill="#F8BBD0"/>
        <!-- Head / Body -->
        <ellipse cx="200" cy="220" rx="92" ry="110" fill="#FFFFFF" stroke="#EDE7DB" stroke-width="4"/>
        <!-- Cheeks -->
        <circle cx="158" cy="230" r="16" fill="#FFCDD2" opacity="0.85"/>
        <circle cx="242" cy="230" r="16" fill="#FFCDD2" opacity="0.85"/>
        <!-- Dot Eyes with sparkles -->
        <circle cx="168" cy="195" r="9" fill="#2D3142"/>
        <circle cx="166" cy="192" r="3" fill="#FFFFFF"/>
        <circle cx="232" cy="195" r="9" fill="#2D3142"/>
        <circle cx="230" cy="192" r="3" fill="#FFFFFF"/>
        <!-- Nose and mouth -->
        <polygon points="200,212 193,203 207,203" fill="#F48FB1"/>
        <path d="M 194 216 Q 200 223 206 216" stroke="#2D3142" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <!-- Cute paws -->
        <ellipse cx="165" cy="300" rx="24" ry="16" fill="#FFFFFF" stroke="#EDE7DB" stroke-width="3"/>
        <ellipse cx="235" cy="300" rx="24" ry="16" fill="#FFFFFF" stroke="#EDE7DB" stroke-width="3"/>
      </g>
    `;
  }


  // Truyện không phải Củ Cải Trắng thì bộ hình thỏ/củ cải là sai nhân vật.
  // Đọc nhân vật chính từ storyboard: tên khác "Thỏ" thì vẽ bé + kẹo bông.
  const heroIsBunny = () => {
    const name = (window.STORYBOARD && window.STORYBOARD.scenes && window.STORYBOARD.scenes[0]
      && window.STORYBOARD.scenes[0].character && window.STORYBOARD.scenes[0].character.name) || "Thỏ";
    return /thỏ|bunny|rabbit/i.test(name);
  };

  function svgKid(x = 240, y = 130, scale = 1.1) {
    return `
      <g class="char-bunny" transform="translate(${x}, ${y}) scale(${scale})">
        <circle cx="200" cy="150" r="34" fill="#8D6E63"/>
        <circle cx="130" cy="170" r="30" fill="#8D6E63"/>
        <circle cx="270" cy="170" r="30" fill="#8D6E63"/>
        <circle cx="105" cy="212" r="26" fill="#8D6E63"/>
        <circle cx="295" cy="212" r="26" fill="#8D6E63"/>
        <circle cx="200" cy="240" r="100" fill="#FFE0B2" stroke="#F0D3B0" stroke-width="4"/>
        <circle cx="160" cy="252" r="15" fill="#FFAB91" opacity="0.8"/>
        <circle cx="240" cy="252" r="15" fill="#FFAB91" opacity="0.8"/>
        <circle cx="168" cy="222" r="9" fill="#2D3142"/>
        <circle cx="166" cy="219" r="3" fill="#FFFFFF"/>
        <circle cx="232" cy="222" r="9" fill="#2D3142"/>
        <circle cx="230" cy="219" r="3" fill="#FFFFFF"/>
        <path d="M 186 258 Q 200 272 214 258" stroke="#2D3142" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect x="120" y="330" width="160" height="120" rx="46" fill="#FFB74D" stroke="#F0A13A" stroke-width="4"/>
        <circle cx="132" cy="360" r="22" fill="#FFE0B2" stroke="#F0D3B0" stroke-width="3"/>
        <circle cx="268" cy="360" r="22" fill="#FFE0B2" stroke="#F0D3B0" stroke-width="3"/>
      </g>
    `;
  }

  function svgCandy(x = 240, y = 130, scale = 1) {
    return `
      <g class="char-turnip" transform="translate(${x}, ${y}) scale(${scale})">
        <rect x="192" y="250" width="16" height="190" rx="8" fill="#FFFFFF" stroke="#EDE7DB" stroke-width="3"/>
        <circle cx="200" cy="180" r="92" fill="#F8BBD0"/>
        <circle cx="135" cy="215" r="66" fill="#FCE4EC"/>
        <circle cx="265" cy="215" r="66" fill="#FCE4EC"/>
        <circle cx="200" cy="110" r="62" fill="#FCE4EC"/>
        <circle cx="200" cy="180" r="20" fill="#F48FB1" opacity="0.5"/>
      </g>
    `;
  }

  function svgTurnip(x = 240, y = 140, scale = 1) {
    if (!heroIsBunny()) return svgCandy(x, y, scale);
    return `
      <g class="char-turnip" transform="translate(${x}, ${y}) scale(${scale})">
        <!-- Leaves -->
        <ellipse cx="200" cy="100" rx="22" ry="46" fill="#81C784"/>
        <ellipse cx="170" cy="112" rx="18" ry="40" transform="rotate(-26 170 112)" fill="#A5D6A7"/>
        <ellipse cx="230" cy="112" rx="18" ry="40" transform="rotate(26 230 112)" fill="#A5D6A7"/>
        <!-- Turnip bulb -->
        <ellipse cx="200" cy="220" rx="84" ry="96" fill="#FFFFFF" stroke="#EDE7DB" stroke-width="4"/>
        <polygon points="200,328 190,300 210,300" fill="#FFFFFF"/>
        <!-- Happy eyes & cheeks on turnip -->
        <circle cx="178" cy="205" r="7" fill="#2D3142"/>
        <circle cx="176" cy="203" r="2" fill="#FFFFFF"/>
        <circle cx="222" cy="205" r="7" fill="#2D3142"/>
        <circle cx="220" cy="203" r="2" fill="#FFFFFF"/>
        <circle cx="166" cy="220" r="12" fill="#FFCDD2" opacity="0.85"/>
        <circle cx="234" cy="220" r="12" fill="#FFCDD2" opacity="0.85"/>
        <path d="M 194 222 Q 200 230 206 222" stroke="#2D3142" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
    `;
  }

  function svgGoat(x = 240, y = 140, scale = 1) {
    return `
      <g class="char-goat" transform="translate(${x}, ${y}) scale(${scale})">
        <!-- Horns -->
        <path d="M 145 130 Q 155 85 175 95" stroke="#FFE082" stroke-width="14" stroke-linecap="round" fill="none"/>
        <path d="M 255 130 Q 245 85 225 95" stroke="#FFE082" stroke-width="14" stroke-linecap="round" fill="none"/>
        <!-- Face/Body -->
        <ellipse cx="200" cy="210" rx="88" ry="98" fill="#FFFDE7" stroke="#EDE7DB" stroke-width="4"/>
        <!-- Cheeks -->
        <circle cx="156" cy="220" r="15" fill="#FFE0B2" opacity="0.85"/>
        <circle cx="244" cy="220" r="15" fill="#FFE0B2" opacity="0.85"/>
        <!-- Dot Eyes -->
        <circle cx="170" cy="192" r="8" fill="#2D3142"/>
        <circle cx="168" cy="190" r="2.5" fill="#FFFFFF"/>
        <circle cx="230" cy="192" r="8" fill="#2D3142"/>
        <circle cx="228" cy="190" r="2.5" fill="#FFFFFF"/>
        <!-- Muzzle -->
        <polygon points="200,212 193,204 207,204" fill="#FFA726"/>
        <path d="M 194 218 Q 200 225 206 218" stroke="#2D3142" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <!-- Cute goatee -->
        <ellipse cx="200" cy="265" rx="14" ry="18" fill="#FFF9C4"/>
      </g>
    `;
  }

  function svgDeer(x = 240, y = 140, scale = 1) {
    return `
      <g class="char-deer" transform="translate(${x}, ${y}) scale(${scale})">
        <!-- Antlers -->
        <path d="M 155 125 L 145 85 M 145 105 L 132 95" stroke="#BCAAA4" stroke-width="7" stroke-linecap="round"/>
        <path d="M 245 125 L 255 85 M 255 105 L 268 95" stroke="#BCAAA4" stroke-width="7" stroke-linecap="round"/>
        <!-- Head/Body -->
        <ellipse cx="200" cy="210" rx="84" ry="96" fill="#FFE0B2" stroke="#EDE7DB" stroke-width="4"/>
        <!-- White Spots -->
        <circle cx="200" cy="155" r="5" fill="#FFFFFF"/>
        <circle cx="185" cy="142" r="4" fill="#FFFFFF"/>
        <circle cx="215" cy="142" r="4" fill="#FFFFFF"/>
        <!-- Cheeks -->
        <circle cx="156" cy="220" r="14" fill="#FFCCBC" opacity="0.85"/>
        <circle cx="244" cy="220" r="14" fill="#FFCCBC" opacity="0.85"/>
        <!-- Dot Eyes -->
        <circle cx="168" cy="194" r="8" fill="#2D3142"/>
        <circle cx="166" cy="192" r="2.5" fill="#FFFFFF"/>
        <circle cx="232" cy="194" r="8" fill="#2D3142"/>
        <circle cx="230" cy="192" r="2.5" fill="#FFFFFF"/>
        <!-- Nose -->
        <polygon points="200,214 193,206 207,206" fill="#8D6E63"/>
        <path d="M 194 220 Q 200 226 206 220" stroke="#2D3142" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
    `;
  }

  // 1. SCENE 1: HOOK-CHARACTER (0-3 s, giới thiệu nhân vật + hình khối hình học + mắt chấm)
  reg("hook-character", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const title = spec.title || "Truyện Thiếu Nhi";
    const caption = spec.caption || "Thỏ Trắng Tốt Bụng";

    el.innerHTML = `
      <div class="kids-scene-wrap" data-layout-allow-overlap="true">
        <div class="kids-badge badge-mint" data-layout-allow-overlap="true">🐰 BÉ LẮNG NGHE NHÉ</div>
        <div class="kids-illustration-stage" data-layout-allow-overlap="true">
          ${svgStageDecor("meadow")}
          <svg viewBox="0 0 880 680" width="880" height="680" style="position:absolute;inset:0">
            ${svgBunny(240, 130, 1.15)}
          </svg>
        </div>
        <div class="kids-caption-pill" data-layout-allow-overlap="true">${esc(caption)}</div>
        <div class="kids-safety-note" data-layout-allow-overlap="true">Truyện cổ tích: ${esc(title)}</div>
      </div>
    `;

    const badge = el.querySelector(".kids-badge");
    const stage = el.querySelector(".kids-illustration-stage");
    const pill = el.querySelector(".kids-caption-pill");
    const bunny = el.querySelector(".char-bunny");

    tl.fromTo(badge, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(stage, { autoAlpha: 0, scale: 0.95, y: 15 }, { autoAlpha: 1, scale: 1.0, y: 0, duration: 0.6, ease: "back.out(1.2)", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(bunny, { y: 25 }, { y: 0, duration: 0.7, ease: "elastic.out(1, 0.6)", immediateRender: false }, ctx.start + 0.2);
    tl.fromTo(pill, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.3);
  });

  // 2. SCENE 2: PROBLEM (Đặt vấn đề mùa đông lạnh giá)
  reg("problem", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const caption = spec.caption || "Mùa Đông Lạnh Giá";

    el.innerHTML = `
      <div class="kids-scene-wrap" data-layout-allow-overlap="true">
        <div class="kids-badge badge-blue" data-layout-allow-overlap="true">❄️ THỬ THÁCH MÙA ĐÔNG</div>
        <div class="kids-illustration-stage" data-layout-allow-overlap="true">
          ${svgStageDecor("winter")}
          <svg viewBox="0 0 880 680" width="880" height="680" style="position:absolute;inset:0">
            ${svgBunny(180, 140, 1.05)}
            <!-- House in snow -->
            <polygon points="680,240 600,320 760,320" fill="#FFCC80"/>
            <rect x="620" y="320" width="120" height="110" rx="12" fill="#FFE0B2"/>
            <rect x="660" y="370" width="40" height="60" rx="6" fill="#8D6E63"/>
            <rect x="640" y="340" width="30" height="30" rx="4" fill="#FFF9C4"/>
          </svg>
        </div>
        <div class="kids-caption-pill" data-layout-allow-overlap="true">${esc(caption)}</div>
      </div>
    `;

    const badge = el.querySelector(".kids-badge");
    const stage = el.querySelector(".kids-illustration-stage");
    const pill = el.querySelector(".kids-caption-pill");

    tl.fromTo(badge, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(stage, { autoAlpha: 0, scale: 0.95 }, { autoAlpha: 1, scale: 1.0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(pill, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.25);
  });

  // 3. SCENE 3: BEAT-1 (Thỏ tìm được củ cải + Refrain lần 1)
  reg("beat-1", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const caption = spec.caption || "Tìm Thấy Củ Cải";
    const refrain = spec.refrain || "Trời lạnh rồi, mình cùng chia sẻ nhé!";

    el.innerHTML = `
      <div class="kids-scene-wrap" data-layout-allow-overlap="true">
        <div class="kids-badge badge-amber" data-layout-allow-overlap="true">🥕 NHỊP TRUYỆN 01</div>
        <div class="kids-illustration-stage" data-layout-allow-overlap="true">
          ${svgStageDecor("meadow")}
          <svg viewBox="0 0 880 680" width="880" height="680" style="position:absolute;inset:0">
            ${svgBunny(120, 140, 0.95)}
            ${svgTurnip(460, 130, 1.0)}
          </svg>
        </div>
        <div class="kids-caption-pill" data-layout-allow-overlap="true">${esc(caption)}</div>
        <div class="kids-safety-note" style="color:var(--ink-soft);font-weight:700" data-layout-allow-overlap="true">“${esc(refrain)}”</div>
      </div>
    `;

    const badge = el.querySelector(".kids-badge");
    const stage = el.querySelector(".kids-illustration-stage");
    const pill = el.querySelector(".kids-caption-pill");
    const turnip = el.querySelector(".char-turnip");

    tl.fromTo(badge, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(stage, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(turnip, { scale: 0.8, y: 30 }, { scale: 1.0, y: 0, duration: 0.6, ease: "back.out(1.5)", immediateRender: false }, ctx.start + 0.2);
    tl.fromTo(pill, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.3);
  });

  // 4. SCENE 4: BEAT-2 (Thỏ tặng Dê con)
  reg("beat-2", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const caption = spec.caption || "Tặng Bạn Dê Con";

    el.innerHTML = `
      <div class="kids-scene-wrap" data-layout-allow-overlap="true">
        <div class="kids-badge badge-mint" data-layout-allow-overlap="true">🏡 NHỊP TRUYỆN 02</div>
        <div class="kids-illustration-stage" data-layout-allow-overlap="true">
          ${svgStageDecor("meadow")}
          <svg viewBox="0 0 880 680" width="880" height="680" style="position:absolute;inset:0">
            ${svgGoat(120, 140, 0.95)}
            ${svgTurnip(460, 140, 0.9)}
          </svg>
        </div>
        <div class="kids-caption-pill" data-layout-allow-overlap="true">${esc(caption)}</div>
      </div>
    `;

    const badge = el.querySelector(".kids-badge");
    const stage = el.querySelector(".kids-illustration-stage");
    const pill = el.querySelector(".kids-caption-pill");

    tl.fromTo(badge, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(stage, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(pill, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.25);
  });

  // 5. SCENE 5: BEAT-3 (Dê tặng Hươu, Hươu tặng Thỏ)
  reg("beat-3", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const caption = spec.caption || "Vòng Tròn Yêu Thương";

    el.innerHTML = `
      <div class="kids-scene-wrap" data-layout-allow-overlap="true">
        <div class="kids-badge badge-lavender" data-layout-allow-overlap="true">❤️ NHỊP TRUYỆN 03</div>
        <div class="kids-illustration-stage" data-layout-allow-overlap="true">
          ${svgStageDecor("meadow")}
          <svg viewBox="0 0 880 680" width="880" height="680" style="position:absolute;inset:0">
            ${svgDeer(80, 150, 0.85)}
            ${svgTurnip(300, 160, 0.8)}
            ${svgBunny(500, 150, 0.85)}
          </svg>
        </div>
        <div class="kids-caption-pill" data-layout-allow-overlap="true">${esc(caption)}</div>
      </div>
    `;

    const badge = el.querySelector(".kids-badge");
    const stage = el.querySelector(".kids-illustration-stage");
    const pill = el.querySelector(".kids-caption-pill");

    tl.fromTo(badge, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(stage, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1.0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(pill, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.25);
  });

  // 6. SCENE 6: REFRAIN (Câu lặp hiện to, đọc chậm, lặp lại verbatim)
  reg("refrain", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const refrain = spec.refrain || "Trời lạnh rồi, mình cùng chia sẻ nhé!";
    const caption = spec.caption || "Mình Cùng Chia Sẻ Nhé";

    el.innerHTML = `
      <div class="kids-scene-wrap" data-layout-allow-overlap="true">
        <div class="kids-badge badge-amber" data-layout-allow-overlap="true">⭐ CÂU NÓI YÊU THƯƠNG</div>
        <div class="kids-refrain-card" data-layout-allow-overlap="true">
          <div class="refrain-sparkle" data-layout-allow-overlap="true">✨ 🐰 🐐 🦌 ✨</div>
          <div class="refrain-text" data-layout-allow-overlap="true">“${esc(refrain)}”</div>
          <div class="refrain-sub" data-layout-allow-overlap="true">Bé hãy cùng nhắc lại với các bạn nhé!</div>
        </div>
        <div class="kids-caption-pill" style="margin-top:36px" data-layout-allow-overlap="true">${esc(caption)}</div>
      </div>
    `;

    const badge = el.querySelector(".kids-badge");
    const card = el.querySelector(".kids-refrain-card");
    const text = el.querySelector(".refrain-text");
    const pill = el.querySelector(".kids-caption-pill");

    tl.fromTo(badge, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(card, { autoAlpha: 0, scale: 0.9, y: 20 }, { autoAlpha: 1, scale: 1.0, y: 0, duration: 0.6, ease: "back.out(1.2)", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(text, { scale: 0.95 }, { scale: 1.05, yoyo: true, repeat: 1, duration: 0.6, ease: "sine.inOut" }, ctx.start + 0.3);
    tl.fromTo(pill, { autoAlpha: 0, y: 15 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.4);
  });

  // 7. SCENE 7: MORAL (+ CREDIT) (Bài học 1 câu <= 20 từ, giữ 3s + credit nguồn)
  reg("moral", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const moral = spec.moral || "Biết yêu thương và sẻ chia sẽ mang lại niềm vui cho tất cả mọi người.";
    const storyTitle = spec.storyTitle || spec.title || "Củ Cải Trắng";
    const source = spec.source || "Truyện dân gian VN – public domain, bản kể tự viết";
    const caption = spec.caption || "Yêu Thương Và Chia Sẻ";

    el.innerHTML = `
      <div class="kids-scene-wrap" data-layout-allow-overlap="true">
        <div class="kids-badge badge-mint" data-layout-allow-overlap="true">🌟 BÀI HỌC CHO BÉ</div>
        <div class="kids-moral-card" data-layout-allow-overlap="true">
          <div class="moral-icon" data-layout-allow-overlap="true">💖</div>
          <div class="moral-heading" data-layout-allow-overlap="true">Ý NGHĨA CÂU CHUYỆN</div>
          <div class="moral-quote" data-layout-allow-overlap="true">“${esc(moral)}”</div>
          <div class="moral-credit-box" data-layout-allow-overlap="true">
            📖 <b>${esc(storyTitle)}</b><br/>
            Nguồn: ${esc(source)}
          </div>
        </div>
        <div class="kids-caption-pill" data-layout-allow-overlap="true">${esc(caption)}</div>
        <div class="kids-safety-note" data-layout-allow-overlap="true">Nội dung hướng trẻ em · Chúc các bé ngủ thật ngoan!</div>
      </div>
    `;

    const badge = el.querySelector(".kids-badge");
    const card = el.querySelector(".kids-moral-card");
    const pill = el.querySelector(".kids-caption-pill");

    tl.fromTo(badge, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(card, { autoAlpha: 0, scale: 0.95, y: 20 }, { autoAlpha: 1, scale: 1.0, y: 0, duration: 0.6, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(pill, { autoAlpha: 0, y: 15 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.3);
  });

  // Credit scene alias if used standalone
  reg("credit", (el, spec, ctx) => {
    reg("moral")(el, spec, ctx);
  });
})();
