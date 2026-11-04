import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { FrameBorder, Grain, Vignette } from "../components/Grain";
import { useFonts } from "../useFonts";
import { Leaks } from "./Leak";
import { HookV2 } from "./HookV2";
import { RevealV2 } from "./RevealV2";
import { DemoV2 } from "./DemoV2";
import { PayoffV2 } from "./PayoffV2";
import { CTAV2 } from "./CTAV2";
import { C } from "../theme";

export const VideoV2: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Sequence from={0} durationInFrames={90}>
        <HookV2 />
      </Sequence>
      <Sequence from={90} durationInFrames={105}>
        <RevealV2 />
      </Sequence>
      <Sequence from={195} durationInFrames={165}>
        <DemoV2 />
      </Sequence>
      <Sequence from={360} durationInFrames={120}>
        <PayoffV2 />
      </Sequence>
      <Sequence from={480} durationInFrames={120}>
        <CTAV2 />
      </Sequence>

      <Audio src={staticFile("audio/v2-mix.wav")} />
      <Leaks />
      <Grain opacity={0.07} />
      <Vignette strength={0.66} />
      <FrameBorder />
    </AbsoluteFill>
  );
};
