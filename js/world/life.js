// Small signs of life in a room, drawn in code over the art: light glinting on water, the odd
// fish jumping, ripples where the water is tapped, and butterflies over flower beds.
// A room turns these on with a life setting, in tiles:
//   life: {
//     water: { x, y, w, h },          the open water (not the rocks round it)
//     fish: true,                      a fish jumps now and then
//     butterflies: [{ x, y, w, h }],   areas butterflies flutter over (one or two each)
//   }
// Plants sway gently by themselves: any prop with sway in its behaviour (sprites.js).
// Nothing here blocks walking or gives rewards: it is only for fun.

import { TILE } from './sprites.js';

const FISH_COLOURS = [['#f08a3c', '#b8501c'], ['#f4c542', '#c48a1c'], ['#e8673c', '#a03a1c']];
const WING_COLOURS = [['#f6d34a', '#c99a1c'], ['#f2f0ea', '#b9b4c4'], ['#7fb6f0', '#3f73b8'], ['#f29a4a', '#b8571c']];

export function createLife(room, { onSplash } = {}) {
  const life = room.life || {};
  const water = life.water ? toPx(life.water) : null;
  let seed = 11;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

  // Glints: short lines of light that brighten and fade on the water.
  const glints = [];
  if (water) {
    const count = Math.round((water.w * water.h) / 260);
    for (let i = 0; i < count; i++) {
      glints.push({ x: water.x + 2 + rnd() * (water.w - 8), y: water.y + 2 + rnd() * (water.h - 4), len: 2 + Math.floor(rnd() * 3), phase: rnd() * Math.PI * 2, speed: 0.5 + rnd() * 0.7 });
    }
  }

  // Butterflies: each wanders around its area on a slow looping path.
  const flies = [];
  for (const [i, area] of (life.butterflies || []).entries()) {
    const a = toPx(area);
    for (let k = 0; k < 2; k++) {
      flies.push({ a, colours: WING_COLOURS[(i * 2 + k) % WING_COLOURS.length], phase: rnd() * 100, sx: 0.23 + rnd() * 0.15, sy: 0.31 + rnd() * 0.17 });
    }
  }

  let ripples = [];
  let jump = null;
  let nextJump = performance.now() + 3000 + Math.random() * 5000;

  function ripple(x, y, size = 1) {
    ripples.push({ x, y, size, start: performance.now() });
  }

  // Under everything that stands up (the water is part of the floor).
  function drawWater(ctx, now) {
    if (!water) return;
    const t = now / 1000;
    for (const g of glints) {
      const a = Math.max(0, Math.sin(t * g.speed + g.phase)) ** 3 * 0.75;
      if (a < 0.05) continue;
      ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(2)})`;
      ctx.fillRect(Math.round(g.x + Math.sin(t * 0.3 + g.phase) * 3), Math.round(g.y), g.len, 1);
    }
    ripples = ripples.filter((r) => now - r.start < 1100);
    ctx.lineWidth = 1;
    for (const r of ripples) {
      const k = (now - r.start) / 1100;
      for (const ring of [0, 0.35]) {
        const kk = k - ring;
        if (kk <= 0) continue;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.7 * (1 - kk)).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, (2 + kk * 9) * r.size, (1 + kk * 4) * r.size, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (life.fish) drawFish(ctx, now);
  }

  // Now and then a fish leaps out in a small arc and splashes back in.
  function drawFish(ctx, now) {
    if (!jump && now > nextJump) {
      const x = water.x + 14 + Math.random() * (water.w - 40);
      const y = water.y + 10 + Math.random() * (water.h - 16);
      jump = { x, y, dir: Math.random() < 0.5 ? 1 : -1, colour: FISH_COLOURS[Math.floor(Math.random() * FISH_COLOURS.length)], start: now };
      ripple(x, y, 0.8);
    }
    if (!jump) return;
    const k = (now - jump.start) / 900;
    if (k >= 1) {
      ripple(jump.x + jump.dir * 12, jump.y, 1);
      if (onSplash) onSplash({ x: (jump.x + jump.dir * 12) / TILE, y: jump.y / TILE });
      jump = null;
      nextJump = now + 7000 + Math.random() * 9000;
      return;
    }
    const fx = Math.round(jump.x + jump.dir * 12 * k);
    const fy = Math.round(jump.y - Math.sin(k * Math.PI) * 12);
    // Body tilts up, flat, then down as it goes over: each column of the fish is raised
    // or lowered a little from nose to tail.
    const tilt = k < 0.35 ? -1 : k > 0.65 ? 1 : 0;
    const [body, fin] = jump.colour;
    for (let i = -3; i <= 3; i++) {
      const lift = Math.round((tilt * i) / 3);
      const x = fx + jump.dir * i;
      ctx.fillStyle = i === -3 ? fin : body;
      ctx.fillRect(x, fy - 1 + lift, 1, i === -3 ? 4 : Math.abs(i) === 3 ? 2 : 3);
    }
    ctx.fillStyle = fin;
    ctx.fillRect(fx, fy - 2 + Math.round(tilt * 0), 1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx + jump.dir * 2, fy - 1 + Math.round((tilt * 2) / 3), 1, 1);
    ctx.fillStyle = '#2b2230';
    ctx.fillRect(fx + jump.dir * 2, fy + Math.round((tilt * 2) / 3), 1, 1);
    // Drips falling off it.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    if (k > 0.15 && k < 0.85) {
      ctx.fillRect(fx - jump.dir * 5, fy + 2 + Math.round(k * 4), 1, 1);
      ctx.fillRect(fx - jump.dir * 3, fy + 4 + Math.round(k * 2), 1, 1);
    }
  }

  // Over everything, since they fly.
  function drawAir(ctx, now) {
    const t = now / 1000;
    for (const f of flies) {
      const tt = t + f.phase;
      const x = f.a.x + f.a.w / 2 + Math.sin(tt * f.sx) * (f.a.w / 2 - 3) + Math.sin(tt * 1.3) * 3;
      const y = f.a.y + f.a.h / 2 + Math.sin(tt * f.sy + 1.7) * (f.a.h / 2 - 2) + Math.sin(tt * 2.1) * 2 - 6;
      const open = Math.floor(now / 140 + f.phase * 10) % 2 === 0;
      const px = Math.round(x);
      const py = Math.round(y);
      ctx.fillStyle = 'rgba(40, 30, 40, 0.18)';
      ctx.fillRect(px, py + 9, 2, 1);
      ctx.fillStyle = f.colours[0];
      if (open) {
        ctx.fillRect(px - 2, py - 1, 2, 2);
        ctx.fillRect(px + 2, py - 1, 2, 2);
      } else {
        ctx.fillRect(px - 1, py - 2, 1, 2);
        ctx.fillRect(px + 2, py - 2, 1, 2);
      }
      ctx.fillStyle = f.colours[1];
      ctx.fillRect(px, py - 1, 2, 2);
    }
  }

  // Tapping the water makes a ripple. Returns true if the tap was on the water.
  function tapWater(wx, wy) {
    if (!water || wx < water.x || wy < water.y || wx > water.x + water.w || wy > water.y + water.h) return false;
    ripple(wx, wy, 1.1);
    return true;
  }

  return { drawWater, drawAir, tapWater };
}

// How far a plant's leafy top leans right now: -1, 0 or 1 pixels. A slow wave passes across
// the room, so neighbouring plants move one after another, as if a breeze drifts through.
export function swayOffset(p, now) {
  const s = Math.sin(now / 1300 - p.x * 0.45 - p.y * 0.2);
  return s > 0.8 ? 1 : s < -0.85 ? -1 : 0;
}

function toPx(r) {
  return { x: r.x * TILE, y: r.y * TILE, w: r.w * TILE, h: r.h * TILE };
}
