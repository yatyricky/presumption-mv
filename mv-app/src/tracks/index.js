import { OLD_SCAR_TRACK } from './02-old-scar.js';
import { HARD_CURRENCY_TRACK } from './03-hard-currency.js';
import { OVERFITTING_TRACK } from './05-overfitting.js';
import { BUSUANZI_TRACK } from './06-busuanzi.js';
import { ERISED_TRACK } from './07-erised.js';
import { ANSWER_TRACK } from './08-answer.js';

export const TRACKS = [OLD_SCAR_TRACK, HARD_CURRENCY_TRACK, OVERFITTING_TRACK, BUSUANZI_TRACK, ERISED_TRACK, ANSWER_TRACK];
export const DEFAULT_TRACK_ID = '05-overfitting';

export function getTrackById(id) {
  return TRACKS.find((t) => t.id === id) || TRACKS.find((t) => t.id === DEFAULT_TRACK_ID) || TRACKS[0];
}

export function getActiveTrack() {
  if (typeof window === 'undefined') return getTrackById(DEFAULT_TRACK_ID);
  const params = new URLSearchParams(window.location.search);
  const id = params.get('track') || DEFAULT_TRACK_ID;
  return getTrackById(id);
}
