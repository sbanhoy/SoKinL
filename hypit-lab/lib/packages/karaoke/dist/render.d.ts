import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalWindow } from "@hypit/temporal";
export interface WordTiming {
    word: string;
    start: number;
    end: number;
}
export interface KaraokeCue {
    idx: number;
    start: number;
    end: number;
    text: string;
    words: WordTiming[];
}
export interface KaraokeProps {
    cues?: KaraokeCue[];
    cuesJson?: string;
}
export declare const defaultProps: KaraokeProps;
export declare function renderKaraoke(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, userProps?: KaraokeProps): import("@hypit/composition").VisualTrack;
