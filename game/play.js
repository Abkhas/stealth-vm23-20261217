// Playable game: WASD/arrows move, Shift hurry, 1-4 swap mask in an
// alcove ($12), Q bribe nearest guard ($35, he tells Odile), E take
// jewel / exit, R retry, T next level. Detection rises by mask
// relationship (masks.js); lamplight frays the worn mask; at 100%
// Captain Odile names you and the jewel is hers.

import { buildCampaign, MASKS, GUARD_KINDS } from "./campaign.js";
import { suspicionRate, gradeFor } from "./masks.js";
import { drawRoom, drawCone, drawFigure, PILLARS, ALCOVES, EXIT, JEWEL } from "./scene.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const levels = buildCampaign();
let levelIdx = 96; // level 97, the cover room
let state;

function setup() {
  const level = levels[levelIdx];
  const guards = level.gaps.map((gap, i) => {
    const kind = GUARD_KINDS.find(k => k.kind === gap.guard);
    return {
      ...gap, kind: gap.guard, cone: kind.cone,
      x: 220 + i * 130, y: i % 2 ? 430 : 210,
      facing: i % 2 ? -1.2 : 1.4, phase: i * 1.7, bribed: 0,
    };
  });
  state = {
    level, guards, x: 90, y: 330, mask: "Captain", fray: 6,
    detection: 0, peak: 0, purse: level.purse, hasJewel: false,
    over: null, told: false, msg: "Wear her mask. She knows your face.",
  };
}

const keys = {};
addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  const n = ["1", "2", "3", "4"].indexOf(e.key);
  if (n >= 0) swapMask(MASKS[n].mask);
  if (e.key.toLowerCase() === "q") bribe();
  if (e.key.toLowerCase() === "r") setup();
  if (e.key.toLowerCase() === "t") { levelIdx = (levelIdx + 1) % levels.length; setup(); }
});
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

function inAlcove() {
  return ALCOVES.some(a => state.x > a.x && state.x < a.x + a.w &&
    state.y > a.y && state.y < a.y + a.h);
}

function swapMask(mask) {
  if (state.over || mask === state.mask) return;
  if (!inAlcove()) { state.msg = "Swap masks in an alcove — not under her eyes."; return; }
  if (state.purse < 12) { state.msg = "No $12 for a spare mask."; return; }
  state.purse -= 12;
  state.mask = mask;
  state.fray = 9;
  state.msg = `Now wearing the ${mask} mask. Fray resets, $12 gone.`;
}

function bribe() {
  if (state.over || state.purse < 35) return;
  const g = state.guards.reduce((a, b) =>
    Math.hypot(a.x - state.x, a.y - state.y) < Math.hypot(b.x - state.x, b.y - state.y) ? a : b);
  state.purse -= 35;
  g.bribed = 6;
  state.told = true;
  state.msg = `${g.kind} looks away 6s — then tells Odile your mask.`;
}

function blocked(x, y) {
  return PILLARS.some(p => Math.hypot(p.x - x, p.y - y) < 34);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.over) step(dt);
  draw();
  requestAnimationFrame(frame);
}

function step(dt) {
  const speed = keys["shift"] ? 230 : 145;
  let dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
  let dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  const nx = Math.max(24, Math.min(1000, state.x + dx / len * speed * dt));
  const ny = Math.max(90, Math.min(616, state.y + dy / len * speed * dt));
  if (!blocked(nx, state.y)) state.x = nx;
  if (!blocked(state.x, ny)) state.y = ny;

  state.fray = Math.max(0, state.fray - dt * (inAlcove() ? 0 : 0.55));
  let seen = 0;
  for (const g of state.guards) {
    g.phase += dt * 0.55;
    g.facing = (g.y < 320 ? 1.4 : -1.2) + Math.sin(g.phase) * 0.85;
    if (g.bribed > 0) { g.bribed -= dt; continue; }
    const dist = Math.hypot(state.x - g.x, state.y - g.y);
    const ang = Math.atan2(state.y - g.y, state.x - g.x);
    let diff = Math.abs(ang - g.facing) % (Math.PI * 2);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    const pillarBlocks = PILLARS.some(p =>
      Math.hypot(p.x - (g.x + state.x) / 2, p.y - (g.y + state.y) / 2) < 40);
    if (dist < g.cone && diff < 0.52 && !pillarBlocks && !inAlcove()) {
      seen = Math.max(seen, suspicionRate(state.mask, g, state.level.act) +
        (state.fray <= 0 ? 30 : 0) + (state.told && g.kind === "Captain" ? 18 : 0));
    }
  }
  state.detection = seen > 0
    ? Math.min(100, state.detection + seen * dt)
    : Math.max(0, state.detection - 14 * dt);
  state.peak = Math.max(state.peak, state.detection);

  if (!state.hasJewel && Math.hypot(state.x - JEWEL.x, state.y - JEWEL.y) < 34) {
    state.hasJewel = true;
    state.msg = `Jewel taken: $${state.level.jewel}. Now the exit, unseen.`;
  }
  if (state.detection >= 100) {
    state.over = `NAMED. Odile knew the ${state.mask} mask. The $${state.level.jewel} jewel is hers. Press R.`;
  } else if (state.hasJewel && state.x > EXIT.x && state.y > EXIT.y && state.y < EXIT.y + EXIT.h) {
    const g = gradeFor(state.peak);
    state.over = `${g.grade} — peak ${state.peak.toFixed(0)}%, ${g.medals} medals, ` +
      `$${state.level.jewel} jewel out. Press T for level ${state.level.id % 160 + 1}.`;
  }
}

function draw() {
  drawRoom(ctx);
  for (const g of state.guards) {
    const owner = g.ownerPresent && g.salutes === state.mask;
    drawCone(ctx, g, g.bribed > 0 ? "rgba(120,200,120,0.30)"
      : owner ? "rgba(220,40,40,0.50)" : "rgba(255,140,0,0.42)");
  }
  // Jewel.
  if (!state.hasJewel) {
    ctx.fillStyle = "#37c8d9";
    ctx.beginPath();
    ctx.moveTo(JEWEL.x, JEWEL.y - 18); ctx.lineTo(JEWEL.x + 14, JEWEL.y);
    ctx.lineTo(JEWEL.x, JEWEL.y + 18); ctx.lineTo(JEWEL.x - 14, JEWEL.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#083b44"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`$${state.level.jewel} jewel`, JEWEL.x, JEWEL.y - 26);
    ctx.textAlign = "left";
  }
  for (const g of state.guards) {
    const mask = MASKS.find(m => m.mask === g.salutes);
    drawFigure(ctx, g.x, g.y, "#263238", mask.colour, g.kind,
      g.bribed > 0 ? `looks away ${g.bribed.toFixed(1)}s`
        : g.ownerPresent && g.salutes === state.mask ? "OWNER — knows her face!"
        : `salutes ${g.salutes}`);
  }
  const worn = MASKS.find(m => m.mask === state.mask);
  drawFigure(ctx, state.x, state.y, "#4a148c", worn.colour, "YOU",
    `${state.mask} mask · fray ${state.fray.toFixed(1)}s`);
  // HUD.
  ctx.fillStyle = "rgba(20,12,8,0.92)"; ctx.fillRect(0, 0, 1024, 58);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 21px sans-serif";
  ctx.fillText(`Level ${state.level.id}/160 · ${state.level.room} · Act ${state.level.act + 1}`, 16, 36);
  ctx.font = "bold 17px sans-serif"; ctx.fillStyle = "#fff";
  ctx.fillText(`purse $${state.purse}   peak ${state.peak.toFixed(0)}%`, 640, 36);
  ctx.fillStyle = "#333"; ctx.fillRect(16, 600, 420, 22);
  ctx.fillStyle = state.detection >= 70 ? "#e53935" : "#fb8c00";
  ctx.fillRect(16, 600, 420 * state.detection / 100, 22);
  ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif";
  ctx.fillText(`detection ${state.detection.toFixed(0)}%  (70% = near miss)`, 24, 616);
  ctx.fillStyle = "rgba(20,12,8,0.88)"; ctx.fillRect(450, 596, 558, 30);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "15px sans-serif";
  ctx.fillText(state.over || state.msg, 462, 616);
}

setup();
requestAnimationFrame(frame);
