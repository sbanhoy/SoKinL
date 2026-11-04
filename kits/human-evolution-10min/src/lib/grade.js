// Image pre-bake flag: when render scripts bake the cinema grade + resize the Commons images with
// ffmpeg (public/data/images), the browser must NOT apply the CSS filter a second time.
import {GRADE} from '../theme';

let bakedGradeActive = false;

export const setBakedGrade = (value) => {
  bakedGradeActive = Boolean(value);
};

export const isBakedGrade = () => bakedGradeActive;

export const imageFilter = () => (bakedGradeActive ? 'none' : GRADE.cssFilter);
