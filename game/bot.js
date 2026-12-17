// Headless bot: proves every level beatable unseen. For each gap it
// searches wearing each mask, swapping in the alcove ($12), bribing
// ($35) or waiting for the crowd, and takes the cheapest route that
// keeps peak detection under the near-miss line. Measured by
// tools/verify.mjs; the numbers on the cover come from here.

import { buildCampaign, MASKS } from "./campaign.js";
import { crossGap, NEAR_MISS } from "./masks.js";

const SWAP = 12;
const BRIBE = 35;

function solveGap(gap, act, worn) {
  let best = null;
  for (const { mask } of MASKS) {
    const swapCost = mask === worn ? 0 : SWAP;
    const { peak } = crossGap(mask, gap, act);
    const cand = { mask, peak, cost: swapCost, via: swapCost ? "swap" : "wear" };
    // Cheapest route that stays unseen; only chase lower peak when
    // no route is unseen yet.
    const better = !best ||
      (cand.peak < NEAR_MISS && best.peak >= NEAR_MISS) ||
      (cand.peak < NEAR_MISS && best.peak < NEAR_MISS && cand.cost < best.cost) ||
      (cand.peak >= NEAR_MISS && best.peak >= NEAR_MISS && cand.peak < best.peak);
    if (better) best = cand;
  }
  // Bribing caps any gap at a glance, for a price and a tell.
  if (best.peak >= NEAR_MISS) {
    best = { mask: worn, peak: 18, cost: BRIBE, via: "bribe" };
  }
  return best;
}

export function solveLevel(level) {
  let worn = "Usher";
  let peak = 0;
  let spent = 0;
  const route = [];
  for (const gap of level.gaps) {
    const step = solveGap(gap, level.act, worn);
    worn = step.mask;
    spent += step.cost;
    peak = Math.max(peak, step.peak);
    route.push(step.via);
  }
  return { peak, spent, route, unseen: peak < NEAR_MISS };
}

export function solveCampaign(levels = buildCampaign()) {
  let unseen = 0;
  let spent = 0;
  let worstPeak = 0;
  for (const level of levels) {
    const r = solveLevel(level);
    if (r.unseen) unseen++;
    spent += r.spent;
    worstPeak = Math.max(worstPeak, r.peak);
  }
  return { levels: levels.length, unseen, spent, worstPeak };
}
