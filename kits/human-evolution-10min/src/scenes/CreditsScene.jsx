// End card / credits segment — logo SoKinL AI, photo-data source, editor credit, and (for long
// credits segments) a slow roll of Wikimedia authors. CONTRACTS §4.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../theme';
import {FadeUp, MaskLine} from '../components/KineticText';

const uniqueArtists = (assetsList) => {
  const shots = Array.isArray(assetsList) ? assetsList : assetsList?.shots ?? [];
  const seen = new Map();
  for (const entry of shots) {
    const files = Array.isArray(entry?.files) ? entry.files : [entry];
    for (const file of files) {
      const artist = (file?.artist || '').trim();
      if (!artist || /placeholder|unknown|n\/a/i.test(artist)) continue;
      const key = artist.toLowerCase();
      if (!seen.has(key)) seen.set(key, artist);
    }
  }
  return [...seen.values()];
};

export const CreditsScene = ({durationFrames, assetsList}) => {
  const frame = useCurrentFrame();
  const D = Math.max(40, durationFrames || 960);
  const artists = useMemo(() => uniqueArtists(assetsList), [assetsList]);
  const longCredits = D >= 600 && artists.length > 3;

  const at = (fraction) => Math.round(D * fraction);
  const fadeToBlack = interpolate(frame, [D - Math.min(36, Math.round(D * 0.08)), D], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const blockAOutStart = longCredits ? Math.round(D * 0.56) : D + 1;
  const blockAOutEnd = longCredits ? Math.max(blockAOutStart + 1, Math.round(D * 0.62)) : D + 2;
  const blockAOpacity = longCredits
    ? interpolate(frame, [blockAOutStart, blockAOutEnd], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 1;

  const logoIn = at(0.02);
  const logoScale = interpolate(frame, [logoIn, logoIn + 30], [0.982, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const logoOpacity = interpolate(frame, [logoIn, logoIn + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // credits roll (only when the segment is long enough and we have real authors)
  const rollIn = at(0.6);
  const rollP = interpolate(frame, [rollIn, at(0.95)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lineHeight = 46;
  const rollY = 900 - rollP * (artists.length * lineHeight + 900);
  const rollOpacity = interpolate(frame, [rollIn, rollIn + 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: '#050707', opacity: fadeToBlack}}>
      <AbsoluteFill
        style={{
          background: longCredits
            ? 'radial-gradient(70% 70% at 50% 30%, rgba(201,162,39,0.07) 0%, rgba(5,7,7,0) 70%)'
            : 'radial-gradient(62% 72% at 50% 38%, rgba(201,162,39,0.09) 0%, rgba(5,7,7,0) 70%)',
        }}
      />

      {!longCredits ? (
        <AbsoluteFill style={{opacity: blockAOpacity}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 236,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Img
              src={staticFile('brand/logo-dark-bg.png')}
              style={{width: 620, height: 'auto', opacity: logoOpacity, transform: `scale(${logoScale})`}}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 470,
              textAlign: 'center',
            }}
          >
            <FadeUp frame={frame} start={at(0.06)} distance={10}>
              <div
                style={{
                  fontFamily: FONTS.caps,
                  fontWeight: 600,
                  fontSize: 22,
                  letterSpacing: '0.26em',
                  textTransform: 'uppercase',
                  color: COLORS.inkMuted,
                }}
              >
                Một bộ phim tài liệu của SoKinL AI
              </div>
            </FadeUp>

            <FadeUp frame={frame} start={at(0.13)} distance={8}>
              <div
                style={{
                  margin: '34px auto 0',
                  width: 380,
                  height: 1,
                  background:
                    'linear-gradient(90deg, rgba(201,162,39,0), rgba(201,162,39,0.8), rgba(201,162,39,0))',
                }}
              />
            </FadeUp>

            <FadeUp frame={frame} start={at(0.18)} distance={10}>
              <div
                style={{
                  marginTop: 34,
                  fontFamily: FONTS.sans,
                  fontWeight: 400,
                  fontSize: 25,
                  color: COLORS.ink,
                }}
              >
                Nguồn hình ảnh &amp; dữ kiện: Wikimedia Commons, Wikipedia
              </div>
            </FadeUp>

            <FadeUp frame={frame} start={at(0.26)} distance={10}>
              <div
                style={{
                  marginTop: 18,
                  fontFamily: FONTS.sans,
                  fontWeight: 400,
                  fontSize: 21,
                  color: COLORS.inkMuted,
                }}
              >
                Biên tập: editor.kimminso.com
              </div>
            </FadeUp>

            <FadeUp frame={frame} start={at(0.34)} distance={8}>
              <div
                style={{
                  marginTop: 52,
                  fontFamily: FONTS.caps,
                  fontWeight: 600,
                  fontSize: 16,
                  letterSpacing: '0.28em',
                  textTransform: 'uppercase',
                  color: COLORS.inkDim,
                }}
              >
                SoKinL AI · 2026
              </div>
            </FadeUp>
          </div>
        </AbsoluteFill>
      ) : (
        <>
          {/* block A: end plate */}
          <AbsoluteFill style={{opacity: blockAOpacity}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center'}}>
              <Img
                src={staticFile('brand/logo-dark-bg.png')}
                style={{width: 560, height: 'auto', opacity: logoOpacity, transform: `scale(${logoScale})`}}
              />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center'}}>
              <FadeUp frame={frame} start={at(0.05)} distance={10}>
                <div
                  style={{
                    fontFamily: FONTS.caps,
                    fontWeight: 600,
                    fontSize: 21,
                    letterSpacing: '0.26em',
                    textTransform: 'uppercase',
                    color: COLORS.inkMuted,
                  }}
                >
                  Một bộ phim tài liệu của SoKinL AI
                </div>
              </FadeUp>
              <FadeUp frame={frame} start={at(0.1)} distance={10}>
                <div style={{marginTop: 30, fontFamily: FONTS.sans, fontSize: 24, color: COLORS.ink}}>
                  Nguồn hình ảnh &amp; dữ kiện: Wikimedia Commons, Wikipedia
                </div>
              </FadeUp>
              <FadeUp frame={frame} start={at(0.16)} distance={10}>
                <div style={{marginTop: 16, fontFamily: FONTS.sans, fontSize: 20, color: COLORS.inkMuted}}>
                  Biên tập: editor.kimminso.com
                </div>
              </FadeUp>
            </div>
          </AbsoluteFill>

          {/* block B: author roll */}
          <AbsoluteFill style={{opacity: rollOpacity}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '100%', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: rollY}}>
                {artists.map((artist, index) => (
                  <div
                    key={`${artist}-${index}`}
                    style={{
                      textAlign: 'center',
                      height: lineHeight,
                      fontFamily: FONTS.sans,
                      fontWeight: 400,
                      fontSize: 24,
                      color: COLORS.inkMuted,
                    }}
                  >
                    {artist}
                  </div>
                ))}
              </div>
            </div>
            {/* mask on top: solid behind the header band so the roll fades out before it reaches the label */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '100%',
                height: 300,
                background: 'linear-gradient(180deg, #050707 0%, #050707 62%, rgba(5,7,7,0) 100%)',
              }}
            />
            {/* mask at bottom: solid under the sign-off so the roll never collides with it */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: '100%',
                height: 200,
                background: 'linear-gradient(0deg, #050707 0%, #050707 45%, rgba(5,7,7,0) 100%)',
              }}
            />
            {/* header label drawn after the masks so it stays crisp above the fade */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 150,
                textAlign: 'center',
                fontFamily: FONTS.caps,
                fontWeight: 600,
                fontSize: 20,
                letterSpacing: '0.3em',
                textTransform: 'uppercase',
                color: COLORS.amber,
              }}
            >
              Hình ảnh &amp; tư liệu · Wikimedia Commons
            </div>
          </AbsoluteFill>
        </>
      )}

      {/* last-frame sign-off, sits above both blocks */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 74,
          textAlign: 'center',
          opacity: interpolate(frame, [at(0.34), at(0.42)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        <MaskLine
          text="TỪ VƯỢN ĐẾN NGƯỜI"
          frame={frame}
          start={at(0.38)}
          perChar={1.2}
          duration={18}
          style={{
            fontFamily: FONTS.caps,
            fontWeight: 600,
            fontSize: 22,
            letterSpacing: '0.32em',
            color: COLORS.inkDim,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
