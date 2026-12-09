// kitlg/data-refs.ts — registry of large per-episode data referenced by name from the episode JSON (speaker.faceRef / speaker.wordsRef).
// DSH MAY add one import line + one entry per new episode here (face track: one {x,y,c} per absolute frame; words: [{w,t0,t1}] in ms).
// Nothing else in kitlg/ is editable by DSH.
import type {CaptionWord, FacePoint} from './SpeakerFrame';
import faceThu2V3 from './data/thu2-v3/face.json';
import wordsThu2V3 from './data/thu2-v3/transcript.json';

export const FACE_TRACKS: Record<string, FacePoint[]> = {
  'thu2-v3': faceThu2V3 as unknown as FacePoint[],
};
export const TRANSCRIPTS: Record<string, CaptionWord[]> = {
  'thu2-v3': wordsThu2V3 as unknown as CaptionWord[],
};
