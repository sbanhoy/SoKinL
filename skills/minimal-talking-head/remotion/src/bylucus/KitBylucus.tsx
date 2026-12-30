// KitBylucus.tsx: 5 style bylucus 01, 03, 05, 06, 07 nối vào minimal (30/12/2026). Hình: bản chốt premium50 22/12.
// Dùng trong video: <DroneMapCanh .../> đặt trong <Sequence>. Luật dùng: skill_knowledge/hieu-ung/kit-bylucus.md.
import React from "react";
import { Composition } from "remotion";
import { datMauNhan } from "./kit/he-thong";
import { NguonCtx } from "./kit/dot1-chung";
import type { Chung } from "./kit/chung";
import { DroneMap, DRONE_MAP_DURATION, DRONE_MAP_MAU } from "./kit/DroneMap";
import { BeforeAfter, BEFORE_AFTER_DURATION, BEFORE_AFTER_MAU } from "./kit/BeforeAfter";
import { Teardown, TEARDOWN_DURATION, TEARDOWN_MAU } from "./kit/Teardown";
import { Blueprint, BLUEPRINT_DURATION, BLUEPRINT_MAU } from "./kit/Blueprint";
import { DroneHud, DRONE_HUD_DURATION, DRONE_HUD_MAU } from "./kit/DroneHud";

const boc = <P extends Chung>(C: React.FC<P>): React.FC<P> => (p) => {
  datMauNhan(p.mauNhan ?? "#D4552A");
  return <NguonCtx.Provider value={p.aroll}><C {...p} /></NguonCtx.Provider>;
};
export const DroneMapCanh = boc(DroneMap);
export const BeforeAfterCanh = boc(BeforeAfter);
export const TeardownCanh = boc(Teardown);
export const BlueprintCanh = boc(Blueprint);
export const DroneHudCanh = boc(DroneHud);

const K = { fps: 30, width: 1080, height: 1920 } as const;
export const KitBylucusCompositions: React.FC = () => (
  <>
    <Composition id="bylucus-drone-map" component={DroneMapCanh} durationInFrames={DRONE_MAP_DURATION} {...K} defaultProps={DRONE_MAP_MAU} />
    <Composition id="bylucus-before-after" component={BeforeAfterCanh} durationInFrames={BEFORE_AFTER_DURATION} {...K} defaultProps={BEFORE_AFTER_MAU} />
    <Composition id="bylucus-teardown" component={TeardownCanh} durationInFrames={TEARDOWN_DURATION} {...K} defaultProps={TEARDOWN_MAU} />
    <Composition id="bylucus-blueprint" component={BlueprintCanh} durationInFrames={BLUEPRINT_DURATION} {...K} defaultProps={BLUEPRINT_MAU} />
    <Composition id="bylucus-drone-hud" component={DroneHudCanh} durationInFrames={DRONE_HUD_DURATION} {...K} defaultProps={DRONE_HUD_MAU} />
  </>
);
