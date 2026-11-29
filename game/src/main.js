// Lullock: the session. One slow rotating puzzle that dims and quiets as
// its lanterns settle, and closes on three slow breaths. The phases are
// title, play, breath and sleep; nothing here counts, times or fails
// anything, and the only buttons are Begin, Sound and Begin again, each
// doing exactly what it says.
import { CONFIG } from './config.js';
import { createPuzzle, isComplete, updatePuzzle } from './puzzle.js';
import { hashSeed } from './random.js';
import { createBreath, updateBreath, breathProgress } from './breath.js';
import { createAudio, ensureAudio, updateAudio, playChime, setAudioEnabled } from './audio.js';
import { createInput, attachInput, updateKeyboard } from './input.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const beginButton = document.getElementById('begin');
const againButton = document.getElementById('again');
const soundButton = document.getElementById('sound');

const params = new URLSearchParams(window.location.search);
const seedText = params.get('seed') || '1';
const seed = Number(seedText) || hashSeed(seedText);
const shot = params.get('shot');

const audio = createAudio();
const input = createInput();

let puzzle;
let phase;
let breath = null;
let dim = CONFIG.dimStart;
let time = 0;
let breathHold = 0;

function setPhase(next) {
  phase = next;
  beginButton.hidden = next !== 'title';
  againButton.hidden = next !== 'sleep';
  if (next === 'title') status.textContent = 'Lullock. A bedtime puzzle. Press Begin to start.';
  if (next === 'play') status.textContent = 'Turn each lantern slowly until it sits true.';
  if (next === 'breath') status.textContent = 'Three slow breaths, then sleep.';
  if (next === 'sleep') status.textContent = 'Good night. The sky is dark now.';
}

function startSession() {
  puzzle = createPuzzle(seed);
  breath = null;
  dim = CONFIG.dimStart;
  input.selected = null;
  input.dragging = null;
  setPhase('play');
}

function beginBreath() {
  breath = createBreath();
  breathHold = 0;
  setPhase('breath');
}

// A staged screenshot (?shot=...) draws one fixed frame of a real session
// and never runs the loop: the frame is reproducible from its seed.
if (shot) {
  const staged = stageShot(shot, seed);
  puzzle = staged.puzzle;
  phase = staged.phase;
  breath = staged.breath;
  dim = staged.dim;
  beginButton.hidden = true;
  againButton.hidden = true;
  soundButton.hidden = true;
  canvas.width = CONFIG.width;
  canvas.height = CONFIG.height;
  drawScene(ctx, {
    puzzle,
    dim,
    phase,
    breath,
    breathProgress: staged.breathProgress,
    time: staged.time,
    selected: null,
  });
  // The screenshot driver waits on this flag: the frame is fully drawn.
  window.__shotReady = true;
} else {
  puzzle = createPuzzle(seed);
  setPhase('title');
  canvas.width = CONFIG.width;
  canvas.height = CONFIG.height;

  attachInput(canvas, input, () => puzzle, {
    beginAudio: () => ensureAudio(audio),
    onSettleStart: () => {},
    onEnter: () => {
      if (phase === 'title') startSession();
      else if (phase === 'sleep') startSession();
    },
  });

  beginButton.addEventListener('click', () => {
    ensureAudio(audio);
    startSession();
  });
  againButton.addEventListener('click', () => {
    ensureAudio(audio);
    startSession();
  });
  soundButton.addEventListener('click', () => {
    const enabled = !audio.enabled;
    setAudioEnabled(audio, enabled);
    soundButton.textContent = enabled ? 'Sound on' : 'Sound off';
    soundButton.setAttribute('aria-pressed', String(enabled));
    if (enabled) ensureAudio(audio);
  });

  let last = performance.now();
  // A read-only handle for smoke tests: the session's phase and how many
  // lanterns sit true. It changes nothing about the game.
  window.__lullock = {
    phase: () => phase,
    settled: () => puzzle.settledCount,
    dim: () => dim,
    selected: () => (input.selected === null ? null : input.selected.id),
    keys: () => ({ left: input.keys.left, right: input.keys.right }),
    time: () => time,
    angle0: () => puzzle.pieces[0].angle,
  };
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    if (phase === 'play') {
      updateKeyboard(input, puzzle, dt, () => {});
      updatePuzzle(puzzle, dt, (piece) => {
        playChime(audio, puzzle.settledCount);
        status.textContent = `${CONFIG.pieceCount - puzzle.settledCount} lanterns left to turn.`;
      });
      // The dim eases toward its target, never jumps: one smooth step per
      // settled lantern, spread over seconds.
      dim += (puzzle.dimTarget - dim) * (1 - Math.exp(-dt * CONFIG.dimEasePerSecond));
      if (isComplete(puzzle)) {
        breathHold += dt;
        if (breathHold > 1.5) beginBreath();
      }
    } else if (phase === 'breath' && breath) {
      const label = updateBreath(breath, dt);
      if (label === 'done') setPhase('sleep');
    }
    updateAudio(audio, dt, phase === 'play' || phase === 'breath' ? puzzle.humTarget : CONFIG.humStart, phase === 'breath');
    drawScene(ctx, {
      puzzle,
      dim,
      phase,
      breath,
      breathProgress: breath ? breathProgress(breath) : 0,
      time,
      selected: phase === 'play' ? input.selected : null,
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
