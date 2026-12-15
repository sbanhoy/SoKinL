/**
 * SOKINL STUDIO — TRÌNH QUẢN LÝ DỮ LIỆU TRÊN MÁY NGƯỜI DÙNG (CLIENT-OWNED VAULT)
 * ------------------------------------------------------------------------------
 * Đảm bảo 100% định hướng:
 * "Studio vẫn miễn phí cho mọi người — nhưng KHÔNG giữ data tại Mac mini nữa!
 *  Data phải ở máy tính, laptop, điện thoại hoặc Cloud riêng của người dùng."
 *
 * Tính năng:
 * 1. Lưu tự động mọi Project vừa tạo vào `IndexedDB` (`SoKinLUserVault_v2`) ngay trên trình duyệt
 *    máy tính / laptop / điện thoại của người dùng (kèm kịch bản, storyboard, comments, cài đặt Playbook/Style).
 * 2. Hỗ trợ đồng bộ trực tiếp ra Thư mục trên ổ cứng máy tính (qua File System Access API `window.showDirectoryPicker`).
 * 3. Hỗ trợ xuất 1-click gói `.sokinl-project.zip` hoặc `.sokinl.json` để lưu vào Google Drive / iCloud / OneDrive / Điện thoại.
 * 4. Hỗ trợ Nhập (Import) lại gói Project từ máy tính/điện thoại/Cloud bất cứ lúc nào để mở lại trình dựng SoKinL AI chỉnh sửa tiếp!
 * 5. Sau khi đã đóng gói & lưu về thiết bị của người dùng, tự động gửi lệnh giải phóng bộ nhớ tạm trên Mac mini (`/api/vault/purge/:id`).
 * 6. [v12.1] Web Share API (`navigator.share({ files })`): trên iPhone/Android bấm 1 chạm là gửi thẳng
 *    MP4 + `.sokinl-project.json` + `.sokinl-project.zip` vào Google Drive / iCloud Drive / Zalo / AirDrop.
 */

(function initSoKinLClientVault(globalScope) {
  const DB_NAME = "SoKinLUserVault_v2";
  const DB_VERSION = 1;
  const STORE_PROJECTS = "projects";

  function openVaultDB() {
    return new Promise((resolve, reject) => {
      if (!globalScope.indexedDB) {
        return reject(new Error("Trình duyệt không hỗ trợ IndexedDB"));
      }
      const req = globalScope.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
          const store = db.createObjectStore(STORE_PROJECTS, { keyPath: "projectId" });
          store.createIndex("kitId", "kitId", { unique: false });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveProjectToDeviceVault(snapshot) {
    if (!snapshot || !snapshot.projectId) return null;
    const record = {
      ...snapshot,
      updatedAt: new Date().toISOString(),
      savedOnDevice: true,
    };
    try {
      const db = await openVaultDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, "readwrite");
        tx.objectStore(STORE_PROJECTS).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn("[SoKinLVault] Fallback localStorage:", err.message);
      try {
        localStorage.setItem(`sokinlVault:${snapshot.projectId}`, JSON.stringify(record));
      } catch {}
    }
    return record;
  }

  async function listDeviceProjects(kitId = null) {
    try {
      const db = await openVaultDB();
      const all = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, "readonly");
        const req = tx.objectStore(STORE_PROJECTS).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
      const sorted = all.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
      return kitId ? sorted.filter((p) => p.kitId === kitId) : sorted;
    } catch {
      const list = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("sokinlVault:")) {
          try {
            const item = JSON.parse(localStorage.getItem(k));
            if (!kitId || item.kitId === kitId) list.push(item);
          } catch {}
        }
      }
      return list;
    }
  }

  async function getDeviceProject(projectId) {
    if (!projectId) return null;
    try {
      const db = await openVaultDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, "readonly");
        const req = tx.objectStore(STORE_PROJECTS).get(projectId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      try {
        const raw = localStorage.getItem(`sokinlVault:${projectId}`);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
  }

  async function deleteDeviceProject(projectId) {
    try {
      const db = await openVaultDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, "readwrite");
        tx.objectStore(STORE_PROJECTS).delete(projectId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
    try {
      localStorage.removeItem(`sokinlVault:${projectId}`);
    } catch {}
  }

  /**
   * Đồng bộ từ vùng đệm server về máy cá nhân của người dùng ngay khi tạo xong video v1
   */
  async function syncProjectFromServerToClient(projectId, { autoPurgeServer = false } = {}) {
    if (!projectId) return null;
    try {
      const r = await fetch(`/api/vault/snapshot/${encodeURIComponent(projectId)}`);
      if (!r.ok) return null;
      const data = await r.json();
      if (data && data.snapshot) {
        await saveProjectToDeviceVault(data.snapshot);
        if (autoPurgeServer) {
          await fetch(`/api/vault/purge/${encodeURIComponent(projectId)}`, { method: "POST" }).catch(() => {});
        }
        return data.snapshot;
      }
    } catch (err) {
      console.warn("[SoKinLVault] Sync error:", err.message);
    }
    return null;
  }

  /**
   * Khôi phục (Re-hydrate) Project từ thiết bị của người dùng lên vùng đệm tạm của Studio
   * để mở trình dựng SoKinL AI chỉnh sửa khi Mac mini đã tự xoá bản tạm!
   */
  async function ensureProjectHydratedForFrameJam(projectId) {
    if (!projectId) return false;
    try {
      const check = await fetch(`/api/projects/${encodeURIComponent(projectId)}`);
      if (check.ok) return true;
    } catch {}
    const localSnap = await getDeviceProject(projectId);
    if (!localSnap) return false;
    const res = await fetch("/api/vault/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ snapshot: localSnap }),
    });
    return res.ok;
  }

  /**
   * Lưu trực tiếp gói Project vào Thư mục trên ổ cứng Máy tính / Laptop của người dùng
   * (Sử dụng File System Access API hoặc tải file `.sokinl.json` + `.sokinl-project.zip`)
   */
  async function saveToUserLocalFolder(projectId) {
    const snap = (await getDeviceProject(projectId)) || (await syncProjectFromServerToClient(projectId));
    if (!snap) throw new Error("Chưa tìm thấy dữ liệu Project để lưu.");

    if (typeof globalScope.showDirectoryPicker === "function") {
      const dirHandle = await globalScope.showDirectoryPicker({ mode: "readwrite" });
      const fileHandle = await dirHandle.getFileHandle(`${projectId}.sokinl-project.json`, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(JSON.stringify(snap, null, 2));
      await writable.close();
      return { ok: true, mode: "directory-api", filename: `${projectId}.sokinl-project.json` };
    }

    // Fallback tải file xuống máy tính / điện thoại / iCloud Drive / Google Drive
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectId}.sokinl-project.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return { ok: true, mode: "download", filename: `${projectId}.sokinl-project.json` };
  }

  /**
   * Nhập (Import) file `.sokinl-project.json` từ Máy tính / Điện thoại / Cloud riêng của người dùng
   */
  async function importFromUserFile(file) {
    const text = await file.text();
    const snapshot = JSON.parse(text);
    if (!snapshot || !snapshot.projectId) {
      throw new Error("Tệp không đúng định dạng Project SoKinL Studio (.sokinl-project.json)");
    }
    await saveProjectToDeviceVault(snapshot);
    await fetch("/api/vault/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ snapshot }),
    }).catch(() => {});
    return snapshot;
  }

  /* ============================================================================
   * [DSH v12.1] WEB SHARE API — 1 CHẠM LƯU MP4 + GÓI PROJECT VÀO DRIVE / iCLOUD / ZALO
   * iOS Safari / Android Chrome không có `showDirectoryPicker`, nhưng có `navigator.share`
   * với `files`: bấm 1 lần là hiện sheet chia sẻ của hệ điều hành, người dùng chọn
   * Google Drive, iCloud Drive, Zalo, Telegram, AirDrop… là lưu được cả video lẫn gói project.
   * ========================================================================== */
  function canShareFiles(files) {
    if (typeof navigator === "undefined") return false;
    if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function") return false;
    try {
      return Array.isArray(files) && files.length > 0 && navigator.canShare({ files });
    } catch {
      return false;
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /**
   * Gom 3 tệp để chia sẻ: MP4 (nếu có), .sokinl-project.json và .sokinl-project.zip.
   * Không ném lỗi khi một tệp thiếu — tệp nào lấy được thì chia sẻ tệp đó.
   */
  async function buildShareFiles(projectId, { videoUrl = null, includeZip = true, onStep = null } = {}) {
    const files = [];
    const note = (s) => { try { onStep && onStep(s); } catch {} };
    if (videoUrl) {
      note("Đang lấy video MP4…");
      try {
        const r = await fetch(videoUrl, { credentials: "same-origin" });
        if (r.ok) {
          const blob = await r.blob();
          if (blob.size > 0) files.push(new File([blob], `${projectId}.mp4`, { type: blob.type || "video/mp4" }));
        }
      } catch (err) {
        console.warn("[SoKinLVault] Không lấy được MP4:", err.message);
      }
    }
    note("Đang gom dữ liệu project…");
    const snap = (await getDeviceProject(projectId)) || (await syncProjectFromServerToClient(projectId));
    if (snap) {
      files.push(new File([JSON.stringify(snap, null, 2)], `${projectId}.sokinl-project.json`, { type: "application/json" }));
    }
    if (includeZip) {
      note("Đang nén gói project…");
      try {
        const z = await fetch(`/api/vault/export/${encodeURIComponent(projectId)}.zip`);
        if (z.ok) {
          const blob = await z.blob();
          if (blob.size > 0) files.push(new File([blob], `${projectId}.sokinl-project.zip`, { type: "application/zip" }));
        }
      } catch (err) {
        console.warn("[SoKinLVault] Không lấy được .zip:", err.message);
      }
    }
    return files;
  }

  /**
   * Chia sẻ 1 chạm qua Web Share API. Trả về { ok, mode }:
   *  - "shared": người dùng đã chọn đích (Drive/iCloud/Zalo…)
   *  - "downloaded": trình duyệt không hỗ trợ chia sẻ tệp -> tải lần lượt về máy
   *  - "cancelled": người dùng đóng sheet chia sẻ
   */
  async function shareProjectPackage(projectId, opts = {}) {
    if (!projectId) throw new Error("Thiếu projectId để chia sẻ");
    const files = await buildShareFiles(projectId, opts);
    if (!files.length) throw new Error("Không có tệp nào để chia sẻ (project chưa được đóng gói).");
    const title = opts.title || `SoKinL Studio · ${projectId}`;
    const text = opts.text || "Video + gói project SoKinL Studio (mở lại được bằng .sokinl-project.json)";

    if (canShareFiles(files)) {
      try {
        await navigator.share({ files, title, text });
        return { ok: true, mode: "shared", count: files.length, filenames: files.map((f) => f.name) };
      } catch (err) {
        if (err && err.name === "AbortError") return { ok: false, mode: "cancelled", count: 0, filenames: [] };
        console.warn("[SoKinLVault] navigator.share lỗi, chuyển sang tải file:", err.message);
      }
    }
    for (const f of files) downloadBlob(f, f.name);
    return { ok: true, mode: "downloaded", count: files.length, filenames: files.map((f) => f.name) };
  }

  /** Chỉ chia sẻ riêng video MP4 (nhẹ hơn, dùng khi chỉ muốn gửi video cho khách xem). */
  async function shareVideoOnly(projectId, videoUrl, opts = {}) {
    if (!projectId || !videoUrl) throw new Error("Thiếu projectId hoặc videoUrl");
    const r = await fetch(videoUrl, { credentials: "same-origin" });
    if (!r.ok) throw new Error(`Không tải được video (HTTP ${r.status})`);
    const blob = await r.blob();
    const file = new File([blob], `${projectId}.mp4`, { type: blob.type || "video/mp4" });
    if (canShareFiles([file])) {
      try {
        await navigator.share({ files: [file], title: opts.title || `SoKinL Studio · ${projectId}`, text: opts.text || "Video SoKinL Studio" });
        return { ok: true, mode: "shared", filenames: [file.name] };
      } catch (err) {
        if (err && err.name === "AbortError") return { ok: false, mode: "cancelled", filenames: [] };
      }
    }
    downloadBlob(file, file.name);
    return { ok: true, mode: "downloaded", filenames: [file.name] };
  }

  /**
   * Trình duyệt có File System Access API (`showDirectoryPicker`) hay không.
   * Safari iOS / Chrome iOS / Android Chrome: KHÔNG có → phải chuyển sang tải gói .zip.
   */
  function folderPickSupported() {
    return typeof globalScope.showDirectoryPicker === "function";
  }

  /**
   * Gắn thư mục trên máy/Cloud để tự đồng bộ `.sokinl-project.json`.
   * Trả { ok:true, mode:"directory", folderName } hoặc { ok:false, unsupported:true, message }.
   */
  async function bindLocalSyncDirectory() {
    if (!folderPickSupported()) {
      return {
        ok: false,
        unsupported: true,
        mode: "download",
        message:
          "Trình duyệt trên điện thoại không hỗ trợ gắn thư mục. Bấm “📥 Tải gói Project về Điện thoại” để lưu file .zip vào Files / iCloud Drive / Google Drive.",
      };
    }
    try {
      const dirHandle = await globalScope.showDirectoryPicker({ mode: "readwrite" });
      try {
        globalScope.localStorage.setItem("sokinlVaultFolderName", dirHandle.name);
      } catch {
        /* chế độ riêng tư chặn localStorage thì bỏ qua */
      }
      return { ok: true, mode: "directory", folderName: dirHandle.name };
    } catch (err) {
      if (err && err.name === "AbortError") return { ok: false, mode: "cancelled", message: "" };
      return { ok: false, mode: "error", message: "Không gắn được thư mục: " + (err?.message || err) };
    }
  }

  /** Project mới nhất (ưu tiên kho trên thiết bị, sau đó tới server) để đóng gói khi người dùng bấm tải. */
  async function newestProjectId() {
    const pick = (list, key) => {
      if (!Array.isArray(list) || !list.length) return null;
      const sorted = list
        .slice()
        .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
      return sorted[0]?.[key] || null;
    };
    try {
      const id = pick(await listDeviceProjects(), "projectId");
      if (id) return id;
    } catch {
      /* IndexedDB chưa có gì thì thôi */
    }
    try {
      const r = await fetch("/api/projects", { credentials: "same-origin" });
      if (r.ok) {
        const data = await r.json();
        const all = Array.isArray(data?.projects) ? data.projects : [];
        // bỏ project mẫu của kit, ưu tiên project người dùng vừa tạo
        const userProjects = all.filter((p) => p && p.sample !== true);
        const id = pick(userProjects.length ? userProjects : all, "id");
        if (id) return id;
      }
    } catch {
      /* offline: không có project để tải */
    }
    return null;
  }

  /**
   * Tải gói Project (.zip) về máy / điện thoại — đường dành cho iPhone & Safari
   * (không có showDirectoryPicker nên nút "Gắn thư mục" sẽ hẫng).
   */
  async function downloadProjectPackageToDevice(projectId) {
    const id = projectId || (await newestProjectId());
    if (!id) {
      return {
        ok: false,
        reason: "no-project",
        message:
          "Chưa có Project nào để tải. Tạo video trước rồi bấm lại — gói .zip sẽ lưu vào Files / iCloud Drive / Google Drive.",
      };
    }
    const filename = `${id}.sokinl-project.zip`;
    const href = `/api/vault/export/${encodeURIComponent(id)}.zip`;
    try {
      const a = document.createElement("a");
      a.href = href;
      a.download = filename;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      return { ok: true, mode: "zip", projectId: id, filename };
    } catch (err) {
      try {
        globalScope.open(href, "_blank");
        return { ok: true, mode: "zip-open", projectId: id, filename };
      } catch (err2) {
        return {
          ok: false,
          reason: "download-failed",
          message: "Không tải được gói Project: " + (err?.message || err),
        };
      }
    }
  }

  function shareCapability() {
    if (typeof navigator === "undefined") return { share: false, files: false, directoryPicker: false };
    return {
      share: typeof navigator.share === "function",
      files: typeof navigator.canShare === "function" && canShareFiles([new File(["x"], "probe.txt", { type: "text/plain" })]),
      directoryPicker: typeof globalScope.showDirectoryPicker === "function",
    };
  }

  globalScope.SoKinLClientVault = {
    saveProjectToDeviceVault,
    listDeviceProjects,
    getDeviceProject,
    deleteDeviceProject,
    syncProjectFromServerToClient,
    ensureProjectHydratedForFrameJam,
    saveToUserLocalFolder,
    importFromUserFile,
    buildShareFiles,
    shareProjectPackage,
    shareVideoOnly,
    shareCapability,
    folderPickSupported,
    bindLocalSyncDirectory,
    downloadProjectPackageToDevice,
  };
})(typeof window !== "undefined" ? window : globalThis);
