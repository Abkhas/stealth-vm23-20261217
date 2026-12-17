// Mask rules: the whole game in one place. A mask fools the guards
// who salute it, is challenged by the rest, and is recognised
// fastest by its real owner. Lamplight frays it; a frayed mask is
// challenged by everyone.

import { ACTS } from "./campaign.js";

// Detection added per second in a guard's cone, by relationship.
// Saluted: you are staff, barely glanced at. Challenged: a stranger
// in the wrong uniform. Owner: she is looking at her own face.
export function suspicionRate(mask, gap, act) {
  const a = ACTS[act];
  if (gap.ownerPresent && gap.salutes === mask) {
    return 100 / a.recognize; // owner recognises her own mask
  }
  if (gap.salutes === mask) return 6;
  return 26;
}

// Seconds a mask survives under this gap's lamp before it frays.
export function fraySeconds(gap, act) {
  return ACTS[act].fray / (gap.lamp * ACTS[act].lamp);
}

// Peak detection for crossing one gap wearing `mask`, assuming you
// enter at `entry` detection and the crowd covers you a little.
export function crossGap(mask, gap, act, entry = 0) {
  const crowdCover = gap.crowd * 1.6;
  const rate = Math.max(0, suspicionRate(mask, gap, act) - crowdCover);
  const frayed = gap.seconds > fraySeconds(gap, act);
  const peak = entry + rate * gap.seconds + (frayed ? 34 : 0);
  return { peak: Math.min(100, peak), frayed };
}

export const NEAR_MISS = 70; // 70-99% peak: near miss, medal kept
export const CAUGHT = 100; // 100%: named, jewel lost

export function gradeFor(peak) {
  if (peak >= CAUGHT) return { grade: "NAMED", medals: 0 };
  if (peak >= NEAR_MISS) return { grade: "NEAR MISS", medals: 2 };
  return { grade: "UNSEEN", medals: 3 };
}
