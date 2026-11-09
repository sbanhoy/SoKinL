/* framejam-mobile.js — phần JS tối thiểu cho cửa sổ review FrameJam trên điện thoại.
   1) --fj-kb: chiều cao bàn phím ảo (từ visualViewport) → CSS neo ô comment lên trên bàn phím.
   2) --fj-dock-h: chiều cao thật của ô comment → CSS chừa đúng chỗ ở cuối trang.
   3) Trên mobile, tự mở panel một lần để Comments/Transcript nằm ngay dưới video.
   Không làm gì khi màn rộng > 768px (desktop giữ nguyên). */
(function () {
  "use strict";

  var MOBILE = "(max-width: 768px)";
  var root = document.documentElement;
  var vv = window.visualViewport || null;
  var autoOpened = false;
  var raf = 0;

  function isMobile() {
    try {
      return window.matchMedia(MOBILE).matches;
    } catch (e) {
      return false;
    }
  }

  function keyboardInset() {
    if (!vv || !isMobile()) return 0;
    var inset = window.innerHeight - vv.height - vv.offsetTop;
    // dưới 24px là nhiễu thanh địa chỉ, không phải bàn phím
    return inset > 24 ? Math.round(inset) : 0;
  }

  function syncKeyboard() {
    root.style.setProperty("--fj-kb", keyboardInset() + "px");
  }

  function dockEl() {
    return document.querySelector(".fc-stage .fc-dock") || document.querySelector(".fc-dock");
  }

  function syncDockHeight() {
    var d = dockEl();
    if (!d) return;
    var h = Math.ceil(d.getBoundingClientRect().height);
    if (h > 0) root.style.setProperty("--fj-dock-h", h + "px");
  }

  function sync() {
    syncKeyboard();
    syncDockHeight();
  }

  function schedule() {
    if (raf) return;
    raf = window.requestAnimationFrame(function () {
      raf = 0;
      try {
        sync();
      } catch (e) {}
    });
  }

  function autoOpenPanel() {
    if (autoOpened || !isMobile()) return;
    if (document.querySelector(".fc-side")) {
      autoOpened = true;
      schedule();
      return;
    }
    var btn = document.querySelector(".fc-railbtn");
    if (!btn) return;
    autoOpened = true;
    try {
      btn.click();
    } catch (e) {}
    window.setTimeout(schedule, 350);
    window.setTimeout(schedule, 900);
  }

  function boot() {
    sync();
    if (vv) {
      vv.addEventListener("resize", schedule, { passive: true });
      vv.addEventListener("scroll", schedule, { passive: true });
    }
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("orientationchange", schedule, { passive: true });
    // bàn phím mở/đóng: đo lại sau khi iOS chạy xong hiệu ứng
    document.addEventListener("focusin", function () {
      window.setTimeout(sync, 80);
      window.setTimeout(sync, 320);
      window.setTimeout(sync, 620);
    }, true);
    document.addEventListener("focusout", function () {
      window.setTimeout(sync, 180);
    }, true);

    try {
      var mo = new MutationObserver(function () {
        schedule();
        autoOpenPanel();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}

    try {
      var ro = new ResizeObserver(sync);
      var d = dockEl();
      if (d) ro.observe(d);
    } catch (e) {}

    window.setTimeout(autoOpenPanel, 600);
    window.setTimeout(autoOpenPanel, 1800);
    window.setTimeout(sync, 1200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
