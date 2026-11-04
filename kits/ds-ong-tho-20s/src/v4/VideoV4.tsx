import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { FrameBorder, Grain, Vignette } from "../components/Grain";
import { useFonts } from "../useFonts";
import { Leaks } from "../v2/Leak";
import { HookV4 } from "./HookV4";
import { RevealV4 } from "./RevealV4";
import { UsesV4 } from "./UsesV4";
import { PayoffV4 } from "./PayoffV4";
import { CTAV4 } from "./CTAV4";
import { C } from "../theme";

export const VideoV4: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Sequence from={0} durationInFrames={120}>
        <HookV4 />
      </Sequence>
      <Sequence from={120} durationInFrames={105}>
        <RevealV4 />
      </Sequence>
      <Sequence from={225} durationInFrames={135}>
        <UsesV4 />
      </Sequence>
      <Sequence from={360} durationInFrames={120}>
        <PayoffV4 />
      </Sequence>
      <Sequence from={480} durationInFrames={120}>
        <CTAV4 />
      </Sequence>

      <Audio src={staticFile("audio/v4-mix.wav")} />
      <Leaks />
      <Grain opacity={0.07} />
      <Vignette strength={0.66} />
      <FrameBorder />
    </AbsoluteFill>
  );
};
