import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface BarCompareProps {
    badge?: string;
    title?: string;
    sub?: string;
    label6?: string;
    num6?: string;
    unit?: string;
    note6?: string;
    label7?: string;
    num7?: string;
    note7?: string;
    hlBadge?: string;
    hlTitle?: string;
    hlDesc?: string;
}
export declare const defaultProps: BarCompareProps;
export declare function renderBarCompare(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: BarCompareProps): import("@hypit/composition").VisualTrack;
