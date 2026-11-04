import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface OutroCtaProps {
    badge?: string;
    question?: string;
    chipCta?: string;
    brandName?: string;
    brandTagline?: string;
    url?: string;
}
export declare const defaultProps: OutroCtaProps;
export declare function renderOutroCta(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: OutroCtaProps): import("@hypit/composition").VisualTrack;
