import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FrameBorder, Grain, Vignette } from "./components/Grain";
import { Hook } from "./scenes/Hook";
import { Reveal } from "./scenes/Reveal";
import { Demo } from "./scenes/Demo";
import { Taste } from "./scenes/Taste";
import { CTA } from "./scenes/CTA";
import { C } from "./theme";
import { useFonts } from "./useFonts";
import { interpolate } from "remotion";
import { clamp } from "./lib";

const flashes = [
  { at: 75, color: "255,242,216" },
  { at: 210, color: "255,242,216" },
  { at: 360, color: "255,217,138" },
  { at: 480, color: "255,242,216" },
];

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {flashes.map((f, i) => {
        const o = interpolate(frame, [f.at - 1, f.at, f.at + 1, f.at + 5], [0, 0.72, 0.35, 0], clamp);
        return (
          <AbsoluteFill
            key={i}
            style={{
              background: `rgb(${f.color})`,
              opacity: o,
              zIndex: 40,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </>
  );
};

export const Video: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Sequence from={0} durationInFrames={75}>
        <Hook />
      </Sequence>
      <Sequence from={75} durationInFrames={135}>
        <Reveal />
      </Sequence>
      <Sequence from={210} durationInFrames={150}>
        <Demo />
      </Sequence>
      <Sequence from={360} durationInFrames={120}>
        <Taste />
      </Sequence>
      <Sequence from={480} durationInFrames={120}>
        <CTA />
      </Sequence>

      <Audio src={staticFile("audio/mix.wav")} />

      <Flash />
      <Grain />
      <Vignette strength={0.62} />
      <FrameBorder />
    </AbsoluteFill>
  );
};
