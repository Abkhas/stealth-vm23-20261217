// Verify counts, mask rules and the bot campaign. Run: node tools/verify.mjs
import { buildCampaign, campaignTotals, ACTS, TOOLS } from "../game/campaign.js";
import { crossGap, gradeFor } from "../game/masks.js";
import { solveCampaign } from "../game/bot.js";
import { COVER, COVER_GUARDS } from "../game/guards.js";

let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"} ${name}`); };

const levels = buildCampaign();
const t = campaignTotals(levels);
check("160 levels = 40 rooms x 4 acts", t.levels === 160 && t.rooms * t.acts === 160);
check("480 medals", t.medals === 480);
check("10 wings, 12 guard kinds, 4 masks, 6 tools",
  t.wings === 10 && t.guardKinds === 12 && t.masks === 4 && t.tools === 6);
check("shifts and hides summed positive", t.shifts > 800 && t.hides > 1200);
check("jewels summed", t.jewels > 50000);
check("every level has gaps, guards, a jewel",
  levels.every(l => l.gaps.length >= 3 && l.guards >= 4 && l.jewel >= 240));
check("acts tighten: fray and recognise both fall",
  ACTS[0].fray > ACTS[3].fray && ACTS[0].recognize > ACTS[3].recognize);
check("every tool priced with a loss", TOOLS.every(x => x.price > 0 && x.loss.length > 10));

// Mask logic: saluted is safe, owner is deadly, wrong mask is challenged.
const gap = { guard: "Captain", salutes: "Captain", ownerPresent: true, lamp: 0.8, crowd: 0, seconds: 4 };
check("owner recognises her own mask: caught", crossGap("Captain", gap, 2).peak >= 100);
check("wrong mask challenged but survivable briefly",
  crossGap("Widow", { ...gap, seconds: 2 }, 2).peak < 70);
check("saluted mask, owner absent: a glance",
  crossGap("Captain", { ...gap, ownerPresent: false }, 2).peak < 40);
check("grades: unseen / near miss / named",
  gradeFor(40).grade === "UNSEEN" && gradeFor(86).grade === "NEAR MISS" &&
  gradeFor(100).grade === "NAMED");

const bot = solveCampaign(levels);
check(`bot unseen ${bot.unseen}/${bot.levels}`, bot.unseen === bot.levels);
check(`bot worst peak ${bot.worstPeak.toFixed(0)}% under near-miss`, bot.worstPeak < 70);
check(`bot spent $${bot.spent} across campaign`, bot.spent > 0);

check("cover: level 97, $500 jewel, 86% near miss, 3 priced options",
  COVER.level === 97 && COVER.jewel === 500 && COVER.detection === 86 &&
  COVER.options.length === 3 && COVER_GUARDS.length === 5);

console.log(JSON.stringify({ totals: t, bot }, null, 1));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
