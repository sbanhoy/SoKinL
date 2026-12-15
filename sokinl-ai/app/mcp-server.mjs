#!/usr/bin/env node
/**
 * SOKINL STUDIO MCP SERVER (`sokinl-studio-mcp`) — DUAL WEB + MCP ARCHITECTURE
 * ----------------------------------------------------------------------------
 * Biến SoKinL Studio vừa là Trang Web dựng sẵn (port 4317 / https://studio.kimminso.com),
 * vừa là một MCP Server chuẩn Model Context Protocol (hỗ trợ cả STDIO cho Claude Desktop,
 * Cursor, Codex, Gemini CLI VÀ HTTP JSON-RPC tại `/mcp` & `/api/mcp` trên Web Server)!
 *
 * Cách hoạt động giống 100% SoKinL MCP + Sức mạnh của 40 Bộ Kit SoKinL Studio:
 * 1. `studio_list_kits`        : Liệt kê toàn bộ các Kit làm video kèm đối tượng (Casual MXH vs Marketing Pro).
 * 2. `studio_ideate`           : Gợi ý ngay 3 ý tưởng kịch bản + Hook + Playbook + Style từ 0 ý tưởng hoặc 1 chủ đề ngắn.
 * 3. `studio_get_playbook`     : Lấy chi tiết Playbook của từng Kit (hoặc kho SoKinL) theo chuẩn `SKILL.md` + `playbook.json`.
 * 4. `studio_get_style`        : Lấy chi tiết Style thị giác (palette, fonts, easing, rhythm, guide) của từng Kit.
 * 5. `studio_open_picker`      : Mở giao diện chọn Playbook + Style trực quan trên trình duyệt.
 * 6. `studio_create_project`   : [BƯỚC 1 BẮT BUỘC] Nhận thông tin đầu vào (nội dung, ảnh/clip, playbook, style) ->
 *                                Đóng gói thành 1 Project riêng cho người dùng và dựng bản nháp / video v1.
 * 7. `studio_open_framejam`    : Mở trình dựng SoKinL AI Editor riêng (`/review/rev_<projectId>`) cho Project đó để người dùng
 *                                ghim điểm (Pin), kéo đoạn giây (Range), sửa chữ (Transcript) & nâng version v2, v3.
 * 8. `studio_get_feedback`     : Đọc toàn bộ nhận xét đã ghim trên trình dựng SoKinL AI thành Markdown Prompt chuẩn.
 * 9. `studio_export_user_vault`: Xuất gói dữ liệu Project về máy tính / điện thoại / Cloud riêng và giải phóng Mac mini.
 * 10. `studio_import_user_vault`: Khôi phục gói dữ liệu Project từ máy người dùng lên vùng đệm tạm để edit tiếp trên SoKinL Review.
 */

import readline from "node:readline";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { KITS, KIT_LIST_READY, kitAspect } from "./kits.mjs";
import {
  buildKitPlaybooks,
  buildKitStyles,
  buildIdeationCards,
  getKitPlaybooksAndStylesBundle,
  listAllStudioAndFramejamCatalog,
  resolvePlaybookById,
  resolveStyleById,
} from "./tools/kit-playbooks-styles.mjs";
import {
  buildClientVaultSnapshot,
  createPortableProjectZip,
  restoreProjectFromClientSnapshot,
  purgeProjectFromServerDisk,
} from "./tools/ephemeral-vault.mjs";
let WORKSPACE = process.env.SOKINL_WORKSPACE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let createProject = async ({ kitId, slug, style, language, voice }) => {
  const id = slug || `${kitId}-${Date.now().toString(36)}`;
  const dir = path.join(WORKSPACE, id);
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  return { project: { id, slug: id, kit: kitId, style, language, voice, dir } };
};
let projectDetail = (id) => ({ id, slug: id, title: id, dir: path.join(WORKSPACE, id), files: [], renderFiles: [] });
let safeProjectDir = (id) => path.join(WORKSPACE, String(id).replace(/[^a-zA-Z0-9_-]/g, "-"));
try {
  const projMod = await import("./projects.mjs");
  if (projMod.WORKSPACE) WORKSPACE = projMod.WORKSPACE;
  if (projMod.createProject) createProject = projMod.createProject;
  if (projMod.projectDetail) projectDetail = projMod.projectDetail;
  if (projMod.safeProjectDir) safeProjectDir = projMod.safeProjectDir;
} catch {}
import {
  openVideoInFramejam,
  openStoryboardInFramejam,
  pullAndApplyFramejamFeedback,
  generateFramejamFeedbackPrompt,
  applyFramejamStyleToProject,
  adaptKitTemplateDraft,
} from "./tools/framejam-bridge.mjs";

const STUDIO_BASE_URL = process.env.SOKINL_PUBLIC_URL || "https://studio.kimminso.com";
const LOCAL_BASE_URL = `http://127.0.0.1:${process.env.PORT || 4317}`;

export const MCP_SERVER_INFO = {
  name: "sokinl-studio-mcp",
  version: "2.0.0",
  description: "SoKinL Studio — Dual Web App & MCP Video Creation + SoKinL Review Engine (Zero Permanent Server Storage, Mandatory Intake Project Packaging, Per-Kit Playbooks & Styles)",
};

export const MCP_TOOLS = [
  {
    name: "studio_list_kits",
    description:
      "List all available SoKinL Studio video kits, along with their dedicated Playbooks, Styles, target personas ('casual' social media creators vs 'marketer' pro editors), and mandatory intake requirements.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          description: "Optional filter by kind/intent: 'sales', 'edu', 'story', 'all'",
        },
      },
    },
  },
  {
    name: "studio_ideate",
    description:
      "Instant zero-blank-page video ideation! Given a kitId and an optional rough topic, returns 3 ready-to-shoot viral video ideas (Casual Viral, Marketing Conversion, Story/Behind-the-scenes) with hooks, recommended Kit Playbook, and Kit Style.",
    inputSchema: {
      type: "object",
      properties: {
        kitId: {
          type: "string",
          description: "Kit ID (e.g., 'farm', 'tech', 'product-promo', 'kids-story', 'english-learning')",
        },
        topic: {
          type: "string",
          description: "Optional user topic, product name, or rough idea",
        },
      },
      required: ["kitId"],
    },
  },
  {
    name: "studio_get_playbook",
    description:
      "Get a Kit-specific Playbook (or SoKinL Playbook) in 100% SoKinL AI-compatible schema (SKILL.md, bring, get, steps, qualityBar, featuredStyles).",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Playbook ID (e.g., 'farm--pb-instant-social', 'farm--pb-marketing-conversion') or Kit ID (e.g., 'farm')",
        },
        style: {
          type: "string",
          description: "Optional Style ID to pair with this Playbook",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "studio_get_style",
    description:
      "Get a Kit-specific Visual Style (or SoKinL Style) with full palette hex codes, typography, easing, transitions, rhythm, and visual guide.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Style ID (e.g., 'farm--style-kraft', 'farm--style-gift')",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "studio_open_picker",
    description:
      "Open the visual Playbook & Style Picker window for a specific Kit (or all Kits) in the Studio Web UI.",
    inputSchema: {
      type: "object",
      properties: {
        kitId: {
          type: "string",
          description: "Optional Kit ID to focus the picker on",
        },
      },
    },
  },
  {
    name: "studio_create_project",
    description:
      "[MANDATORY STEP 1 FOR ALL USERS & KITS] Package the user's first-time input (video topic/prompt, playbookId, styleId, product info, optional media) into a dedicated, isolated SoKinL AI-compatible Project and generate the initial draft.",
    inputSchema: {
      type: "object",
      properties: {
        kitId: {
          type: "string",
          description: "Kit ID (e.g., 'farm', 'tech', 'product-promo', 'kids-story')",
        },
        prompt: {
          type: "string",
          description: "Mandatory user input describing what video they want to make, key content, or story",
        },
        playbookId: {
          type: "string",
          description: "Selected Playbook ID for this Kit (defaults to the Kit's primary playbook)",
        },
        styleId: {
          type: "string",
          description: "Selected Style ID for this Kit (defaults to the Kit's primary style)",
        },
        personaMode: {
          type: "string",
          enum: ["casual", "marketer", "both"],
          description: "User persona: 'casual' (quick social post) or 'marketer' (deep SoKinL editing)",
        },
        product: {
          type: "object",
          description: "Optional product details (name, price, per, channel)",
        },
      },
      required: ["kitId", "prompt"],
    },
  },
  {
    name: "studio_open_framejam",
    description:
      "Open the dedicated SoKinL AI Editor Window (/review/rev_<projectId>) for an existing packaged Project so the user can pin coordinates, select timeline ranges, edit word-by-word transcript, modify scenes, and render v2/v3.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: {
          type: "string",
          description: "The packaged Project ID",
        },
        mode: {
          type: "string",
          enum: ["video", "storyboard"],
          description: "Open in 'video' review mode or 'storyboard' panel mode",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "studio_get_feedback",
    description:
      "Read all timestamped, pinned, range, and transcript feedback from the project's SoKinL Review window as a structured Markdown prompt + JSON comments list.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: {
          type: "string",
          description: "The packaged Project ID",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "studio_export_user_vault",
    description:
      "Package and export the project to the user's own computer/laptop/phone/cloud (JSON snapshot + portable .sokinl-project.zip) and optionally purge the temporary project from the Mac mini server disk.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: {
          type: "string",
          description: "The Project ID to export",
        },
        purgeServerAfterExport: {
          type: "boolean",
          description: "If true, immediately deletes the temporary project folder from the Mac mini after building the client bundle",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "studio_import_user_vault",
    description:
      "Re-hydrate a user's local/cloud project snapshot back into the ephemeral workspace so they can resume editing in the SoKinL Review window or render a new version.",
    inputSchema: {
      type: "object",
      properties: {
        snapshot: {
          type: "object",
          description: "The client vault snapshot JSON object previously exported to the user's device/cloud",
        },
      },
      required: ["snapshot"],
    },
  },
];

/**
 * Thực thi 1 lệnh gọi MCP Tool (dùng chung cho cả STDIO MCP Server và HTTP `/mcp` Endpoint trên `server.mjs`)
 */
export async function executeStudioMcpTool(name, args = {}) {
  switch (name) {
    case "studio_list_kits": {
      const cat = String(args.category || "all").toLowerCase();
      const kits = KIT_LIST_READY.filter((k) => {
        if (cat === "all" || !cat) return true;
        return String(k.kind || "").toLowerCase().includes(cat) || String(k.primaryIntent || "").toLowerCase().includes(cat);
      }).map((k) => {
        const pbs = buildKitPlaybooks(k.id);
        const sts = buildKitStyles(k.id);
        return {
          id: k.id,
          name: k.name,
          subtitle: k.subtitle,
          aspect: kitAspect(k),
          outputLength: k.outputLength,
          playbooks: pbs.map((p) => ({ id: p.id, name: p.name, persona: p.persona })),
          styles: sts.map((s) => ({ id: s.id, name: s.name })),
          webUrl: `${STUDIO_BASE_URL}/?type=${encodeURIComponent(k.id)}`,
        };
      });
      return {
        totalKits: kits.length,
        storagePolicy: "client-owned-zero-macmini-retention",
        mandatoryStep1: "Every kit requires at least 1 intake submission via studio_create_project (or web composer) to package a dedicated project before opening SoKinL Review.",
        kits,
      };
    }

    case "studio_ideate": {
      const kitId = String(args.kitId || "farm");
      const topic = String(args.topic || "");
      const bundle = getKitPlaybooksAndStylesBundle(kitId, topic);
      return {
        kitId: bundle.kitId,
        kitName: bundle.kitName,
        topic: topic || "(Tự động gợi ý theo ngành)",
        ideationCards: bundle.ideationCards,
        availablePlaybooks: bundle.playbooks.map((p) => ({ id: p.id, name: p.name, personaLabel: p.personaLabel })),
        availableStyles: bundle.styles.map((s) => ({ id: s.id, name: s.name, tagline: s.tagline })),
        nextStepHint: "Hãy chọn 1 ý tưởng + playbookId + styleId và gọi `studio_create_project` để đóng gói thành Project riêng.",
      };
    }

    case "studio_get_playbook": {
      const pb = resolvePlaybookById(args.id, args.style || "");
      return {
        playbook: pb,
        skillMarkdown: pb.skillMarkdown || pb.description || "",
      };
    }

    case "studio_get_style": {
      const st = resolveStyleById(args.id);
      return {
        style: st,
        guideMarkdown: st.guide || st.description || "",
      };
    }

    case "studio_open_picker": {
      const kitId = String(args.kitId || "");
      const cat = listAllStudioAndFramejamCatalog(kitId);
      const pickerUrl = kitId
        ? `${STUDIO_BASE_URL}/?type=${encodeURIComponent(kitId)}#kit-playbook-style-picker`
        : `${STUDIO_BASE_URL}/playbooks`;
      return {
        pickerUrl,
        localPickerUrl: kitId ? `${LOCAL_BASE_URL}/?type=${encodeURIComponent(kitId)}#kit-playbook-style-picker` : `${LOCAL_BASE_URL}/playbooks`,
        kitPlaybooksCount: cat.kitPlaybooks.length,
        kitStylesCount: cat.kitStyles.length,
        playbooks: cat.kitPlaybooks.slice(0, 12),
        styles: cat.kitStyles.slice(0, 12),
      };
    }

    case "studio_create_project": {
      const kitId = KITS[args.kitId] ? String(args.kitId) : "farm";
      const prompt = String(args.prompt || "").trim();
      if (!prompt) {
        throw new Error("Bước 1 bắt buộc: Vui lòng cung cấp `prompt` (nội dung/ý tưởng video muốn làm) để Studio đóng gói Project riêng cho bạn.");
      }
      const kit = KITS[kitId];
      const pbs = buildKitPlaybooks(kitId);
      const sts = buildKitStyles(kitId);
      const playbookId = args.playbookId || pbs[0]?.id || "";
      const styleId = args.styleId || sts[0]?.id || kit.styleDefault || "";
      const shortStyle = styleId.includes("--style-") ? styleId.split("--style-")[1] : styleId;

      const baseSlug = prompt
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .split("-")
        .slice(0, 6)
        .join("-") || `proj-${kitId}`;
      const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

      const created = await createProject({
        kitId,
        slug,
        style: shortStyle || kit.styleDefault,
        language: kit.languageDefault || "vi",
        voice: kit.voiceDefault || undefined,
      });
      const projectId = created.project.id;
      const dir = safeProjectDir(projectId);

      const intake = {
        prompt,
        kit: kitId,
        playbookId,
        styleId,
        personaMode: args.personaMode || "both",
        product: args.product || null,
        storagePolicy: "client-owned-ephemeral",
        createdAt: new Date().toISOString(),
      };
      fs.mkdirSync(path.join(dir, "data"), { recursive: true });
      fs.writeFileSync(path.join(dir, "data", "intake.json"), JSON.stringify(intake, null, 2), "utf8");

      try {
        applyFramejamStyleToProject(dir, { styleId, playbookId });
      } catch {}
      try {
        await adaptKitTemplateDraft(dir, kitId, prompt, args.product || null);
      } catch {}

      // QC-1000 TC-0137: project mới chưa có snapshots/ hoặc chưa có bản dựng thì bỏ qua
      // có kiểm soát, KHÔNG ném lỗi làm hỏng cả lệnh tạo project. reviewId vẫn rơi về
      // nhánh dự phòng `rev_<projectId>` như trước.
      let sbRes = null;
      let storyboardPending = false;
      try {
        sbRes = openStoryboardInFramejam(dir);
      } catch {
        storyboardPending = true;
      }
      let vidRes = null;
      let videoPending = false;
      try {
        vidRes = openVideoInFramejam(dir, { label: "v1 (Khởi tạo từ Studio)" });
      } catch {
        videoPending = true;
      }
      const reviewId = vidRes?.videoReviewId || sbRes?.storyboardReviewId || `rev_${projectId}`;

      return {
        ok: true,
        packagedProject: true,
        projectId,
        kitId,
        playbookId,
        styleId,
        reviewId,
        storyboardPending,
        videoPending,
        framejamWindowUrl: `${STUDIO_BASE_URL}/review/${reviewId}`,
        localFramejamWindowUrl: `${LOCAL_BASE_URL}/review/${reviewId}`,
        studioWorkspaceUrl: `${STUDIO_BASE_URL}/?type=${encodeURIComponent(kitId)}&project=${encodeURIComponent(projectId)}`,
        vaultExportEndpoint: `/api/vault/snapshot/${projectId}`,
        zipExportEndpoint: `/api/vault/export/${projectId}.zip`,
        message: `Đã đóng gói thành công Project riêng «${projectId}» theo đúng chuẩn SoKinL AI! Bạn có thể dựng/xem ngay bản v1 hoặc mở trình dựng SoKinL AI tại /review/${reviewId} để chỉnh sửa chuyên sâu.`,
      };
    }

    case "studio_open_framejam": {
      const projectId = String(args.projectId || "").trim();
      const dir = safeProjectDir(projectId);
      const mode = args.mode === "storyboard" ? "storyboard" : "video";
      let res;
      try {
        // QC-1000 TC-0178: project chưa có bản dựng / snapshots thật thì báo lỗi có kiểm soát
        // (không tự sinh bản nháp trong luồng MCP) và thông điệp không mang đường dẫn tuyệt đối.
        res = mode === "storyboard"
          ? openStoryboardInFramejam(dir)
          : openVideoInFramejam(dir, { allowDraft: false });
      } catch (err) {
        const message = String(err?.message || err).replace(
          /\/(?:Users|home|private|Applications|Volumes|opt|srv)\/[^\s"')]*/g,
          "[đường dẫn máy chủ]"
        );
        throw new Error(message);
      }
      const reviewId = mode === "storyboard" ? res.storyboardReviewId : res.videoReviewId;
      return {
        ok: true,
        projectId,
        mode,
        reviewId,
        framejamWindowUrl: `${STUDIO_BASE_URL}/review/${reviewId}`,
        localFramejamWindowUrl: `${LOCAL_BASE_URL}/review/${reviewId}`,
        instructions: "Mở đường dẫn framejamWindowUrl trên trình duyệt để ghim điểm (Pin), chọn vùng thời gian (Range), sửa chữ (Transcript) hoặc chỉnh từng cảnh rồi bấm Finish Review.",
      };
    }

    case "studio_get_feedback": {
      const projectId = String(args.projectId || "").trim();
      const dir = safeProjectDir(projectId);
      const fb = pullAndApplyFramejamFeedback(dir, { applyToScript: false });
      const promptText = generateFramejamFeedbackPrompt(dir, { baseUrl: STUDIO_BASE_URL }, WORKSPACE);
      return {
        projectId,
        feedbackCount: (fb.comments || []).length,
        comments: fb.comments || [],
        markdownPrompt: promptText,
      };
    }

    case "studio_export_user_vault": {
      const projectId = String(args.projectId || "").trim();
      const snapshot = buildClientVaultSnapshot(projectId, WORKSPACE);
      const zipInfo = createPortableProjectZip(projectId, WORKSPACE);
      let purgeResult = null;
      if (args.purgeServerAfterExport) {
        purgeResult = purgeProjectFromServerDisk(projectId, WORKSPACE);
      }
      return {
        ok: true,
        projectId,
        storageLocation: "client-device-or-personal-cloud",
        zipFilename: zipInfo.filename,
        zipSizeBytes: zipInfo.sizeBytes,
        downloadZipUrl: `${STUDIO_BASE_URL}/api/vault/export/${encodeURIComponent(projectId)}.zip`,
        purgedFromMacMini: Boolean(purgeResult?.purged),
        snapshot,
      };
    }

    case "studio_import_user_vault": {
      const restored = restoreProjectFromClientSnapshot(args.snapshot, WORKSPACE);
      return {
        ...restored,
        framejamWindowUrl: `${STUDIO_BASE_URL}/review/rev_${restored.projectId}`,
        message: "Đã khôi phục Project từ thiết bị của bạn vào vùng nhớ tạm để chỉnh sửa trên trình dựng SoKinL AI.",
      };
    }

    default:
      throw new Error(`Unknown MCP tool: ${name}`);
  }
}

/**
 * Xử lý JSON-RPC 2.0 Request cho cả STDIO và HTTP `/mcp`
 */
export async function handleMcpJsonRpc(requestObj) {
  const { jsonrpc = "2.0", id, method, params = {} } = requestObj || {};
  // QC-1000 TC-0171: thiếu `method` là Invalid Request, không phải Method not found (-32601).
  if (typeof method !== "string" || !method.trim()) {
    return {
      jsonrpc,
      id: id ?? null,
      error: { code: -32600, message: "Invalid Request: thiếu `method`" },
    };
  }
  try {
    if (method === "initialize") {
      return {
        jsonrpc,
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: {
            tools: { listChanged: false },
          },
          serverInfo: MCP_SERVER_INFO,
        },
      };
    }
    if (method === "notifications/initialized") {
      return null; // Notification không cần response
    }
    if (method === "tools/list") {
      return {
        jsonrpc,
        id,
        result: {
          tools: MCP_TOOLS,
        },
      };
    }
    if (method === "tools/call") {
      const toolName = params.name;
      const toolArgs = params.arguments || {};
      const data = await executeStudioMcpTool(toolName, toolArgs);
      return {
        jsonrpc,
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(data, null, 2),
            },
          ],
          structuredContent: data,
        },
      };
    }
    if (method === "ping") {
      return { jsonrpc, id, result: {} };
    }
    return {
      jsonrpc,
      id,
      error: {
        code: -32601,
        message: `Method not found: ${method}`,
      },
    };
  } catch (err) {
    return {
      jsonrpc,
      id,
      error: {
        code: -32000,
        message: err.message || String(err),
      },
    };
  }
}

/**
 * Nếu chạy trực tiếp qua CLI (`node app/mcp-server.mjs`), khởi chạy ở chế độ STDIO MCP Server
 * để kết nối trực tiếp vào Claude Desktop, Cursor, Codex, Gemini CLI.
 */
const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMainModule) {
  const rl = readline.createInterface({
    input: process.stdin,
    terminal: false,
  });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = await handleMcpJsonRpc(req);
      if (res) {
        process.stdout.write(JSON.stringify(res) + "\n");
      }
    } catch (err) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error: " + err.message },
        }) + "\n"
      );
    }
  });
}
