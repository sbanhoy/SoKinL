import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface FlowStepsProps {
    badge?: string;
    title?: string;
    s1Title?: string;
    s1Desc?: string;
    s2Title?: string;
    s2Desc?: string;
    s3Title?: string;
    s3Desc?: string;
    s4Title?: string;
    s4Desc?: string;
}
export declare const defaultProps: FlowStepsProps;
export declare function renderFlowSteps(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: FlowStepsProps): import("@hypit/composition").VisualTrack;
