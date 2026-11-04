// Auth gate: one place that decides whether Flow actions may run.
// Pure function, no I/O — the server passes the cached `gflow auth status` result in,
// the self-test passes a mock. Never prints cookies/tokens.

export const NEED_LOGIN_COMMAND = "gflow auth login --browser chrome";
export const NEED_LOGIN_COMMAND_PROFILE = "gflow auth login --browser chrome --profile default";

export const AUTH_REQUIRED_ACTIONS = new Set([
  "create-flow-project",
  "apply-brief",
  "storyboard-images",
  "clips-hero",
  "clips-all",
]);

export function evaluateAuthGate(preflight) {
  if (!preflight) {
    return {
      ok: false,
      code: "auth_unknown",
      needsLogin: true,
      checked: false,
      message: "Chưa đọc được trạng thái Flow (preflight chưa chạy). Bấm ↻ để kiểm tra lại.",
      guidance: NEED_LOGIN_COMMAND,
      command: NEED_LOGIN_COMMAND,
    };
  }
  if (!preflight.installed) {
    return {
      ok: false,
      code: "gflow_missing",
      needsLogin: true,
      checked: true,
      message: "Không thấy lệnh `gflow` trong PATH — cài gflow-cli rồi mở lại app.",
      guidance: "Kiểm tra `which gflow` và `gflow --version`.",
    };
  }
  if (!preflight.auth?.checked) {
    return {
      ok: false,
      code: "auth_unknown",
      needsLogin: true,
      checked: false,
      message: "Chưa kiểm tra được session Flow.",
      guidance: NEED_LOGIN_COMMAND,
      command: NEED_LOGIN_COMMAND,
    };
  }
  if (preflight.auth.needsLogin) {
    const reason = preflight.auth.reason || "session";
    const locked = reason === "locked";
    return {
      ok: false,
      code: "needs_login",
      needsLogin: true,
      checked: true,
      reason,
      message: preflight.auth.message || "Flow session chưa đăng nhập hoặc đã hết hạn.",
      guidance: locked
        ? "Một tiến trình gflow/Chrome đang giữ profile. Đợi đăng nhập xong, hoặc đóng cửa sổ Chrome do gflow mở, rồi bấm “Kiểm tra lại” (hoặc “Đăng nhập Google Flow”)."
        : `Một lần duy nhất: bấm "Đăng nhập Google Flow" — app mở Terminal chạy \`${NEED_LOGIN_COMMAND}\` và Chrome để đăng nhập. Chọn đúng tài khoản có Flow/Veo credits; app tự kiểm tra lại mỗi 3 giây.`,
      command: NEED_LOGIN_COMMAND,
    };
  }
  return {
    ok: true,
    code: "ready",
    needsLogin: false,
    checked: true,
    message: preflight.auth.message || "Flow session OK.",
    guidance: "",
  };
}

// What the app can still do with zero credits and no Flow session.
export const OFFLINE_CAPABILITIES = [
  "brief + segment map + prompt pack (ảnh + clip)",
  "credit estimate + budget guard",
  "agent-brief.toml + gflow-commands.sh",
  "handoff checklist 6 bước",
];

export function blockedPayload(gate, action) {
  return {
    error: gate.message || "Cần đăng nhập Flow trước khi chạy bước này.",
    code: gate.code,
    action,
    needs_login: gate.code === "needs_login" || gate.code === "auth_unknown" || gate.code === "gflow_missing",
    guidance: gate.guidance || "",
    command: gate.command || null,
    offline_capabilities: OFFLINE_CAPABILITIES,
  };
}
