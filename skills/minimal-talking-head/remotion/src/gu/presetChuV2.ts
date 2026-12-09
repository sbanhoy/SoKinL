// gu-kit · presetChuV2.ts — preset chữ lời nói v2 (30/11/2026).
// Nguồn: anh so bảng 12 cặp lượt 1 ("nét chữ tác giả mềm mại, thanh hơn"; "mean? từ mờ sang rõ"; cặp 6 font + cỡ tốt hơn)
// + số đo của điều phối (luot1\qc\p5_v5\nhan_xet_anh_3011.md, bộ kiểm cau-mac\checks\check-mth-chu.py).
// Video mới dùng preset này; lượt 1, lượt 2 giữ thông số cũ trong mã riêng (không đổi bản đã giao).
// Cách truyền (30/11): <SpeechStack leadWeight leadSize wordBlur wordBlurMs wordBlurEase wordFadeEase leadFadeMs={wordFadeMs}
//   accentFadeMs={wordFadeMs}> — hoặc <GuText weight size wordBlur wordBlurMs wordBlurEase wordFadeEase fadeMs={wordFadeMs}>.
//   `closeSize`/`leadSize` là CỠ (SpeechStack: leadSize/accentSize; GuText: size). Mẫu: src/thu/Cap6Thu.tsx, src/thu/DshCap12.tsx.
// Bắt buộc bọc cảnh trong <LookProvider look={makeLook(...)}> — thiếu thì màu rơi về LOOK_A (cam) mà không báo lỗi.
export const PRESET_CHU_V2 = {
  /** Nét dòng dẫn trên MỌI nền (bỏ L14 "400 trên nền nhiều chi tiết"). Tác giả nét/chữ x 0,12; Urbanist 400 = 0,16. */
  leadWeight: 300,
  /** Cảnh cận, câu dẫn 1 dòng: tác giả rộng ~59 % khung; 58 px cũ chỉ 50 %. */
  closeSize: 70,
  /** Dòng dẫn cảnh trung (cũ TYPE.lead 44). */
  leadSize: 52,
  /** Nhoè từng từ: tác giả còn nhoè mà đã thấy ~6 khung (~200 ms). Cũ: 8 px outCubic 150 ms → chỉ 1 khung. */
  wordBlur: 14,
  wordBlurMs: 220,
  wordBlurEase: 'linear' as const,
  /** Độ rõ: tác giả ~0,3 ở khung đầu, ~0,95 sau 130 ms. */
  wordFadeMs: 150,
  wordFadeEase: 'outQuad' as const,
};
