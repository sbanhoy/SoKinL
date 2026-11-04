import React from 'react';

/**
 * SafeZone enforces TikTok / Reels / Shorts 9:16 safe bounds:
 * y: 300 to 1620 (height: 1320)
 * x: 60 to 1020 (width: 960)
 * Anything inside is strictly clipped and protected against UI overlay occlusion.
 */
export const SafeZone: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 300,
        left: 60,
        width: 960,
        height: 1320,
        overflow: 'hidden',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
