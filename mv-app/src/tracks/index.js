import { HARD_CURRENCY_TRACK } from './03-hard-currency.js';
import { ERISED_TRACK } from './06-erised.js';
import { ANSWER_TRACK } from './08-answer.js';

export const TRACKS = [HARD_CURRENCY_TRACK, ERISED_TRACK, ANSWER_TRACK];
export const DEFAULT_TRACK_ID = '08-answer';

export function getTrackById(id) {
  return TRACKS.find((t) => t.id === id) || TRACKS.find((t) => t.id === DEFAULT_TRACK_ID) || TRACKS[0];
}

export function getActiveTrack() {
  if (typeof window === 'undefined') return getTrackById(DEFAULT_TRACK_ID);
  const params = new URLSearchParams(window.location.search);
  const id = params.get('track') || DEFAULT_TRACK_ID;
  return getTrackById(id);
}
