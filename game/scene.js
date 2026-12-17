// Canvas scene: the opera room, drawn the same way the screenshots
// show it — marble checker floor, red seat rows, stage curtain,
// pillars and alcoves for cover, guards with filled vision cones.

export const ROOM = { w: 1024, h: 640 };
export const PILLARS = [
  { x: 180, y: 150 }, { x: 180, y: 430 }, { x: 470, y: 150 },
  { x: 470, y: 430 }, { x: 700, y: 290 },
];
export const ALCOVES = [
  { x: 40, y: 520, w: 130, h: 90, label: "ALCOVE · swap masks" },
  { x: 850, y: 40, w: 130, h: 90, label: "ALCOVE · swap masks" },
];
export const EXIT = { x: 950, y: 300, w: 54, h: 110 };
export const JEWEL = { x: 620, y: 120 };

export function drawRoom(ctx, t = 0) {
  // Marble checker floor.
  for (let y = 0; y < 16; y++) for (let x = 0; x < 26; x++) {
    ctx.fillStyle = (x + y) % 2 ? "#e8dcc3" : "#c9b48a";
    ctx.fillRect(x * 40, y * 40, 40, 40);
  }
  // Stage curtain, top.
  ctx.fillStyle = "#7b1420";
  ctx.fillRect(0, 0, ROOM.w, 64);
  ctx.fillStyle = "#991b2a";
  for (let x = 0; x < ROOM.w; x += 36) ctx.fillRect(x, 0, 18, 64);
  ctx.fillStyle = "#f3d27a";
  ctx.fillRect(0, 64, ROOM.w, 5);
  // Seat rows.
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
    const x = 240 + i * 52, y = 500 + r * 42;
    ctx.fillStyle = "#8e1f2f";
    ctx.beginPath(); ctx.roundRect(x, y, 42, 32, 8); ctx.fill();
    ctx.fillStyle = "#b03045";
    ctx.beginPath(); ctx.roundRect(x + 4, y + 4, 34, 12, 6); ctx.fill();
  }
  // Alcoves.
  for (const a of ALCOVES) {
    ctx.fillStyle = "rgba(46,64,83,0.85)";
    ctx.fillRect(a.x, a.y, a.w, a.h);
    ctx.strokeStyle = "#f3d27a"; ctx.lineWidth = 2;
    ctx.strokeRect(a.x, a.y, a.w, a.h);
    ctx.fillStyle = "#f3d27a"; ctx.font = "bold 12px sans-serif";
    ctx.fillText(a.label, a.x + 8, a.y + 18);
  }
  // Pillars (cover: they block cones in play.js).
  for (const p of PILLARS) {
    ctx.fillStyle = "#5d4037";
    ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, 7); ctx.fill();
    ctx.fillStyle = "#8d6e63";
    ctx.beginPath(); ctx.arc(p.x - 6, p.y - 6, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = "#f3d27a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, 7); ctx.stroke();
  }
  // Exit door.
  ctx.fillStyle = "#1e5631";
  ctx.fillRect(EXIT.x, EXIT.y, EXIT.w, EXIT.h);
  ctx.fillStyle = "#f3d27a"; ctx.font = "bold 15px sans-serif";
  ctx.fillText("EXIT", EXIT.x + 7, EXIT.y + 60);
  // Chandelier glow.
  const g = ctx.createRadialGradient(512, 300, 40, 512, 300, 420);
  g.addColorStop(0, "rgba(255,214,120,0.20)");
  g.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, ROOM.w, ROOM.h);
}

export function drawCone(ctx, guard, colour) {
  const spread = 0.52;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);
  ctx.arc(guard.x, guard.y, guard.cone, guard.facing - spread, guard.facing + spread);
  ctx.closePath(); ctx.fill();
}

export function drawFigure(ctx, x, y, coat, maskColour, label, sub) {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath(); ctx.ellipse(x, y + 26, 20, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.roundRect(x - 15, y - 8, 30, 38, 10); ctx.fill();
  ctx.fillStyle = "#f1c27d";
  ctx.beginPath(); ctx.arc(x, y - 20, 13, 0, 7); ctx.fill();
  // The mask: a bright band across the face, colour = identity.
  ctx.fillStyle = maskColour;
  ctx.beginPath(); ctx.roundRect(x - 13, y - 27, 26, 11, 5); ctx.fill();
  ctx.fillStyle = "#111";
  ctx.beginPath(); ctx.arc(x - 5, y - 21, 2.4, 0, 7); ctx.arc(x + 5, y - 21, 2.4, 0, 7); ctx.fill();
  if (label) {
    ctx.font = "bold 13px sans-serif";
    const w = Math.max(ctx.measureText(label).width, ctx.measureText(sub || "").width) + 14;
    ctx.fillStyle = "rgba(20,12,8,0.88)";
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 72, w, sub ? 36 : 20, 6); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; ctx.textAlign = "center";
    ctx.fillText(label, x, y - 57);
    if (sub) { ctx.fillStyle = "#fff"; ctx.font = "12px sans-serif"; ctx.fillText(sub, x, y - 42); }
    ctx.textAlign = "left";
  }
}
