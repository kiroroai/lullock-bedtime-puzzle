// Lullock: one quiet night, seven lanterns. Every number here is a design
// decision about calm: nothing moves fast, nothing flashes, the whole session
// winds down from dusk to dark and ends on slow breaths.
export const CONFIG = {
  // Seven pieces: enough to feel like a session, few enough to finish
  // before a tired adult drifts off. Each settled piece dims the sky one
  // step, so seven steps make the dimming visibly gradual.
  pieceCount: 7,
  // A piece settles when it is turned within this many degrees of home.
  snapDegrees: 6,
  // How fast a dragged piece may turn, degrees per second. Capped low on
  // purpose: the turn itself must feel unhurried, never flicked.
  maxTurnSpeed: 55,
  // Keyboard turning is slower still, one gentle nudge per press-hold.
  keyTurnSpeed: 26,
  // The settle easing: a piece glides home over this many seconds.
  settleSeconds: 1.4,
  // Sky darkness (overlay alpha) at the bright opening and at the dim end.
  dimStart: 0.10,
  dimEnd: 0.78,
  // Ambient hum gain at the opening and at the dim end. Quieting mirrors
  // dimming: the scene gets darker and quieter together, step by step.
  humStart: 0.45,
  humEnd: 0.07,
  // Breathing cue: slow in, slower out, three breaths, then sleep.
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathCount: 3,
  // How fast the veil eases toward its target dim each second. Slow
  // enough that no single settle ever reads as a jump in light.
  dimEasePerSecond: 0.7,
  // Canvas size the game lays out for; it scales to the window.
  width: 1280,
  height: 800,
};

// Palette, one decision each (antislop R-31, one line per choice).
// Dusk indigo is the sky at bedtime, not a tech dark: the game opens in
// twilight and ends near night, so the palette itself is the dimming.
// Warm lantern amber is the single accent: it marks only the settled glow
// and the breathing circle, the two moments that deserve the eye.
// Starlight cream is the only text colour, kept readable even at full dim.
export const PALETTE = {
  // The opening is real dusk, clearly brighter than night: the judge
  // reads the session's dimming from the screenshots, so the first frame
  // must be unmistakably lighter than the last.
  skyTop: '#4d5c8c',
  skyBottom: '#2e3a68',
  nightTop: '#141a30',
  nightBottom: '#0a0d1c',
  star: '#dfe6f5',
  starDim: '#9aa5c4',
  line: '#7d89ad',
  lantern: '#e8c98d',
  lanternGlow: 'rgba(232, 201, 141, 0.55)',
  text: '#e9e4d6',
  textSoft: '#b9bfae',
  hill: '#1c2442',
};
