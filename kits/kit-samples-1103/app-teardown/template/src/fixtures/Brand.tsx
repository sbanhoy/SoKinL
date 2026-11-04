import React from 'react';

export const BRAND = {
  name: 'SoKinL AI',
  short: 'SoKinL',
  slug: 'sokinl-ai',
  tagline: 'Làm video chữ động từ những gì bạn có.',
  repo: 'sokinl.ai',
  primary: '#ff7a1a',
  secondary: '#ffc21a',
  accent: '#ff4d2e',
  amber: '#ff7a1a',
  ink: '#18181b',
  paper: '#f7f4ed',
  slate: '#71717a',
  neon: '#00ffcc',
  font: '"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: '"JetBrains Mono", monospace',
} as const;

export const MARK_PATHS = {
  frame: 'M16 16h96v26H42v44h70v26H16V16Z',
  cut: 'M92 48h28L84 84H56l36-36Z',
} as const;

export const SoKinLMark: React.FC<{
  size?: number;
  tone?: 'dark' | 'light';
  frameColor?: string;
  cutColor?: string;
  frameProgress?: number;
  cutProgress?: number;
  style?: React.CSSProperties;
}> = ({ size = 96, tone = 'dark', frameColor, cutColor, frameProgress = 1, cutProgress = 1, style }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const fp = Math.max(0, Math.min(1, frameProgress));
  const cp = Math.max(0, Math.min(1, cutProgress));
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" style={{ display: 'block', overflow: 'visible', ...style }}>
      <defs>
        <clipPath id={`f${id}`}><rect x={16} y={0} width={96 * fp} height={128} /></clipPath>
        <clipPath id={`c${id}`}><polygon points={`56,84 ${56 + 36 * cp},${84 - 36 * cp} ${84 + 36 * cp},${84 - 36 * cp} 84,84`} /></clipPath>
      </defs>
      {fp > 0 && <path d={MARK_PATHS.frame} fill={frameColor ?? (tone === 'dark' ? BRAND.paper : BRAND.ink)} clipPath={fp < 1 ? `url(#f${id})` : undefined} />}
      {cp > 0 && <path d={MARK_PATHS.cut} fill={cutColor ?? BRAND.accent} clipPath={cp < 1 ? `url(#c${id})` : undefined} />}
    </svg>
  );
};

export const ShotcraftMark = SoKinLMark;

export const PITCH = {
  hook: 'Chữ động tạo nên sức hút.',
  quote: 'Đỉnh cao của sự đơn giản là tính rõ ràng.',
  payoff: 'Tự động hoá sản xuất nội dung với SoKinL AI.',
  cta: 'Bắt đầu ngay hôm nay tại sokinl.ai',
  en: {
    motto: 'Frame motion. Craft the shot.',
    taglines: [
      'Kinetic typography for social video.',
      'AI-powered motion design.',
      'High retention short-form videos.',
    ],
    features: [
      'Kinetic Type', 'Beat Sync', 'Multi-Style', 'Remotion Render',
    ],
    praise: [
      'Clean typography.', 'Instant viral impact.',
    ],
  },
};
