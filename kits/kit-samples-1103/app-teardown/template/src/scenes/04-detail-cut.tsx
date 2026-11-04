import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from 'remotion';
import { getTheme } from '../theme';
import { SafeZone } from '../components/SafeZone';

export const DetailCut: React.FC<{ script: any }> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getTheme(script.style);

  // Phân chia 2 macro cut nhanh:
  // Cut A: 0 -> 37f (Chi tiết 1: Cổng kết nối siêu dẫn)
  // Cut B: 38 -> 75f (Chi tiết 2: Khung vỏ hợp kim nhôm CNC)
  const isCutB = frame >= 38;
  const localFrame = isCutB ? frame - 38 : frame;

  // Zoom punch tác động lên ảnh bên trong viewport, KHÔNG phóng đại khung ngoài
  const zoomPunch = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const imgScale = interpolate(zoomPunch, [0, 1], [1.35, 1.05]);

  // Vệt quét tia laser Scan Bracket Sweep
  const scanY = interpolate(localFrame, [4, 34], [-20, 220], { extrapolateRight: 'clamp' });

  const detailInfo = isCutB
    ? {
        step: 'DETAIL 02 / 02',
        title: 'VẬT LIỆU VỎ KHUNG CNC',
        desc: 'Nhôm hàng không Series 7000 Anodized',
        tag: 'DUNG SAI: ±0.005mm',
        focus: 'SURFACE ANODIZATION',
      }
    : {
        step: 'DETAIL 01 / 02',
        title: 'GIAO DIỆN SIÊU DẪN',
        desc: 'Chân tiếp xúc PCIe 5.0 mạ vàng 24K',
        tag: 'BĂNG THÔNG: 128 GB/s',
        focus: 'GOLD PLATED CONTACTS',
      };

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, overflow: 'hidden' }}>
      <SafeZone>
        {/* Background Lưới kỹ thuật */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
            opacity: 0.8,
          }}
        />

        {/* Quầng sáng hỗ trợ tương phản */}
        <div
          style={{
            position: 'absolute',
            top: '45%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 750,
            height: 750,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${theme.accentGlow} 0%, rgba(56,189,248,0.2) 40%, transparent 70%)`,
            filter: 'blur(36px)',
            opacity: 0.85,
          }}
        />

        {/* Header chỉ báo Macro Inspection trong Safe Zone */}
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
          <span>[04] HARDWARE MACRO INSPECTION</span>
          <span style={{ color: '#00f5d4' }}>{detailInfo.step}</span>
        </div>

        {/* KHUNG NGẮM MACRO PHÓNG ĐẠI (Được giới hạn cố định trong Safe Zone) */}
        <div
          style={{
            position: 'absolute',
            top: 70,
            left: 20,
            right: 20,
            height: 860,
            borderRadius: 28,
            overflow: 'hidden',
            border: `2px solid ${theme.accent}`,
            backgroundColor: theme.surface,
            boxShadow: `0 25px 60px ${theme.shadow}, 0 0 30px ${theme.accentGlow}`,
          }}
        >
          {/* Ảnh Packshot zoom cận cảnh bên trong khung đã khóa bounds */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${imgScale})`,
            }}
          >
            <Img
              src={staticFile(script.packshot || 'packshot/device-core.png')}
              style={{
                width: '160%',
                height: '160%',
                objectFit: 'contain',
                transform: isCutB ? 'translate(-15%, -15%)' : 'translate(10%, 10%)',
                filter: 'contrast(125%) drop-shadow(0 20px 40px rgba(0,0,0,0.9))',
              }}
            />
          </div>

          {/* Tia quét laser Scan Bracket Sweep với quầng sáng cyan rực rỡ */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${scanY}%`,
              height: 4,
              backgroundColor: '#00f5d4',
              boxShadow: '0 0 25px #00f5d4, 0 0 50px #00f5d4',
              pointerEvents: 'none',
            }}
          />

          {/* Bracket góc ngắm kỹ thuật */}
          <div
            style={{
              position: 'absolute',
              top: 20,
              left: 20,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 20,
              fontWeight: 700,
              color: '#00f5d4',
              backgroundColor: 'rgba(10, 16, 24, 0.85)',
              border: '1px solid #00f5d4',
              padding: '6px 14px',
              borderRadius: 8,
              boxShadow: '0 0 15px rgba(0, 245, 212, 0.4)',
            }}
          >
            FOCUS: {detailInfo.focus}
          </div>
        </div>

        {/* CARD THÔNG SỐ CHI TIẾT ĐÁY */}
        <div
          style={{
            position: 'absolute',
            bottom: 15,
            left: 20,
            right: 20,
            padding: '24px 28px',
            borderRadius: 18,
            backgroundColor: theme.surface,
            border: `1.5px solid ${theme.accent}`,
            boxShadow: `0 12px 35px ${theme.shadow}, 0 0 25px ${theme.accentGlow}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 22,
                fontWeight: 800,
                color: theme.accent,
                letterSpacing: '0.08em',
              }}
            >
              {detailInfo.title}
            </span>
            <div
              style={{
                padding: '4px 12px',
                borderRadius: 6,
                backgroundColor: 'rgba(0, 245, 212, 0.15)',
                border: '1px solid #00f5d4',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 18,
                fontWeight: 700,
                color: '#00f5d4',
              }}
            >
              {detailInfo.tag}
            </div>
          </div>

          <div
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 34,
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.2,
              textShadow: '0 2px 4px rgba(0,0,0,0.8)',
            }}
          >
            {detailInfo.desc}
          </div>
        </div>
      </SafeZone>
    </AbsoluteFill>
  );
};
