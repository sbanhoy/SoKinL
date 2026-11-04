import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const MainComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#160E09', overflow: 'hidden' }}>
      {/* Scene 1 (0.0s - 2.2s): 7 giờ sáng. Mắt còn díu? -> BẬT NẮP! */}
      <Sequence from={0} durationInFrames={132}>
        <SceneWakeUp frame={frame} fps={fps} />
      </Sequence>

      {/* Scene 2 (2.2s - 5.2s): Sữa sánh đặc. NGỌT ĐẬM ĐẦU LƯỠI. */}
      <Sequence from={132} durationInFrames={180}>
        <SceneMacroPour frame={frame - 132} fps={fps} />
      </Sequence>

      {/* Scene 3 (5.2s - 8.2s): Pha ly cà phê sữa đá. KHUẤY ĐỀU. TỈNH LIỀN. */}
      <Sequence from={312} durationInFrames={180}>
        <SceneIcedCoffee frame={frame - 312} fps={fps} />
      </Sequence>

      {/* Scene 4 (8.2s - 11.2s): Bánh mì Sài Gòn nóng giòn. CHẤM ĐẪM. DÍNH NGAY. */}
      <Sequence from={492} durationInFrames={180}>
        <SceneBanhMiDip frame={frame - 492} fps={fps} />
      </Sequence>

      {/* Scene 5 (11.2s - 12.8s): Stomp Cuts (ĐẬM VỊ. / SÁNH MỊN. / LÊN DÂY CÓT!) */}
      <Sequence from={672} durationInFrames={96}>
        <SceneStompCuts frame={frame - 672} fps={fps} />
      </Sequence>

      {/* Scene 6 (12.8s - 15.0s): SỮA ĐẶC ÔNG THỌ - Vị ngọt đánh thức ngày mới. */}
      <Sequence from={768} durationInFrames={132}>
        <SceneHeroPackshot frame={frame - 768} fps={fps} />
      </Sequence>
    </AbsoluteFill>
  );
};

const SceneWakeUp: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  if (frame < 84) {
    const enter = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
    return (
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle, #2A1C14 0%, #0C0705 100%)',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: 'Georgia, serif',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: 68,
            color: '#FFC229',
            transform: `translateY(${(1 - enter) * 50}px)`,
          }}
        >
          7 giờ sáng.
        </div>
        {frame >= 36 && (
          <div
            style={{
              fontFamily: '"Avenir Next", sans-serif',
              fontWeight: 900,
              fontSize: 112,
              color: '#FCF7ED',
              marginTop: 24,
            }}
          >
            MẮT CÒN DÍU?
          </div>
        )}
      </AbsoluteFill>
    );
  }
  const punch = spring({ frame: frame - 84, fps, config: { damping: 9, stiffness: 220 } });
  const scale = interpolate(punch, [0, 1], [0.4, 1.08]);
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle, #FFD75F 0%, #C41E24 60%, #5F0C10 100%)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div style={{ transform: `scale(${scale})`, textAlign: 'center' }}>
        <div
          style={{
            fontFamily: '"Avenir Next", sans-serif',
            fontWeight: 900,
            fontSize: 168,
            color: '#FCF7ED',
          }}
        >
          BẬT NẮP!
        </div>
        <div
          style={{
            fontFamily: 'Georgia, serif',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: 56,
            color: '#FFC229',
          }}
        >
          Khui dòng sữa sánh đặc
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneMacroPour: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const enter = spring({ frame, fps, config: { damping: 11, stiffness: 150 } });
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle, #FFF8E8 0%, #F8E0AC 60%, #DEA552 100%)',
        padding: 72,
        justifyContent: 'center',
      }}
    >
      <div style={{ transform: `translateY(${(1 - enter) * 60}px)` }}>
        <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: 64, color: '#C71C24' }}>
          Sữa sánh đặc.
        </div>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 118, color: '#1C0F08', lineHeight: 1.02 }}>
          NGỌT ĐẬM
        </div>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 118, color: '#C71C24', lineHeight: 1.02 }}>
          ĐẦU LƯỠI.
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneIcedCoffee: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const enter = spring({ frame, fps, config: { damping: 11, stiffness: 160 } });
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle, #D78430 0%, #582610 55%, #160B06 100%)',
        paddingTop: 180,
        alignItems: 'center',
      }}
    >
      <div style={{ transform: `translateY(${(1 - enter) * -50}px)`, textAlign: 'center' }}>
        <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: 62, color: '#FFC229' }}>
          Pha ly cà phê sữa đá.
        </div>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 124, color: '#FCF7ED', lineHeight: 1.02 }}>
          KHUẤY ĐỀU.
        </div>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 128, color: '#FFC229', lineHeight: 1.02 }}>
          TỈNH LIỀN.
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneBanhMiDip: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const enter = spring({ frame, fps, config: { damping: 11, stiffness: 165 } });
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle, #FFD466 0%, #C62026 55%, #700E12 100%)',
        paddingTop: 180,
        alignItems: 'center',
      }}
    >
      <div style={{ transform: `translateY(${(1 - enter) * -50}px)`, textAlign: 'center' }}>
        <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: 60, color: '#FFC229' }}>
          Bánh mì Sài Gòn nóng giòn.
        </div>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 126, color: '#FCF7ED', lineHeight: 1.02 }}>
          CHẤM ĐẪM.
        </div>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 126, color: '#FFC229', lineHeight: 1.02 }}>
          DÍNH NGAY.
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneStompCuts: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const subCut = Math.floor(frame / 32);
  const localFrame = frame % 32;
  const stomp = spring({ frame: localFrame, fps, config: { damping: 9, stiffness: 240 } });
  const scale = interpolate(stomp, [0, 1], [0.65, 1]);

  const configs = [
    { bg: '#FAF5EC', title: 'ĐẬM VỊ.', sub: 'Không pha lẫn.', tCol: '#C71C24', sCol: '#1C0F08' },
    { bg: '#1C0E08', title: 'SÁNH MỊN.', sub: 'Chuẩn vị từ 1976.', tCol: '#FFC229', sCol: '#FCF7ED' },
    { bg: '#B6161C', title: 'LÊN DÂY CÓT!', sub: 'Sẵn sàng cho ngày mới.', tCol: '#FCF7ED', sCol: '#FFC229' },
  ];
  const cur = configs[Math.min(2, subCut)];

  return (
    <AbsoluteFill style={{ backgroundColor: cur.bg, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ transform: `scale(${scale})`, textAlign: 'center' }}>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 152, color: cur.tCol }}>
          {cur.title}
        </div>
        <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: 62, color: cur.sCol }}>
          {cur.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneHeroPackshot: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const enter = spring({ frame, fps, config: { damping: 11, stiffness: 180 } });
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle, #FFECA5 0%, #CA2026 55%, #300C0A 100%)',
        paddingTop: 210,
        alignItems: 'center',
      }}
    >
      <div style={{ transform: `translateY(${(1 - enter) * -55}px)`, textAlign: 'center' }}>
        <div style={{ fontFamily: '"Avenir Next", sans-serif', fontWeight: 900, fontSize: 102, color: '#FCF7ED' }}>
          SỮA ĐẶC ÔNG THỌ
        </div>
        <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: 58, color: '#FFC229', marginTop: 12 }}>
          Vị ngọt đánh thức ngày mới.
        </div>
      </div>
    </AbsoluteFill>
  );
};
