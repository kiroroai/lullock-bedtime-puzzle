// Drawing: one canvas, one quiet night. The sky is a dusk gradient that
// deepens as the session dims; the lantern fragments hang in a crescent;
// a dark veil settles over everything, a little more with each settled
// piece, while the words and the breathing circle stay readable above it.
// No image assets, no fonts to fetch: everything is drawn, so the game
// runs with no network at all.
import { CONFIG, PALETTE } from './config.js';
import { breathLabel } from './breath.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))}, ${Math.round(lerp(ca[1], cb[1], t))}, ${Math.round(lerp(ca[2], cb[2], t))})`;
}

// The sky itself deepens with the dim: dusk blue at the opening, near
// night at the end. `dim` runs 0 (bright opening) to 1 (full dark).
function drawSky(ctx, dim, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  gradient.addColorStop(0, mixColor(PALETTE.skyTop, PALETTE.nightTop, dim));
  gradient.addColorStop(1, mixColor(PALETTE.skyBottom, PALETTE.nightBottom, dim));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
}

function drawStars(ctx, stars, dim, time) {
  for (const star of stars) {
    // A slow sine twinkle, each star on its own phase: gentle, never a flash.
    const twinkle = 0.55 + 0.45 * Math.sin(time * star.speed + star.phase);
    const alpha = (0.35 + 0.55 * twinkle) * (1 - dim * 0.45);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHill(ctx) {
  ctx.fillStyle = PALETTE.hill;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.height);
  ctx.lineTo(0, CONFIG.height - 130);
  ctx.quadraticCurveTo(CONFIG.width * 0.3, CONFIG.height - 210, CONFIG.width * 0.55, CONFIG.height - 136);
  ctx.quadraticCurveTo(CONFIG.width * 0.8, CONFIG.height - 90, CONFIG.width, CONFIG.height - 150);
  ctx.lineTo(CONFIG.width, CONFIG.height);
  ctx.closePath();
  ctx.fill();
}

function drawPiece(ctx, piece, time) {
  ctx.save();
  ctx.translate(piece.x, piece.y);
  ctx.rotate((piece.angle * Math.PI) / 180);
  // The settle glow: a warm halo that blooms as the piece glides home.
  if (piece.glow > 0) {
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 90);
    halo.addColorStop(0, `rgba(232, 201, 141, ${0.5 * piece.glow})`);
    halo.addColorStop(1, 'rgba(232, 201, 141, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 90, 0, Math.PI * 2);
    ctx.fill();
  }
  const points = piece.fragment.points;
  // Faint lines between the stars of the fragment.
  ctx.strokeStyle = PALETTE.line;
  ctx.globalAlpha = piece.settled ? 0.95 : 0.55;
  ctx.lineWidth = 1.2;
  for (const [from, to] of piece.fragment.lines) {
    ctx.beginPath();
    ctx.moveTo(points[from][0], points[from][1]);
    ctx.lineTo(points[to][0], points[to][1]);
    ctx.stroke();
  }
  // The stars themselves read differently by state, at a glance: an open
  // lantern is an outline, cool and unlit; a settled one is filled warm
  // gold with a halo. The difference must survive a small thumbnail.
  for (const [x, y] of points) {
    if (piece.settled) {
      ctx.beginPath();
      ctx.arc(x, y, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.lantern;
      ctx.globalAlpha = 1;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.lanternGlow;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.strokeStyle = PALETTE.star;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawSelection(ctx, piece, time) {
  if (!piece || piece.settled) return;
  // A faint ring, breathing almost imperceptibly, marks the piece the
  // keyboard will turn. It is a hint, not a highlight: no glow, no pulse.
  const radius = 62 + Math.sin(time * 0.5) * 2;
  ctx.strokeStyle = 'rgba(233, 228, 214, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(piece.x, piece.y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

// The crescent itself, drawn faintly through the pieces that already sit
// true: as the session goes on, the settled pieces join into one figure,
// so the player can see the night coming together.
function drawCrescent(ctx, pieces) {
  const settled = pieces.filter((piece) => piece.settled);
  if (settled.length < 2) return;
  ctx.strokeStyle = 'rgba(232, 201, 141, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(settled[0].x, settled[0].y);
  for (let i = 1; i < settled.length; i += 1) ctx.lineTo(settled[i].x, settled[i].y);
  ctx.stroke();
}

// The guide arc through every lantern, settled or not, drawn very faint:
// the puzzle's structure is visible from the opening frame, so the layout
// never jumps between screenshots.
function drawGuide(ctx, pieces) {
  ctx.strokeStyle = 'rgba(223, 230, 245, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pieces[0].x, pieces[0].y);
  for (let i = 1; i < pieces.length; i += 1) ctx.lineTo(pieces[i].x, pieces[i].y);
  ctx.stroke();
}

// Lantern light, drawn after the veil: the settled lanterns keep their
// warm glow even at full dark, so the payoff of a finished session never
// sinks into the background.
function drawLanternLight(ctx, pieces) {
  for (const piece of pieces) {
    if (!piece.settled) continue;
    const halo = ctx.createRadialGradient(piece.x, piece.y, 4, piece.x, piece.y, 70);
    halo.addColorStop(0, 'rgba(232, 201, 141, 0.30)');
    halo.addColorStop(1, 'rgba(232, 201, 141, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(piece.x, piece.y, 70, 0, Math.PI * 2);
    ctx.fill();
    for (const [dx, dy] of piece.fragment.points) {
      ctx.beginPath();
      ctx.arc(piece.x + dx, piece.y + dy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.lantern;
      ctx.fill();
    }
  }
}

function drawText(ctx, text, x, y, size, color, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 400} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

// The veil that dims the scene: one translucent layer whose alpha follows
// the session's dim level, eased toward its target each frame.
function drawVeil(ctx, dim) {
  ctx.fillStyle = `rgba(6, 8, 18, ${dim})`;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
}

function drawBreathCircle(ctx, breath, progress, time) {
  const cx = CONFIG.width / 2;
  // The circle sits low, clear of the lantern arc above it, so the cue
  // never collides with the puzzle it closes.
  const cy = CONFIG.height * 0.56;
  // Inhale grows the circle, exhale shrinks it; the size follows the
  // breath exactly, so the cue is felt, not counted.
  const growing = breath.phase === 'in';
  const size = growing ? lerp(56, 150, progress) : lerp(150, 56, progress);
  const halo = ctx.createRadialGradient(cx, cy, size * 0.4, cx, cy, size * 1.5);
  halo.addColorStop(0, 'rgba(232, 201, 141, 0.20)');
  halo.addColorStop(1, 'rgba(232, 201, 141, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.lantern;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.stroke();
  // A thin progress ring rides the circle: it fills as the breath fills,
  // so the slow pace of each in and out is visible, not just named.
  ctx.strokeStyle = 'rgba(232, 201, 141, 0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, size + 8, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawText(ctx, breathLabel(breath), cx, cy, 30, PALETTE.text, 400);
  drawText(ctx, `breath ${breath.breath + 1} of ${CONFIG.breathCount}`, cx, cy + size + 48, 19, PALETTE.text, 400);
}

// state: { puzzle, dim, phase, breath, breathProgress, time, selected }
export function drawScene(ctx, state) {
  const { puzzle, dim } = state;
  // During the breathing cue and the sleep screen, the puzzle steps back:
  // the lanterns fade so the circle is the only thing the eye holds.
  const puzzleFaded = state.phase === 'breath' || state.phase === 'sleep';
  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
  drawSky(ctx, dim, state.time);
  drawStars(ctx, puzzle.stars, dim, state.time);
  drawHill(ctx);
  ctx.save();
  if (puzzleFaded) ctx.globalAlpha = 0.18;
  drawSelection(ctx, state.selected, state.time);
  if (!puzzleFaded) drawGuide(ctx, puzzle.pieces);
  if (!puzzleFaded) drawCrescent(ctx, puzzle.pieces);
  for (const piece of puzzle.pieces) drawPiece(ctx, piece, state.time);
  ctx.restore();
  drawVeil(ctx, dim * 0.85);
  if (!puzzleFaded) drawLanternLight(ctx, puzzle.pieces);
  const cx = CONFIG.width / 2;

  if (state.phase === 'title') {
    drawText(ctx, 'Lullock', cx, 190, 64, PALETTE.text, 400);
    drawText(ctx, 'a bedtime puzzle that dims you to sleep', cx, 248, 22, PALETTE.textSoft, 400);
    drawText(ctx, 'Turn each lantern slowly until it sits true.', cx, 430, 20, PALETTE.text, 400);
    drawText(ctx, 'As each one settles, the sky dims and the room quiets.', cx, 462, 20, PALETTE.text, 400);
    drawText(ctx, 'Drag a lantern, or pick one with Tab and turn it with the arrow keys.', cx, 520, 17, PALETTE.textSoft, 400);
  } else if (state.phase === 'play') {
    const left = CONFIG.pieceCount - puzzle.settledCount;
    // Once the last lantern settles, say so in words that match the
    // picture: seven lit lanterns, not a crescent the frame never shows.
    const hint = left === 0
      ? 'all seven lanterns are lit'
      : left === 1
        ? 'one lantern left to turn'
        : `${left} lanterns left to turn`;
    drawText(ctx, hint, cx, 92, 26, PALETTE.text, 400);
    // Seven small dots under the counter: filled gold for lit lanterns,
    // outline for open ones, so the mid-session state reads at a glance.
    const dotGap = 26;
    const startX = cx - ((CONFIG.pieceCount - 1) * dotGap) / 2;
    for (let i = 0; i < CONFIG.pieceCount; i += 1) {
      const lit = i < puzzle.settledCount;
      ctx.beginPath();
      ctx.arc(startX + i * dotGap, 128, 6, 0, Math.PI * 2);
      if (lit) {
        ctx.fillStyle = PALETTE.lantern;
        ctx.fill();
      } else {
        ctx.strokeStyle = PALETTE.textSoft;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  } else if (state.phase === 'breath') {
    drawText(ctx, 'The sky is dark now.', cx, 150, 24, PALETTE.textSoft, 400);
    drawBreathCircle(ctx, state.breath, state.breathProgress, state.time);
  } else if (state.phase === 'sleep') {
    drawText(ctx, 'Good night.', cx, 300, 48, PALETTE.text, 400);
    drawText(ctx, 'The sky is dark now. Rest well.', cx, 372, 22, PALETTE.textSoft, 400);
  }
}
