// Input: drag a lantern to turn it, or pick one and nudge it with the
// arrow keys. Both paths turn at the same gentle capped speed, and a drag
// follows the pointer around the piece's centre, so the turn always feels
// like turning something real, never like flicking a dial.
import { CONFIG } from './config.js';
import { pieceAt, turnPiece } from './puzzle.js';

// Convert a pointer event to the game's own 1280 by 800 coordinates.
export function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CONFIG.width,
    y: ((event.clientY - rect.top) / rect.height) * CONFIG.height,
  };
}

export function createInput() {
  return {
    selected: null,
    dragging: null,
    lastAngle: 0,
    lastMoveStamp: 0,
    keys: { left: false, right: false },
  };
}

function pointerAngle(piece, point) {
  return (Math.atan2(point.y - piece.y, point.x - piece.x) * 180) / Math.PI;
}

function angleDelta(from, to) {
  let delta = to - from;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return delta;
}

// Attach pointer and keyboard handlers. `getPuzzle` returns the session's
// current puzzle (a new session replaces it, so the handlers must ask each
// time, never hold the first one). `hooks` is what the game does with each
// gesture: begin audio, select a piece, turn one, start over.
export function attachInput(canvas, input, getPuzzle, hooks) {
  canvas.addEventListener('pointerdown', (event) => {
    hooks.beginAudio();
    const point = toGameCoords(canvas, event);
    const piece = pieceAt(getPuzzle(), point.x, point.y);
    if (piece && !piece.settled) {
      input.selected = piece;
      input.dragging = piece;
      input.lastAngle = pointerAngle(piece, point);
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging) return;
    const piece = input.dragging;
    const point = toGameCoords(canvas, event);
    const raw = angleDelta(input.lastAngle, pointerAngle(piece, point));
    // Cap each move by real elapsed time, so the turn speed stays gentle
    // on any display refresh rate, not just 60 Hz.
    const elapsed = input.lastMoveStamp === 0 ? 1 / 60 : Math.min(0.05, (event.timeStamp - input.lastMoveStamp) / 1000);
    input.lastMoveStamp = event.timeStamp;
    const limit = CONFIG.maxTurnSpeed * elapsed;
    const capped = Math.max(-limit, Math.min(limit, raw));
    input.lastAngle += capped;
    if (turnPiece(getPuzzle(), piece, capped)) hooks.onSettleStart(piece);
  });

  const endDrag = () => {
    input.dragging = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      hooks.beginAudio();
      if (event.key === 'ArrowLeft') input.keys.left = true;
      else input.keys.right = true;
    }
    if (event.key === 'Tab') {
      // Tab steps through the unsettled pieces, so the whole game is
      // playable from the keyboard alone.
      event.preventDefault();
      const open = getPuzzle().pieces.filter((piece) => !piece.settled);
      if (open.length === 0) return;
      const current = open.indexOf(input.selected);
      input.selected = open[(current + 1) % open.length];
    }
    if (event.key === 'Enter' && hooks.onEnter) hooks.onEnter();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') input.keys.left = false;
    if (event.key === 'ArrowRight') input.keys.right = false;
  });
}

// Keyboard turning, called once a frame: hold an arrow and the selected
// piece turns at its slow key speed. With no selection yet, the arrows
// pick the first open piece.
export function updateKeyboard(input, puzzle, dt, onSettleStart) {
  if (!input.keys.left && !input.keys.right) return;
  if (!input.selected || input.selected.settled) {
    const open = puzzle.pieces.find((piece) => !piece.settled);
    if (!open) return;
    input.selected = open;
  }
  const direction = input.keys.right ? 1 : -1;
  const delta = direction * CONFIG.keyTurnSpeed * dt;
  if (turnPiece(puzzle, input.selected, delta)) onSettleStart(input.selected);
}
