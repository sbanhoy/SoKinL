import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface TreeBranchesProps {
    badge?: string;
    rootTitle?: string;
    rootSub?: string;
    b1Title?: string;
    b1Desc?: string;
    b2Title?: string;
    b2Desc?: string;
    b3Title?: string;
    b3Desc?: string;
    bottomNote?: string;
}
export declare const defaultProps: TreeBranchesProps;
export declare function renderTreeBranches(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: TreeBranchesProps): import("@hypit/composition").VisualTrack;
