import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface BigNumberProps {
    badge?: string;
    title?: string;
    sub?: string;
    targetNum?: string;
    unit?: string;
    tag?: string;
    side6Title?: string;
    side6Val?: string;
    mult?: string;
    side7Title?: string;
    side7Val?: string;
}
export declare const defaultProps: BigNumberProps;
export declare function renderBigNumber(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: BigNumberProps): import("@hypit/composition").VisualTrack;
