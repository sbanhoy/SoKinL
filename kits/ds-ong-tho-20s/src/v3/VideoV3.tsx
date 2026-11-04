import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { FrameBorder, Grain, Vignette } from "../components/Grain";
import { useFonts } from "../useFonts";
import { Leaks } from "../v2/Leak";
import { HookV2 } from "../v2/HookV2";
import { RevealV3 } from "./RevealV3";
import { DemoV3 } from "./DemoV3";
import { PayoffV3 } from "./PayoffV3";
import { CTAV3 } from "./CTAV3";
import { C } from "../theme";

export const VideoV3: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Sequence from={0} durationInFrames={90}>
        <HookV2 />
      </Sequence>
      <Sequence from={90} durationInFrames={105}>
        <RevealV3 />
      </Sequence>
      <Sequence from={195} durationInFrames={165}>
        <DemoV3 />
      </Sequence>
      <Sequence from={360} durationInFrames={120}>
        <PayoffV3 />
      </Sequence>
      <Sequence from={480} durationInFrames={120}>
        <CTAV3 />
      </Sequence>

      <Audio src={staticFile("audio/v3-mix.wav")} />
      <Leaks />
      <Grain opacity={0.07} />
      <Vignette strength={0.66} />
      <FrameBorder />
    </AbsoluteFill>
  );
};
