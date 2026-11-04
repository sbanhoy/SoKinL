import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { VideoV2 } from "./v2/VideoV2";
import { VideoV3 } from "./v3/VideoV3";
import { VideoV4 } from "./v4/VideoV4";

export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Composition
      id="OngTho20"
      component={Video}
      durationInFrames={20 * 30}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="OngTho20V2"
      component={VideoV2}
      durationInFrames={20 * 30}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="OngTho20V3"
      component={VideoV3}
      durationInFrames={20 * 30}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="OngTho20V4"
      component={VideoV4}
      durationInFrames={20 * 30}
      fps={30}
      width={1080}
      height={1920}
    />
    </>
  );
};
