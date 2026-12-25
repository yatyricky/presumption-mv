/**
 * Parses standard LRC dynamic lyrics text into sorted timed entries.
 * Ignores metadata tags ([ti:], [ar:], [al:], [by:], [offset:]) and empty credits.
 */
export function parseLrc(rawText) {
  if (!rawText) return [];

  const lines = rawText.split(/\r?\n/);
  const result = [];
  let offsetMs = 0;

  const metaRegex = /^\[(ti|ar|al|by|offset):(.*)\]$/i;
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const metaMatch = trimmed.match(metaRegex);
    if (metaMatch) {
      if (metaMatch[1].toLowerCase() === 'offset') {
        const parsed = Number.parseFloat(metaMatch[2]);
        if (Number.isFinite(parsed)) offsetMs = parsed;
      }
      continue;
    }

    const times = [];
    let lastIndex = 0;
    let match;
    timeTagRegex.lastIndex = 0;
    while ((match = timeTagRegex.exec(trimmed)) !== null) {
      const minutes = Number.parseInt(match[1], 10);
      const seconds = Number.parseInt(match[2], 10);
      const fracStr = match[3] || '0';
      const frac =
        fracStr.length === 3
          ? Number.parseInt(fracStr, 10) / 1000
          : fracStr.length === 2
            ? Number.parseInt(fracStr, 10) / 100
            : Number.parseInt(fracStr, 10) / 10;
      times.push(minutes * 60 + seconds + frac);
      lastIndex = timeTagRegex.lastIndex;
    }

    if (times.length === 0) continue;

    const text = trimmed.slice(lastIndex).trim();
    if (!text) continue;
    if (/^(作词|作曲|编曲|制作人)\s*[:：]\s*$/.test(text)) continue;

    for (const t of times) {
      result.push({
        time: Math.max(0, t + offsetMs / 1000),
        text,
      });
    }
  }

  result.sort((a, b) => a.time - b.time);
  return result;
}

/**
 * Computes a sensible visual end time for a lyric line so it clears cleanly
 * before instrumental breaks or long silent gaps instead of lingering on screen.
 */
function getLineEndTime(current, next, options = {}) {
  const gaps = options.instrumentalGaps || [];
  const lineCaps = options.lineCaps || [];
  const defaultMaxDur = options.defaultMaxDur ?? 5.2;
  const defaultGapThreshold = options.defaultGapThreshold ?? 7.5;

  let endTime = next ? next.time : current.time + 2.6;

  for (const [gapStart] of gaps) {
    if (current.time < gapStart && endTime > gapStart) {
      endTime = Math.min(endTime, gapStart);
    }
  }

  let matchedCap = false;
  for (const cap of lineCaps) {
    if (current.text !== cap.match) continue;
    if (cap.minGap && (!next || next.time - current.time <= cap.minGap)) continue;
    const dur = !next && cap.finalMaxDur !== undefined ? cap.finalMaxDur : cap.maxDur;
    if (dur !== undefined) {
      endTime = Math.min(endTime, current.time + dur);
      matchedCap = true;
      break;
    }
  }

  if (!matchedCap) {
    if (!next) {
      endTime = Math.min(endTime, current.time + 2.6);
    } else if (next.time - current.time > defaultGapThreshold) {
      endTime = Math.min(endTime, current.time + defaultMaxDur);
    }
  }

  return Math.max(current.time + 0.25, endTime);
}

/**
 * Returns the active lyric line, next line, index, normalized line progress, and fade factor.
 */
export function getActiveLyric(lines, currentTime, options = {}) {
  if (!lines || lines.length === 0) {
    return { index: -1, current: null, next: null, prev: null, progress: 0, fade: 0 };
  }

  const gaps = options.instrumentalGaps || [];
  const fadeOutSec = options.fadeOutSec ?? 0.28;

  let activeIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (currentTime >= lines[i].time) {
      activeIndex = i;
    } else {
      break;
    }
  }

  if (activeIndex === -1) {
    return {
      index: -1,
      current: null,
      next: lines[0],
      prev: null,
      progress: 0,
      fade: 0,
    };
  }

  const current = lines[activeIndex];
  const next = activeIndex + 1 < lines.length ? lines[activeIndex + 1] : null;
  const prev = activeIndex > 0 ? lines[activeIndex - 1] : null;

  const inBlackout = gaps.some(([start, end]) => currentTime >= start && currentTime < end);
  const endTime = getLineEndTime(current, next, options);

  if (inBlackout || currentTime >= endTime) {
    return {
      index: -1,
      current: null,
      next,
      prev: current,
      progress: 1,
      fade: 0,
    };
  }

  const span = Math.max(0.25, endTime - current.time);
  const progress = Math.min(1, Math.max(0, (currentTime - current.time) / span));
  const remaining = endTime - currentTime;
  const fade = remaining < fadeOutSec ? Math.max(0, remaining / fadeOutSec) : 1;

  return { index: activeIndex, current, next, prev, progress, fade };
}
