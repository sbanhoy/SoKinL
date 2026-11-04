import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface QamGridProps {
    badge?: string;
    title?: string;
    sub?: string;
    nameA?: string;
    badgeA?: string;
    subA?: string;
    nameB?: string;
    badgeB?: string;
    subB?: string;
    boostNum?: string;
    boostTitle?: string;
    boostDesc?: string;
}
export declare const defaultProps: QamGridProps;
export declare function renderQamGrid(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: QamGridProps): import("@hypit/composition").VisualTrack;
