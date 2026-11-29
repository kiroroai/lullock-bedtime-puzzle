// The closing breathing cue: slow breaths in and out, then sleep. One
// breath is 4 seconds in and 6 seconds out, three breaths in all. The
// circle grows as the player breathes in and shrinks as they breathe out,
// so the cue is read at a glance and never needs a countdown or a number.
import { CONFIG } from './config.js';

export function createBreath() {
  return {
    breath: 0,
    phase: 'in',
    phaseTime: 0,
    done: false,
  };
}

export function breathDuration(phase) {
  return phase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
}

// Advance the cue by dt seconds. Returns 'in' or 'out' for the label the
// screen shows, or 'done' when the last breath has finished.
export function updateBreath(breath, dt) {
  if (breath.done) return 'done';
  breath.phaseTime += dt;
  if (breath.phaseTime >= breathDuration(breath.phase)) {
    breath.phaseTime = 0;
    if (breath.phase === 'in') {
      breath.phase = 'out';
    } else {
      breath.breath += 1;
      if (breath.breath >= CONFIG.breathCount) {
        breath.done = true;
        return 'done';
      }
      breath.phase = 'in';
    }
  }
  return breath.phase;
}

// 0 at the start of a breath, 1 at its end: the circle's size follows it,
// eased at both ends so the turn of a breath never feels abrupt.
export function breathProgress(breath) {
  const raw = Math.min(1, breath.phaseTime / breathDuration(breath.phase));
  return raw * raw * (3 - 2 * raw);
}

// The words the cue shows: in, out, and nothing once it is done.
export function breathLabel(breath) {
  if (breath.done) return '';
  return breath.phase === 'in' ? 'breathe in' : 'breathe out';
}
