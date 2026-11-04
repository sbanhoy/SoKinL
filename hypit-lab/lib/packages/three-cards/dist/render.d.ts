import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface ThreeCardsProps {
    badge?: string;
    title?: string;
    sub?: string;
    c1Name?: string;
    c1Chip?: string;
    c1Desc?: string;
    c2Name?: string;
    c2Chip?: string;
    c2Desc?: string;
    c3Name?: string;
    c3Chip?: string;
    c3Desc?: string;
}
export declare const defaultProps: ThreeCardsProps;
export declare function renderThreeCards(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: ThreeCardsProps): import("@hypit/composition").VisualTrack;
