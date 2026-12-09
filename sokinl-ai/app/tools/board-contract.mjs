// board-contract.mjs — Hợp đồng dữ liệu bảng hình (storyboard) giữa kịch bản LLM và khuôn kit tech / option-compare.
// Chỉ gom export; thân hàm nằm ở 4 file nhỏ (mỗi file 1 task DSH, chạy song song được):
//   board-util.mjs   — tách từ, chữ chung chung, đánh bóng chữ, lọc neo
//   board-prompt.mjs — chuỗi dạy LLM viết "board", sửa số đếm ở hook
//   board-tech.mjs   — normalizeTechBoard
//   board-oc.mjs     — normalizeOptionCompareBoard
// Khung do Claude dựng 14/11/2026. Bộ kiểm: tools/studio-ci/checks/check-board-contract.mjs, check-board-util.mjs
export * from "./board-util.mjs";
export * from "./board-prompt.mjs";
export { normalizeTechBoard } from "./board-tech.mjs";
export { normalizeOptionCompareBoard } from "./board-oc.mjs";
