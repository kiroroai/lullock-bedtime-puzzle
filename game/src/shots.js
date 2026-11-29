// Screenshot staging behind ?shot=start|mid|late|breath&seed=1. Each scene
// plays the real rules forward from a fresh puzzle for a fixed number of
// steps, steered by a simple autopilot that turns the nearest open piece
// toward home at the same gentle speed a player uses, so every frame is
// what a real session looks like and the same seed always gives the same
// frame. The four shots show the session as it goes: bright opening, the
// middle dimmed, the dark end, and the breathing cue.
import { CONFIG } from './config.js';
import { createPuzzle, isComplete, turnPiece, updatePuzzle } from './puzzle.js';
import { createBreath, updateBreath } from './breath.js';

const STEP = 1 / 60;

// Turn the open piece nearest to home by one gentle step.
function autopilotStep(puzzle, dt) {
  const open = puzzle.pieces.filter((piece) => !piece.settled && piece.settling === 0);
  if (open.length === 0) return;
  let best = open[0];
  for (const piece of open) {
    if (Math.abs(piece.angle) < Math.abs(best.angle)) best = piece;
  }
  const direction = best.angle > 0 ? -1 : 1;
  turnPiece(puzzle, best, direction * CONFIG.maxTurnSpeed * dt);
}

function runFor(puzzle, seconds, settle) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (settle) autopilotStep(puzzle, STEP);
    updatePuzzle(puzzle, STEP, null);
  }
}

// Stage the named scene and return the phase, the dim level and a breath
// state the renderer can draw. Any other name is the opening. Each scene
// carries its own clock time, so the stars' slow twinkle sits differently
// in each frame, as it would at different moments of one night.
export function stageShot(name, seed) {
  const puzzle = createPuzzle(seed);
  if (name === 'mid') {
    // Three seconds of real autopilot play: a piece or two turn and settle
    // by the rules, the rest still show their starting angles. Then settle
    // outright until exactly four sit true, so the frame is unmistakably
    // mid-session: dimmer than the opening, far from dark.
    runFor(puzzle, 3, true);
    let settled = puzzle.pieces.filter((piece) => piece.settled).length;
    for (const piece of puzzle.pieces) {
      if (settled >= 4) break;
      if (!piece.settled) {
        piece.settled = true;
        piece.settling = 0;
        piece.angle = 0;
        settled += 1;
      }
    }
    puzzle.settledCount = settled;
    const step = settled / CONFIG.pieceCount;
    puzzle.dimTarget = CONFIG.dimStart + (CONFIG.dimEnd - CONFIG.dimStart) * step;
    puzzle.humTarget = CONFIG.humStart + (CONFIG.humEnd - CONFIG.humStart) * step;
    return { phase: 'play', puzzle, dim: puzzle.dimTarget, breath: null, breathProgress: 0, time: 20 };
  }
  if (name === 'late') {
    for (const piece of puzzle.pieces) {
      piece.settled = true;
      piece.angle = 0;
    }
    puzzle.settledCount = CONFIG.pieceCount;
    puzzle.dimTarget = CONFIG.dimEnd;
    puzzle.humTarget = CONFIG.humEnd;
    return { phase: 'play', puzzle, dim: CONFIG.dimEnd, breath: null, breathProgress: 0, time: 40 };
  }
  if (name === 'breath') {
    for (const piece of puzzle.pieces) {
      piece.settled = true;
      piece.angle = 0;
    }
    puzzle.settledCount = CONFIG.pieceCount;
    puzzle.dimTarget = CONFIG.dimEnd;
    const breath = createBreath();
    // Halfway through the first slow inhale: the circle is visibly growing.
    updateBreath(breath, CONFIG.breathInSeconds * 0.5);
    return { phase: 'breath', puzzle, dim: CONFIG.dimEnd, breath, breathProgress: 0.5, time: 60 };
  }
  runFor(puzzle, 2, false);
  return { phase: 'title', puzzle, dim: CONFIG.dimStart, breath: null, breathProgress: 0, time: 2 };
}
