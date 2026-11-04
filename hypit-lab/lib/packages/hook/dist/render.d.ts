import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface HookProps {
    badge1?: string;
    badge2?: string;
    line1?: string;
    statNumber?: string;
    line2?: string;
    card1Title?: string;
    card1Desc?: string;
    card2Title?: string;
    card2Desc?: string;
}
export declare const defaultProps: HookProps;
export declare function renderHook(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: HookProps): import("@hypit/composition").VisualTrack;
