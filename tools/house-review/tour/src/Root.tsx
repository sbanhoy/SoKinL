import React from "react";
import { Composition } from "remotion";
import { Tour } from "./Tour";
import type { TourProps } from "./kieu";
import { FPS, lich } from "./lich";
import mau from "../mau/project.json";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="tour"
    component={Tour}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={lich(mau as unknown as TourProps).tong}
    defaultProps={mau as unknown as TourProps}
    calculateMetadata={({ props }) => ({ durationInFrames: lich(props).tong })}
  />
);
