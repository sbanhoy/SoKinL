import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface VerdictStatProps {
    badge?: string;
    bigWord?: string;
    verdict?: string;
    sub?: string;
    example?: string;
}
export declare const defaultProps: VerdictStatProps;
export declare function renderVerdictStat(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: VerdictStatProps): import("@hypit/composition").VisualTrack;
