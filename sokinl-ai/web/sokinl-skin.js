/* framejam-skin.js — dọn giao diện FrameJam gốc cho người dùng cuối của SoKinL Studio.
   1) Ẩn badge "Your agent is waiting" và thanh "Agent listening…" (làm ở CSS).
   2) Xoá các khối hướng dẫn dành cho lập trình viên: lệnh `npx -y framejam install …`,
      "Needs Node 22+ and ffmpeg", "Paste this into …", danh sách Cursor / Claude Code / Codex.
   3) Giữ phiên làm việc tạm: tab còn mở thì project chưa bị dọn theo TTL (keepalive 60s). */
(function () {
  "use strict";

  var DEV_TEXT = [
    /npx\s+-y\s+framejam/i,
    /Needs Node 22\+/i,
    /Manual setup/i,
    /Paste this into/i,
    /FrameJam isn`t running|FrameJam isn't running/i,
    /Start it again in your terminal/i,
    /install#manual/i,
    /Your agent installs FrameJam/i,
    /Waiting for .+ to connect/i,
  ];
  var AGENT_NAMES = /^(cursor|claude code|claude|codex|chatgpt|openai|vs code|copilot|gemini)$/i;

  function markHidden(el) {
    if (el && el.nodeType === 1 && el.getAttribute("data-fj-skin-hidden") !== "1") {
      el.setAttribute("data-fj-skin-hidden", "1");
    }
  }

  function looksLikeSetupPanel(el) {
    var cls = String(el.className || "");
    return /fc-step|setup|install|agent-list|fc-agent-card/i.test(cls);
  }

  function cleanup() {
    // 1. Khối có câu lệnh cài đặt / yêu cầu môi trường
    Array.prototype.forEach.call(document.querySelectorAll("code, pre, p, span, div"), function (el) {
      var t = (el.textContent || "").trim();
      if (!t || t.length > 400) return;
      for (var i = 0; i < DEV_TEXT.length; i++) {
        if (DEV_TEXT[i].test(t)) {
          // Ẩn cả khối cha gần nhất đủ lớn (một bước hướng dẫn), không chỉ dòng chữ
          var box = el.closest("li, .fc-step, .fc-card, section, .fc-col") || el;
          markHidden(box);
          return;
        }
      }
    });

    // 2. Nút chọn agent (Cursor / Claude Code / Codex …)
    Array.prototype.forEach.call(document.querySelectorAll("button, a, li, span"), function (el) {
      var t = (el.textContent || "").trim();
      if (t.length > 24) return;
      if (AGENT_NAMES.test(t)) {
        var box = el.closest("li, button, .fc-agent, .fc-chip") || el;
        markHidden(box);
      }
    });

    // 3. Tiêu đề khối "Connect your agent" nếu còn sót
    Array.prototype.forEach.call(document.querySelectorAll("h1, h2, h3, h4, .fc-h3, .fc-h2, .st"), function (el) {
      if (/connect (your )?agent|set ?up framejam|connect your ai/i.test((el.textContent || "").trim())) {
        markHidden(el.closest("section, .fc-card, .fc-step") || el);
      }
    });
  }

  var pending = 0;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () {
      pending = 0;
      try {
        cleanup();
      } catch (e) {}
    }, 120);
  }

  function boot() {
    schedule();
    try {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }

  // 4. Keepalive: tab đang mở thì gia hạn phiên tạm của project (server đẩy TTL 2 giờ)
  function currentReviewId() {
    var m = /^\/review\/([^/?#]+)/.exec(location.pathname);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function ping() {
    var id = currentReviewId();
    if (!id) return;
    try {
      fetch("/api/reviews/" + encodeURIComponent(id) + "/keepalive", { method: "POST", keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  ping();
  setInterval(ping, 60000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) ping();
  });
})();
