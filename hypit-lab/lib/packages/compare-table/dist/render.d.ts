import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface CompareTableProps {
    badge?: string;
    title?: string;
    col1Header?: string;
    col2Header?: string;
    r1Label?: string;
    r1V1?: string;
    r1V2?: string;
    r2Label?: string;
    r2V1?: string;
    r2V2?: string;
    r3Label?: string;
    r3V1?: string;
    r3V2?: string;
}
export declare const defaultProps: CompareTableProps;
export declare function renderCompareTable(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: CompareTableProps): import("@hypit/composition").VisualTrack;
