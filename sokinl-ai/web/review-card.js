/* Thẻ duyệt trước khi xuất video (anh Long duyệt 22/12/2026).
   Kit có review-gate.py dừng job với errorCode "needs_review": người dùng xem khung hình + danh sách câu cần kiểm,
   bấm Duyệt thì ký cổng A, B (kind human) rồi chạy tiếp job tới lúc có MP4. Không tự ký thay người dùng. */
(function () {

  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** Dòng gạch đầu dòng trong data/facts.md, bỏ dòng nhắc lại đề. */
  function parseFacts(md) {
    return String(md || "").split("\n")
      .filter((line) => /^- /.test(line) && !/^- Đề của người dùng:/.test(line))
      .map((line) => line.slice(2).trim())
      .filter(Boolean)
      .map((text) => ({ text, unchecked: /CHƯA đối chiếu/.test(text) }));
  }

  /** Chỉ biến địa chỉ https thành link; mọi thứ khác là chữ đã thoát ký tự. */
  function linkify(text) {
    return String(text).split(/(https:\/\/[^\s)]+)/).map((part, i) => {
      if (i % 2 === 0) return esc(part);
      let host = part;
      try { host = new URL(part).hostname.replace(/^www\./, ""); } catch {}
      return `<a href="${esc(part)}" target="_blank" rel="noopener noreferrer">${esc(host)}</a>`;
    }).join("");
  }

  function cardHtml({ projectId, facts, warnings, version }) {
    const file = (p) => `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}&v=${encodeURIComponent(version || "")}`;
    const sheet = file("review/ui-contact-sheet.jpg");
    const list = (items) => `<ul class="rv-list">${items.join("")}</ul>`;
    const unchecked = facts.filter((f) => f.unchecked);
    const sourced = facts.filter((f) => !f.unchecked);
    return `
      <h3 class="rv-title">Xem lại rồi duyệt để xuất video</h3>
      <a class="rv-sheet" href="${sheet}" target="_blank" rel="noopener" aria-label="Mở lưới khung hình cỡ lớn"><img src="${sheet}" alt="Lưới khung hình của video" /></a>
      <p class="rv-hint">Bấm vào hình để xem cỡ lớn.</p>
      ${unchecked.length ? `<p class="rv-label">Máy viết, chưa tra từ điển. Bạn kiểm giúp:</p>${list(unchecked.map((f) => `<li>${linkify(f.text.replace(/: do model viết, /, ". ").replace(/\.? ?CHƯA đối chiếu từ điển/, ""))}</li>`))}` : ""}
      ${sourced.length ? `<p class="rv-label">Có nguồn:</p>${list(sourced.map((f) => `<li>${linkify(f.text)}</li>`))}` : ""}
      ${warnings.length ? `<p class="rv-label">Bộ kiểm nhắc:</p>${list(warnings.map((w) => `<li>${esc(w)}</li>`))}` : ""}
      <p class="rv-error" role="alert" hidden></p>
      <div class="bld-actions rv-actions">
        <button type="button" class="btn primary" data-rv="approve">Duyệt và xuất video</button>
        <button type="button" class="btn" data-rv="restart">Dựng lại từ đầu</button>
        <a class="btn" href="/api/projects/${encodeURIComponent(projectId)}/rescue.zip">Tải trọn bộ tệp (.zip)</a>
      </div>`;
  }

  async function postJson(url, body) {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `lỗi ${res.status}`);
    return data;
  }

  /** Máy chủ ký A rồi B, xong chạy tiếp đúng job đang dừng. */
  async function approveAndResume(projectId, jobId) {
    const base = `/api/projects/${encodeURIComponent(projectId)}`;
    await postJson(`${base}/approve`, { jobId });
    const data = await postJson(`${base}/run`, { action: "resume", jobId });
    if (!data.job) throw new Error("máy chủ không trả về lượt chạy mới");
    return data.job;
  }

  async function render({ box, job, projectId, onResume, onRestart }) {
    box.querySelectorAll(".bld-fail, .rv-card").forEach((el) => el.remove());
    const card = document.createElement("section");
    card.className = "rv-card";
    card.setAttribute("aria-label", "Duyệt trước khi xuất video");
    card.innerHTML = `<p class="rv-hint">Đang tải khung hình…</p>`;
    box.appendChild(card);
    const read = async (p, as) => {
      try {
        const r = await fetch(`/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}&v=${encodeURIComponent(job.id)}`);
        return r.ok ? await r[as]() : null;
      } catch { return null; }
    };
    const [facts, a, b] = await Promise.all([read("data/facts.md", "text"), read("review/content-review.json", "json"), read("review/ui-review.json", "json")]);
    const warnings = [...(a?.warnings || []), ...(b?.warnings || [])].map((w) => (typeof w === "string" ? w : JSON.stringify(w)));
    card.innerHTML = cardHtml({ projectId, facts: parseFacts(facts), warnings, version: job.id });

    const approve = card.querySelector('[data-rv="approve"]');
    const errorEl = card.querySelector(".rv-error");
    approve.addEventListener("click", async () => {
      approve.disabled = true;
      approve.textContent = "Đang duyệt…";
      errorEl.hidden = true;
      try {
        const next = await approveAndResume(projectId, job.id);
        try {
          const saved = JSON.parse(localStorage.getItem("sokinlActiveJob") || "null");
          if (saved && saved.projectId === projectId) localStorage.setItem("sokinlActiveJob", JSON.stringify({ ...saved, jobId: next.id }));
        } catch {}
        card.remove();
        onResume(next);
      } catch (err) {
        errorEl.textContent = `Chưa duyệt được: ${err.message}`;
        errorEl.hidden = false;
        approve.disabled = false;
        approve.textContent = "Duyệt và xuất video";
      }
    });
    card.querySelector('[data-rv="restart"]').addEventListener("click", () => {
      try { localStorage.removeItem("sokinlActiveJob"); } catch {}
      onRestart();
    });
  }

  const api = { render, parseFacts, linkify, cardHtml, approveAndResume, needsReview: (job) => job?.state === "failed" && job?.errorCode === "needs_review" };
  if (typeof window !== "undefined") window.SokinlReviewCard = api;
  if (typeof globalThis !== "undefined") globalThis.SokinlReviewCard = api;
})();
