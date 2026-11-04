export type ThemeStyle = 'ink-editorial' | 'neon-signal' | 'kinetic-brutal';

/**
 * ==============================================================================
 * SAFE BOX CONSTANTS (LUẬT TRÌNH BÀY TỪ ENGINE B - TECH TYPE)
 * ==============================================================================
 * Mọi chữ và nội dung thị giác chủ đạo phải nằm trong vùng toạ độ:
 *   x ∈ [88, 992]  (left: 88px, right: 992px, width: 904px)
 *   y ∈ [368, 1608] (top: 368px, bottom: 1608px, height: 1240px)
 *
 * Ý nghĩa thiết kế:
 * - Top (y < 368): Tránh header TikTok/Reels (search bar, tab navigation, logo/live indicators).
 * - Bottom (y > 1608): Tránh overlay caption hệ thống, sound title và nút CTA giỏ hàng/link bio.
 * - Right (x > 992): Tránh cột icon tương tác người dùng (Like, Comment, Bookmark, Share, Profile avatar).
 * - Left (x < 88): Tránh sát mép viền màn hình cong trên thiết bị di động.
 * - Lưu ý: Không để dòng chữ chạm sát 88px hai bên (giữ lề trong an toàn tối thiểu 24px).
 */
export const SAFE_BOX = {
  left: 88,
  right: 992,
  top: 368,
  bottom: 1608,
  width: 904, // 992 - 88
  height: 1240, // 1608 - 368
  paddingX: 24, // lề an toàn chống chạm lề 88px
} as const;

export interface StyleColors {
  bg: string;
  ink: string;
  surface: string;
  accent: string;
  accent2: string;
  mute: string;
  gridLine: string;
  border: string;
}

/**
 * ==============================================================================
 * THANG CỠ CHỮ THEO CẤP BẬC (TYPOGRAPHY SCALE HIERARCHY)
 * ==============================================================================
 * Bảng thang cỡ chữ chuẩn (được port từ quy chuẩn trình bày B vào theme C):
 * ------------------------------------------------------------------------------
 * Cấp bậc (Level)    | Cỡ chữ (Size)    | Line-height  | Letter-spacing | Mục đích
 * ------------------------------------------------------------------------------
 * Hook (`hookWord`)  | 200–270 px (250) | 1.02–1.10    | -0.01…-0.03em  | Từ khoá mở màn bung mạnh ở cảnh 1
 * Quote (`quoteBody`)| 96–120 px (108)  | 1.15–1.25    | -0.01…-0.03em  | Câu quote insight ráp nối dần
 * Number (`metricValue`)| 240–320 px (280)| 1.02–1.10   | -0.01…-0.03em  | Con số thống kê va đập dứt khoát
 * Payoff (`headline`)| 110–140 px (120) | 1.15–1.25    | -0.01…-0.03em  | Câu kết luận chốt hạ toàn bộ video
 * Outro (`outroText`)| 72–88 px (80)    | 1.15–1.25    | -0.01…-0.02em  | Câu hỏi tương tác / Call to Action
 * Signature (`signature`)| 72–88 px (84)| 1.00–1.15    | -0.02…-0.04em  | Tên thương hiệu nhận diện
 * Kicker (`kicker`)  | 36–40 px (38)    | 1.00–1.10    | 0.16…0.22em    | Nhãn phân loại trên đầu mỗi cảnh
 * Label (`label`)    | 38–44 px (42)    | 1.20–1.30    | 0.05…0.12em    | Nhãn phụ bên dưới số liệu
 * Subline (`sub`)    | 38–44 px (42)    | 1.20–1.35    | 0.01…0.05em    | Dòng phụ hỗ trợ ngữ cảnh
 * ------------------------------------------------------------------------------
 */
export interface TypographyScale {
  hookWord: number;    // 200–270 px (mặc định 250px)
  quoteBody: number;   // 96–120 px (mặc định 108px)
  metricValue: number; // 240–320 px (mặc định 280px)
  headline: number;    // 110–140 px (mặc định 120px - payoff)
  outroText: number;   // 72–88 px (mặc định 80px - outro question)
  signature: number;   // 72–88 px (mặc định 84px - brand signature)
  kicker: number;      // 36–40 px (mặc định 38px)
  label: number;       // 38–44 px (mặc định 42px)
  sub: number;         // 38–44 px (mặc định 42px)
}

export const TYPOGRAPHY: TypographyScale = {
  hookWord: 250,
  quoteBody: 108,
  metricValue: 280,
  headline: 120,
  outroText: 80,
  signature: 84,
  kicker: 38,
  label: 42,
  sub: 42,
};

export interface Theme extends StyleColors {
  typography: TypographyScale;
  safeBox: typeof SAFE_BOX;
  style: ThemeStyle;
}

export const STYLES: Record<ThemeStyle, StyleColors> = {
  'ink-editorial': {
    bg: '#f7f4ed',
    ink: '#18181b',
    surface: '#ffffff',
    accent: '#ea580c',
    accent2: '#f59e0b',
    mute: '#71717a',
    gridLine: 'rgba(24, 24, 27, 0.12)',
    border: '#18181b',
  },
  'neon-signal': {
    bg: '#09090b',
    ink: '#f4f4f5',
    surface: '#18181b',
    accent: '#00ffcc',
    accent2: '#ff007f',
    mute: '#a1a1aa',
    gridLine: 'rgba(0, 255, 204, 0.16)',
    border: '#00ffcc',
  },
  'kinetic-brutal': {
    bg: '#000000',
    ink: '#ffffff',
    surface: '#18181b',
    accent: '#ff3b30',
    accent2: '#ffcc00',
    mute: '#8e8e93',
    gridLine: 'rgba(255, 255, 255, 0.18)',
    border: '#ffffff',
  },
};

export const getTheme = (style?: string): Theme => {
  const chosenStyle: ThemeStyle =
    style && style in STYLES ? (style as ThemeStyle) : 'ink-editorial';
  const colors = STYLES[chosenStyle];
  return {
    ...colors,
    typography: TYPOGRAPHY,
    safeBox: SAFE_BOX,
    style: chosenStyle,
  };
};
