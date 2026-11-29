// Sound, made from nothing but oscillators: no audio files, no network.
// A low, soft hum sits under the whole session and quiets as the sky dims;
// a single warm chime marks a piece settling; a faint tone follows the
// breathing circle. Everything starts only after the player's first
// gesture, so the page never plays sound uninvited.
import { CONFIG } from './config.js';

export function createAudio() {
  return {
    context: null,
    humGain: null,
    breathGain: null,
    enabled: true,
    humLevel: CONFIG.humStart,
    started: false,
  };
}

// Build the graph on the first gesture. Two detuned sines through a low
// filter make the hum: warm and featureless, like a room at night.
export function ensureAudio(audio) {
  if (audio.started || !audio.enabled) return;
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const humGain = context.createGain();
    humGain.gain.value = 0;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 280;
    const first = context.createOscillator();
    first.type = 'sine';
    first.frequency.value = 110;
    const second = context.createOscillator();
    second.type = 'sine';
    second.frequency.value = 164.8;
    const secondGain = context.createGain();
    secondGain.gain.value = 0.4;
    first.connect(filter);
    second.connect(secondGain);
    secondGain.connect(filter);
    filter.connect(humGain);
    humGain.connect(context.destination);
    first.start();
    second.start();
    const breathGain = context.createGain();
    breathGain.gain.value = 0;
    const breathOsc = context.createOscillator();
    breathOsc.type = 'sine';
    breathOsc.frequency.value = 220;
    breathOsc.connect(breathGain);
    breathGain.connect(context.destination);
    breathOsc.start();
    audio.context = context;
    audio.humGain = humGain;
    audio.breathGain = breathGain;
    audio.started = true;
    if (context.state === 'suspended') context.resume();
  } catch (error) {
    // Sound is a kindness, not a requirement: a browser without audio
    // still plays the whole game in silence.
    audio.enabled = false;
  }
}

// Ease the hum toward its target level, a little each frame: the quieting
// is gradual, with no sudden drop in volume.
export function updateAudio(audio, dt, targetLevel, breathing) {
  if (!audio.started || !audio.context) return;
  const rate = 1 - Math.exp(-dt * 0.8);
  audio.humLevel += (targetLevel - audio.humLevel) * rate;
  const now = audio.context.currentTime;
  audio.humGain.gain.setTargetAtTime(audio.humLevel, now, 0.4);
  const breathTarget = breathing && audio.enabled ? 0.05 : 0;
  audio.breathGain.gain.setTargetAtTime(breathTarget, now, 0.8);
}

// One soft chime when a piece settles: a sine that blooms and fades over
// two slow seconds, pitched a little higher as the sky darkens, with a
// quiet fifth above it so the note feels warm rather than thin.
export function playChime(audio, settledCount) {
  if (!audio.started || !audio.context || !audio.enabled) return;
  const context = audio.context;
  const base = 392 + settledCount * 18;
  for (const [frequency, level] of [[base, 0.16], [base * 1.5, 0.05]]) {
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const gain = context.createGain();
    const now = context.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(now);
    osc.stop(now + 2.4);
  }
}

export function setAudioEnabled(audio, enabled) {
  audio.enabled = enabled;
  if (!enabled && audio.humGain && audio.context) {
    audio.humGain.gain.setTargetAtTime(0, audio.context.currentTime, 0.2);
    audio.breathGain.gain.setTargetAtTime(0, audio.context.currentTime, 0.2);
  }
}
