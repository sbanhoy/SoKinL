import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";

export const Stock: React.FC<{
  src: string;
  from?: number;
  duration: number;
  scale?: number;
  position?: string;
  filter?: string;
  style?: React.CSSProperties;
}> = ({ src, from = 0, duration, scale = 1, position = "center", filter, style }) => {
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          transformOrigin: "50% 50%",
        }}
      >
        <OffthreadVideo
          src={staticFile(src)}
          trimBefore={from}
          durationInFrames={duration}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: position,
            filter,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
