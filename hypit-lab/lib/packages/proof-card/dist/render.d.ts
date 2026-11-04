import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface ProofCardProps {
    badge?: string;
    title?: string;
    sub?: string;
    url?: string;
    stampMain?: string;
    stampSub?: string;
    note?: string;
}
export declare const defaultProps: ProofCardProps;
export declare function renderProofCard(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: ProofCardProps): import("@hypit/composition").VisualTrack;
