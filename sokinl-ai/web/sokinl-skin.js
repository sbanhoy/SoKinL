/* sokinl-skin.js — dọn giao diện review cho người dùng cuối của SoKinL Studio.
   1) Ẩn badge "Your agent is waiting" và thanh "Agent listening…" (làm ở CSS).
   2) Xoá các khối hướng dẫn dành cho lập trình viên: lệnh `npx -y framejam install …`,
      "Needs Node 22+ and ffmpeg", "Paste this into …", danh sách Cursor / Claude Code / Codex.
   3) Khử dấu vết thương hiệu đi mượn: mọi chữ "FrameJam" / "AgentVid" còn sót trong bundle
      của trình review được thay bằng "SoKinL AI" ngay khi render (chỉ đụng text node,
      không đụng input / code / script / thuộc tính để không phá chức năng).
   4) Giữ phiên làm việc tạm: tab còn mở thì project chưa bị dọn theo TTL (keepalive 60s). */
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

  // 3. Khử dấu vết thương hiệu đi mượn trong mọi text node đang hiển thị.
  //    Thứ tự cụm dài trước, tổng quát sau. Không đụng `code/pre/script/style/textarea/input`
  //    để giữ nguyên lệnh cài đặt và dữ liệu người dùng nhập.
  var BRAND_RULES = [
    [/cửa sổ FrameJam/gi, "trình dựng SoKinL AI"],
    [/FrameJam Studio v7/gi, "SoKinL Studio Review v7"],
    [/FrameJam Studio/gi, "SoKinL Studio Review"],
    [/Chuẩn FrameJam/gi, "chuẩn SoKinL AI"],
    [/FrameJam-compatible/gi, "SoKinL AI-compatible"],
    [/FrameJam Review/gi, "SoKinL Review"],
    [/FrameJam Engine/gi, "SoKinL Engine"],
    [/FrameJam Gốc/gi, "SoKinL AI bản đầy đủ"],
    [/(^|[^\w/])FrameJam(?![\w-])/g, "$1SoKinL AI"],
    [/\bAgentVid\b/gi, "SoKinL AI"],
  ];
  var SKIP_TAGS = /^(CODE|PRE|SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION)$/;

  function scrubText(node) {
    var parent = node.parentNode;
    if (!parent || (parent.nodeType === 1 && SKIP_TAGS.test(parent.tagName))) return;
    var t = node.nodeValue;
    if (!t || !/FrameJam|AgentVid|agentvid/i.test(t)) return;
    var next = t;
    for (var i = 0; i < BRAND_RULES.length; i++) next = next.replace(BRAND_RULES[i][0], BRAND_RULES[i][1]);
    if (next !== t) node.nodeValue = next;
  }

  function scrubBrand() {
    // a) Tiêu đề tab trình duyệt
    try {
      if (/FrameJam|AgentVid/i.test(document.title)) {
        document.title = document.title.replace(/FrameJam/gi, "SoKinL AI").replace(/AgentVid/gi, "SoKinL AI");
      }
    } catch (e) {}
    // b) Khung nhúng cùng tên miền (chế độ "bản đầy đủ" mở SPA trong iframe)
    try {
      Array.prototype.forEach.call(document.querySelectorAll("iframe"), function (fr) {
        var doc = null;
        try {
          doc = fr.contentDocument;
        } catch (e) {
          return; // khác tên miền: bỏ qua
        }
        if (doc && doc.body) scrubTree(doc.body);
      });
    } catch (e) {}
    // c) Trang hiện tại
    if (document.body) scrubTree(document.body);
  }

  function scrubTree(root) {
    if (!root || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = walker.nextNode())) scrubText(n);
    // Nhãn nằm trong thuộc tính người dùng nhìn thấy (title / aria-label / placeholder / alt)
    var attrs = ["title", "aria-label", "placeholder", "alt"];
    Array.prototype.forEach.call(root.querySelectorAll("[title],[aria-label],[placeholder],[alt]"), function (el) {
      for (var i = 0; i < attrs.length; i++) {
        var v = el.getAttribute(attrs[i]);
        if (!v || !/FrameJam|AgentVid/i.test(v)) continue;
        var next = v;
        for (var j = 0; j < BRAND_RULES.length; j++) next = next.replace(BRAND_RULES[j][0], BRAND_RULES[j][1]);
        if (next !== v) el.setAttribute(attrs[i], next);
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
      try {
        scrubBrand();
      } catch (e) {}
    }, 120);
  }

  function boot() {
    schedule();
    try {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    // SPA đổi route có thể ghi lại document.title: canh nhẹ mỗi 2s (chỉ đọc chuỗi, không quét DOM).
    setInterval(function () {
      try {
        if (/FrameJam|AgentVid/i.test(document.title)) {
          document.title = document.title.replace(/FrameJam/gi, "SoKinL AI").replace(/AgentVid/gi, "SoKinL AI");
        }
      } catch (e) {}
    }, 2000);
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
