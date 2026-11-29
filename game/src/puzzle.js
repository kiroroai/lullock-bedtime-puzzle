// The puzzle: seven lantern fragments, each a small cluster of stars
// joined by faint lines, hung in a crescent across the night sky. Every
// fragment starts turned away from home by a seeded angle. The player turns
// a fragment slowly until it sits true; it settles with a soft glow, the
// sky dims one step and the hum quiets one step. When all seven sit true,
// the crescent is whole and the session moves to the breathing cue.
// No score, no timer, no fail state: settling is the whole game.
import { CONFIG } from './config.js';
import { mulberry32, range, awayFromZero } from './random.js';

// Seven hand-drawn fragments. Each is a small shard of the crescent: a few
// star points and the faint lines between them. Drawn upright, they are
// home; the game deals each one turned away.
const FRAGMENTS = [
  { points: [[0, -30], [16, 6], [-14, 14], [2, 26]], lines: [[0, 1], [1, 2], [2, 3]] },
  { points: [[-18, -12], [4, -24], [18, 2], [-2, 20]], lines: [[0, 1], [1, 2], [2, 3]] },
  { points: [[0, -26], [-16, 10], [16, 12]], lines: [[0, 1], [0, 2]] },
  { points: [[-14, -18], [12, -22], [20, 8], [-8, 16], [-20, 2]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { points: [[0, -24], [18, -4], [-16, 6], [4, 22]], lines: [[0, 1], [1, 2], [2, 3]] },
  { points: [[-16, -8], [0, -26], [16, -6], [0, 18]], lines: [[0, 1], [1, 2], [2, 3]] },
  { points: [[0, -28], [-18, 8], [14, 16]], lines: [[0, 1], [0, 2]] },
];

// The crescent the fragments hang on: a gentle arc, low in the sky, so the
// settled pieces read as one moon-shaped figure when the session ends. The
// arc sits below the title and above the instructions, so no text ever
// crosses a lantern.
function arcPosition(index, count, width, height) {
  const t = count === 1 ? 0.5 : index / (count - 1);
  const x = width * (0.14 + 0.72 * t);
  const y = height * 0.50 - Math.sin(t * Math.PI) * height * 0.13;
  return { x, y };
}

function makeStars(random, width, height) {
  const stars = [];
  for (let i = 0; i < 130; i += 1) {
    stars.push({
      x: random() * width,
      y: random() * height * 0.72,
      radius: range(random, 0.6, 1.9),
      // Each star twinkles on its own slow, seeded phase: slow enough to
      // feel like breathing, never a flash.
      phase: random() * Math.PI * 2,
      speed: range(random, 0.12, 0.35),
    });
  }
  return stars;
}

export function createPuzzle(seed) {
  const random = mulberry32(seed);
  const pieces = FRAGMENTS.map((fragment, index) => {
    const position = arcPosition(index, FRAGMENTS.length, CONFIG.width, CONFIG.height);
    // Start turned well away from home, never already inside the snap
    // window, so every piece needs a real, slow turn to settle.
    const start = awayFromZero(random, -150, 150, CONFIG.snapDegrees + 12);
    return {
      id: index,
      fragment,
      x: position.x + range(random, -14, 14),
      y: position.y + range(random, -10, 10),
      angle: start,
      settled: false,
      settling: 0,
      settleFrom: 0,
      glow: 0,
    };
  });
  return {
    seed,
    pieces,
    stars: makeStars(random, CONFIG.width, CONFIG.height),
    settledCount: 0,
    // Dim and hum move toward these targets one step per settled piece.
    dimTarget: CONFIG.dimStart,
    humTarget: CONFIG.humStart,
  };
}

export function settledCount(puzzle) {
  return puzzle.pieces.filter((piece) => piece.settled).length;
}

// Turn a piece by `delta` degrees, clamped to the gentle turn speed the
// caller enforces. Returns true when the turn carried it into its home
// window and the settle begins.
export function turnPiece(puzzle, piece, deltaDegrees) {
  if (piece.settled || piece.settling > 0) return false;
  piece.angle += deltaDegrees;
  if (piece.angle > 180) piece.angle -= 360;
  if (piece.angle < -180) piece.angle += 360;
  if (Math.abs(piece.angle) <= CONFIG.snapDegrees) {
    piece.settling = 0.0001;
    piece.settleFrom = piece.angle;
    return true;
  }
  return false;
}

// Advance settling eases and the settle glow. `onSettled` fires once, when
// a piece finishes gliding home: the sky dims and the hum quiets one step.
export function updatePuzzle(puzzle, dt, onSettled) {
  for (const piece of puzzle.pieces) {
    if (piece.settling > 0 && !piece.settled) {
      piece.settling += dt / CONFIG.settleSeconds;
      const t = Math.min(1, piece.settling);
      // Ease out: the glide slows as it arrives, never snaps.
      const eased = 1 - (1 - t) * (1 - t);
      piece.angle = piece.settleFrom * (1 - eased);
      piece.glow = Math.sin(Math.min(1, t * 1.4) * Math.PI);
      if (t >= 1) {
        piece.settled = true;
        piece.settling = 0;
        piece.angle = 0;
        piece.glow = 0;
        puzzle.settledCount = settledCount(puzzle);
        const step = puzzle.settledCount / CONFIG.pieceCount;
        puzzle.dimTarget = CONFIG.dimStart + (CONFIG.dimEnd - CONFIG.dimStart) * step;
        puzzle.humTarget = CONFIG.humStart + (CONFIG.humEnd - CONFIG.humStart) * step;
        if (onSettled) onSettled(piece);
      }
    } else if (piece.settled) {
      piece.glow = Math.max(0, piece.glow - dt * 0.4);
    }
  }
}

export function isComplete(puzzle) {
  return puzzle.settledCount >= CONFIG.pieceCount;
}

// The piece whose centre is nearest to (x, y), within reach of a finger.
export function pieceAt(puzzle, x, y) {
  let best = null;
  let bestDistance = 90;
  for (const piece of puzzle.pieces) {
    const distance = Math.hypot(piece.x - x, piece.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = piece;
    }
  }
  return best;
}
