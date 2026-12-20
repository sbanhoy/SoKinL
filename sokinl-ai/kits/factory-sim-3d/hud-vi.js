// Lớp chữ tiếng Việt cho film mode của factory-skill (khung dọc 1080x1920).
// Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này).
// Mọi con số lấy từ chính bộ DES của trang: FS.forecast (3 ngày sản xuất) và sim.clock().
// Kịch bản (giây film): 0 lắp nhà máy, 9 thêm 1 bàn ở trạm nghẽn, 15 gỡ trạm nghẽn mới, 21 lùi camera.
window.VN = (() => {
  const T = window.THREE
  const css = `
  @font-face{font-family:ISVN;src:url('InstrumentSerifVN-Regular.ttf')}
  @font-face{font-family:ISVN;font-style:italic;src:url('InstrumentSerifVN-Italic.ttf')}
  .vn{position:fixed;left:0;right:0;z-index:5;pointer-events:none;font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;color:#1d1f23}
  .vn-top{top:0;height:520px;padding:150px 72px 0;background:linear-gradient(#ece6daf0 0%,#ece6dab3 50%,#ece6da00 100%)}
  .vn-e{font-size:25px;letter-spacing:5px;font-weight:600;color:#7a756b}
  .vn-t{font-family:ISVN;font-size:116px;line-height:.98;margin-top:16px;letter-spacing:-1px}
  .vn-s{font-family:ISVN;font-style:italic;font-size:54px;color:#6d675c;margin-top:6px}
  .vn-bot{bottom:0;height:560px;padding:0 60px 150px;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(#ece6da00 0%,#ece6da99 45%,#ece6dae6 100%)}
  .vn-card{background:#faf7f0eb;border:1px solid #24262a2e;border-radius:26px;padding:34px 40px;box-shadow:0 18px 40px -22px #0006}
  .vn-row{display:flex;justify-content:space-between;align-items:baseline}
  .vn-lab{font-size:25px;letter-spacing:3px;font-weight:600;color:#7a756b;text-transform:uppercase}
  .vn-big{font-family:ISVN;font-size:132px;line-height:1;margin-top:6px}
  .vn-big small{font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;font-size:32px;color:#6d675c;margin-left:12px}
  .vn-delta{font-size:44px;font-weight:700;color:#3f9a6a}
  .vn-bn{display:flex;align-items:center;gap:20px;margin-top:22px;padding-top:22px;border-top:1px solid #24262a1f}
  .vn-dot{width:24px;height:24px;border-radius:50%;background:#d2493a;box-shadow:0 0 0 8px #d2493a33;flex:none}
  .vn-bn b{font-size:40px;font-weight:700}
  .vn-bn span{display:block;font-size:27px;color:#6d675c;margin-top:4px}
  .vn-cap{align-self:flex-start;font-family:ISVN;font-size:58px;line-height:1.1;margin:0 0 22px;padding:10px 28px 14px;border-radius:20px;background:#1d1f23e6;color:#f6f2ea}
  .vn-cap:empty{display:none}
  .vn-cap i{color:#ff8a6a;font-style:italic}
  .vn-clock{position:fixed;right:72px;top:96px;z-index:6;font:500 24px/1 ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:2px;color:#7a756b}
  `
  const fmt = (v) => Math.round(v).toLocaleString('vi-VN')
  let el = {}, plan, sim, app, FS, base, step1, step2, bn = null, act = 0

  function install() {
    FS = window.FactorySkill; app = window.factory; plan = app.plan; sim = app.sim
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st)
    document.body.insertAdjacentHTML('beforeend', `
      <div class="vn vn-top"><div class="vn-e">MÔ PHỎNG SỰ KIỆN RỜI RẠC</div><div class="vn-t">Dây chuyền<br>lắp ráp drone</div><div class="vn-s">9 trạm, 2 ca, khung carbon 650 mm</div></div>
      <div class="vn-clock" id="vn-clock"></div>
      <div class="vn vn-bot"><div class="vn-cap" id="vn-cap"></div><div class="vn-card">
        <div class="vn-row"><span class="vn-lab">Dự báo 3 ngày sản xuất</span><span class="vn-delta" id="vn-delta"></span></div>
        <div class="vn-big" id="vn-tp">0<small>chiếc / ngày</small></div>
        <div class="vn-bn"><div class="vn-dot"></div><div><b id="vn-bn">đang đo</b><span id="vn-bnsub"></span></div></div>
      </div></div>`)
    for (const id of ['clock', 'cap', 'delta', 'tp', 'bn', 'bnsub']) el[id] = document.getElementById('vn-' + id)
    // vùng nét của tilt-shift dời xuống giữa khung dọc, nới rộng cho cả dây chuyền
    app.look.setTilt({ focusY: 0.5, band: 0.16, amount: 14, tilt: 0 })
    const cam = Object.assign({ az: 1.45, el: 0.86, dist: 190, dz: 0 }, window.VN_CAM || {})
    const tgt = app.home.target.clone(); tgt.z += cam.dz
    app.home = { ...app.home, az: cam.az, el: cam.el, dist: cam.dist, target: tgt }
    app.view(app.home, tgt)
    base = FS.forecast(plan, sim.overrides(), { days: 3, warm: 0.4, release: sim.release })
    bn = base.bottleneck
    // trạm đỏ trên hình = trạm nghẽn của dự báo 3 ngày (cùng bộ DES), để khớp chữ
    const orig = sim.bottleneck.bind(sim)
    sim.bottleneck = (...a) => { const r = orig(...a); if (bn) r.id = bn; return r }
    const film = window.__film, ostep = film.step
    film.step = (dt, draw) => { ostep(dt, draw); tick() }
    paint(base, null)
    tick()
  }

  const name = (id) => plan.byId[id].name
  const word = (id) => (plan.byId[id].machine === 'bench' ? 'bàn' : 'máy')
  const count = (id) => sim.st[id].servers.filter((x) => !x.retire).length
  function paint(r, prev) {
    el.tp.firstChild.nodeValue = fmt(r.perDay)
    el.delta.textContent = prev ? `+${fmt(r.perDay - prev.perDay)}` : ''
    el.bn.textContent = 'Nghẽn: ' + name(r.bottleneck)
    el.bnsub.textContent = `${count(r.bottleneck)} ${word(r.bottleneck)} · chu kỳ ${fmt(plan.byId[r.bottleneck].ct)} s`
  }
  const cap = (h) => { if (el.cap.innerHTML !== h) el.cap.innerHTML = h }
  function grow(id) {
    app.setMachines(id, Math.ceil(count(id) / app.world.st[id].I.pm) + 1)
    return FS.forecast(plan, sim.overrides(), { days: 3, warm: 0.4, release: sim.release })
  }

  function tick() {
    const t = app.t, c = sim.clock()
    el.clock.textContent = `NGÀY ${c.day} · ${String(c.hh).padStart(2, '0')}:${String(c.mm).padStart(2, '0')} · CA ${c.shift}`
    if (t < 4) cap('')
    else if (t < 9) cap(`Trạm nghẽn: <i>${name(base.bottleneck)}</i>`)
    if (t >= 8 && act < 1) { act = 1; app.camTo({ az: 1.45, el: 0.9, dist: 58, target: app.stationCenter(base.bottleneck) }, 1.6) }
    if (t >= 9.6 && act < 2) { act = 2; step1 = grow(base.bottleneck); bn = step1.bottleneck; paint(step1, base) }
    if (t >= 9.6 && t < 15) cap(`Thêm 1 ${word(base.bottleneck)} ở đó: chỉ <i>+${fmt(step1.perDay - base.perDay)}</i>`)
    if (t >= 12 && act < 3) { act = 3; app.camTo({ az: 1.45, el: 0.9, dist: 58, target: app.stationCenter(step1.bottleneck) }, 1.8) }
    if (t >= 13 && t < 15) cap(`Nghẽn nhảy sang <i>${name(step1.bottleneck)}</i>`)
    if (t >= 15.4 && act < 4) { act = 4; step2 = grow(step1.bottleneck); bn = step2.bottleneck; paint(step2, base) }
    if (t >= 15.4 && t < 21) cap(`Gỡ cả hai trạm: <i>+${fmt(step2.perDay - base.perDay)}</i> chiếc/ngày`)
    if (t >= 19 && act < 5) { act = 5; app.camTo(app.home, 2.4); app.drift = 0.035 }
    if (t >= 21) cap('Gỡ nghẽn phải gỡ theo chuỗi')
  }
  return { install }
})()
