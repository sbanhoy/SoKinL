import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from 'remotion';
import { getTheme } from '../theme';
import { SafeZone } from '../components/SafeZone';

export const ExplodedView: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);

  // 1. Quá trình bung lớp bắt đầu ngay từ frame 0 để tại 3.2s (f21) các lớp đã tách biệt rõ rệt
  const explodeSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 95 },
  });

  // 2. Hold tĩnh tại tuyệt đối từ frame 45 đến frame 96 (51 frames = 1.7s > 0.8s theo luật R1)
  const orbitDrift = interpolate(frame, [30, 95], [0, 4], { extrapolateRight: 'clamp' });

  // 3. Quá trình thu hồi về cuối cảnh (98f -> 118f)
  const assembleP = interpolate(frame, [98, 116], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Hệ số bung tổng hợp
  const currentExplode = Math.max(0, explodeSpring - assembleP);

  // Danh sách các lớp linh kiện
  const layers = script.layers || [
    { id: 'shield', label: '01. Giáp bảo vệ EMI Graphene', z: 420 },
    { id: 'cooling', label: '02. Buồng hơi đồng kép Vapor Chamber', z: 315 },
    { id: 'chipset', label: '03. Vi xử lý NeuralCore X1 SoC', z: 210 },
    { id: 'pcb', label: '04. Bo mạch chủ HDI 12 lớp', z: 105 },
    { id: 'casing', label: '05. Vỏ nhôm đáy nguyên khối CNC', z: 0 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, overflow: 'hidden' }}>
      <SafeZone>
        {/* Background Lưới kỹ thuật */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
            opacity: 0.9,
          }}
        />

        {/* Quầng sáng tập trung sau khối 3D */}
        <div
          style={{
            position: 'absolute',
            top: '40%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 700,
            height: 700,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${theme.accentGlow} 0%, rgba(56,189,248,0.15) 40%, transparent 70%)`,
            filter: 'blur(36px)',
            opacity: 0.85,
          }}
        />

        {/* Header chỉ báo Exploded View trong Safe Zone */}
        <div
          style={{
            position: 'absolute',
            top: 15,
            left: 20,
            right: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 22,
            fontWeight: 700,
            color: theme.accent,
            borderBottom: `1px solid ${theme.border}`,
            paddingBottom: 12,
          }}
        >
          <span>[02] EXPLODED ARCHITECTURE</span>
          <span style={{ color: '#ffffff', textShadow: `0 0 10px ${theme.accent}` }}>
            Z-SEPARATION: {(currentExplode * 100).toFixed(0)}%
          </span>
        </div>

        {/* Sân khấu 3D Perspective */}
        <div
          style={{
            position: 'absolute',
            top: 70,
            left: 0,
            right: 0,
            height: 800,
            perspective: 2200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 520,
              height: 520,
              transformStyle: 'preserve-3d',
              transform: `rotateX(${52 - currentExplode * 4}deg) rotateZ(${-30 + orbitDrift}deg) scale(0.92)`,
            }}
          >
            {/* Đế bóng đổ phản chiếu tiếp xúc (Contact Shadow) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 50,
                backgroundColor: 'rgba(0,0,0,0.85)',
                filter: `blur(${20 + currentExplode * 25}px)`,
                opacity: 0.7 - currentExplode * 0.2,
                transform: 'translateZ(-50px)',
              }}
            />

            {/* 5 Lớp linh kiện bung dọc theo trục Z với texture & đồ họa riêng biệt */}
            {layers.map((ly: any, idx: number) => {
              const zDistance = ly.z * currentExplode;
              const isChip = idx === 2;
              const isCooling = idx === 1;
              const isShield = idx === 0;
              const isPCB = idx === 3;

              return (
                <div
                  key={ly.id}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    transform: `translateZ(${zDistance}px)`,
                    borderRadius: 36,
                    border: `2px solid ${isChip ? '#00f5d4' : isCooling ? '#f59e0b' : theme.accent}`,
                    backgroundColor: isCooling
                      ? 'rgba(180, 83, 9, 0.45)'
                      : isPCB
                      ? 'rgba(15, 35, 45, 0.85)'
                      : 'rgba(21, 30, 40, 0.9)',
                    boxShadow: isChip
                      ? `0 0 35px ${theme.accentGlow}, 0 20px 40px rgba(0,0,0,0.8)`
                      : `0 15px 35px rgba(0,0,0,0.7)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {/* Nội dung đồ họa riêng từng lớp */}
                  {isShield && (
                    <svg width="100%" height="100%" style={{ opacity: 0.65 }}>
                      <defs>
                        <pattern id="hex-pattern" width="28" height="48" patternUnits="userSpaceOnUse">
                          <path
                            d="M 14 0 L 28 8 L 28 24 L 14 32 L 0 24 L 0 8 Z M 14 32 L 28 40 L 28 56 L 14 64 L 0 56 L 0 40 Z"
                            stroke="#38bdf8"
                            strokeWidth="1.5"
                            fill="none"
                          />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#hex-pattern)" />
                    </svg>
                  )}

                  {isCooling && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 12,
                        borderRadius: 24,
                        background: 'linear-gradient(135deg, rgba(217,119,6,0.3) 0%, rgba(180,83,9,0.5) 100%)',
                        border: '1px solid #f59e0b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg width="80%" height="80%" viewBox="0 0 200 200" style={{ opacity: 0.85 }}>
                        <path
                          d="M 20 40 Q 100 20 180 40 M 20 100 Q 100 80 180 100 M 20 160 Q 100 140 180 160"
                          stroke="#fbbf24"
                          strokeWidth="6"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  )}

                  {isChip && (
                    <div style={{ position: 'relative', width: '80%', height: '80%' }}>
                      <Img
                        src={staticFile(script.packshot || 'packshot/device-core.png')}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          filter: 'drop-shadow(0 0 20px rgba(0, 245, 212, 0.45))',
                        }}
                      />
                    </div>
                  )}

                  {isPCB && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 12,
                        borderRadius: 24,
                        border: '1px solid rgba(56, 189, 248, 0.4)',
                      }}
                    >
                      <svg width="100%" height="100%" viewBox="0 0 300 300" style={{ opacity: 0.7 }}>
                        <line x1="30" y1="30" x2="120" y2="30" stroke="#f59e0b" strokeWidth="2" />
                        <line x1="120" y1="30" x2="160" y2="70" stroke="#f59e0b" strokeWidth="2" />
                        <line x1="160" y1="70" x2="270" y2="70" stroke="#f59e0b" strokeWidth="2" />
                        <line x1="30" y1="270" x2="150" y2="270" stroke="#38bdf8" strokeWidth="2" />
                        <circle cx="270" cy="70" r="5" fill="#f59e0b" />
                        <circle cx="150" cy="270" r="5" fill="#38bdf8" />
                      </svg>
                    </div>
                  )}

                  {/* Nhãn định danh lớp linh kiện góc trên */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 18,
                      left: 18,
                      padding: '6px 14px',
                      borderRadius: 6,
                      backgroundColor: 'rgba(10, 16, 24, 0.85)',
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 18,
                      fontWeight: 700,
                      color: isChip ? '#00f5d4' : isCooling ? '#fbbf24' : '#ffffff',
                      border: `1px solid ${isChip ? '#00f5d4' : isCooling ? '#fbbf24' : theme.accent}`,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    }}
                  >
                    LAYER 0{idx + 1}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Danh sách nhãn chú thích linh kiện đáy (Callouts) — hiện ngay khi bung */}
        <div
          style={{
            position: 'absolute',
            bottom: 15,
            left: 20,
            right: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            opacity: interpolate(currentExplode, [0.1, 0.6], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 20,
              fontWeight: 700,
              color: theme.accent,
              letterSpacing: '0.08em',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: theme.accent,
                boxShadow: `0 0 8px ${theme.accent}`,
              }}
            />
            <span>5 MODULAR HARDWARE ARCHITECTURE LAYERS</span>
          </div>

          {layers.slice(0, 3).map((ly: any, i: number) => (
            <div
              key={ly.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '12px 20px',
                backgroundColor: theme.surface,
                border: `1px solid ${i === 2 ? '#00f5d4' : theme.border}`,
                borderRadius: 12,
                boxShadow: `0 6px 20px ${theme.shadow}`,
              }}
            >
              <span
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 24,
                  fontWeight: 800,
                  color: i === 2 ? '#00f5d4' : theme.accent,
                  textShadow: `0 0 10px ${i === 2 ? '#00f5d4' : theme.accentGlow}`,
                }}
              >
                0{i + 1}
              </span>
              <span
                style={{
                  fontFamily: 'Be Vietnam Pro, sans-serif',
                  fontSize: 26,
                  fontWeight: 600,
                  color: '#ffffff',
                }}
              >
                {ly.label}
              </span>
            </div>
          ))}
        </div>
      </SafeZone>
    </AbsoluteFill>
  );
};
