// tools/youtube/upload-args.mjs — dựng tham số cho upload.mjs từ selectedWinner trong queue.
// Tách riêng để test được (run-shift.mjs là script chạy ngay khi import).
// Có title/description thật trong queue thì ưu tiên dùng; không có thì để upload.mjs tự đặt
// tiêu đề mặc định như cũ (không phá hành vi cũ).

export function uploadArgsFor(winner = {}, { dryRun = false } = {}) {
  const kitId = winner.kitId;
  const args = [
    "--only", kitId,
    "--privacy", "unlisted",
    "--playlist", winner.playlistTitle || `SoKinL AI · ${kitId}`,
    "--source", winner.videoPath,
    "--json",
  ];
  const title = typeof winner.title === "string" ? winner.title.trim() : "";
  if (title) args.push("--title", title);
  const description = typeof winner.description === "string" ? winner.description.trim() : "";
  if (description) args.push("--description", description);
  if (dryRun) args.push("--dry-run");
  return args;
}
