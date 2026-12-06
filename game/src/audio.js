{
var LK = window.LK;

// audio.js: every sound the cottage makes, synthesised, no files.
// One job: small WebAudio blips. The game never loads a sound file, so it
// can play with no network at all.

let ctx = null;

/** Start the audio context on the player's first click (browsers demand it). */
function unlockAudio() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx !== null && ctx.state === 'suspended') void ctx.resume();
}

/** One short tone: frequency, seconds, shape, and how loud. */
function tone(freq, seconds, type, gain, when = 0) {
  if (ctx === null) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** A soft click for footsteps and plain taps. */
function playStep() {
  tone(190, 0.07, 'triangle', 0.05);
}

/** The warm two-note chime of picking something up. */
function playPickup() {
  tone(660, 0.12, 'sine', 0.08);
  tone(990, 0.18, 'sine', 0.08, 0.09);
}

/** The low clunk of the sea-chest lock giving way. */
function playUnlock() {
  tone(140, 0.16, 'square', 0.06);
  tone(90, 0.22, 'square', 0.07, 0.08);
}

/** The glug of oil poured into the lamp. */
function playPour() {
  tone(320, 0.1, 'sine', 0.06);
  tone(240, 0.12, 'sine', 0.06, 0.1);
  tone(180, 0.16, 'sine', 0.06, 0.2);
}

/** A match struck: a short bright scrape, then a soft flare. */
function playStrike() {
  tone(1400, 0.05, 'sawtooth', 0.04);
  tone(880, 0.3, 'sine', 0.07, 0.06);
}

/** Bram talking: a low, friendly murmur. */
function playTalk() {
  tone(220, 0.1, 'triangle', 0.05);
  tone(196, 0.12, 'triangle', 0.05, 0.11);
}

/** The win: a little rising arpeggio, lamp-light in sound. */
function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => tone(freq, 0.35, 'sine', 0.09, i * 0.13));
}

/** Play the sound named by world.js, or nothing for null. */
function playSound(name) {
  if (name === 'step') playStep();
  else if (name === 'pickup') playPickup();
  else if (name === 'unlock') playUnlock();
  else if (name === 'pour') playPour();
  else if (name === 'strike') playStrike();
  else if (name === 'talk') playTalk();
  else if (name === 'win') {
    playStrike();
    playWin();
  }
}

Object.assign(LK, { unlockAudio, playStep, playPickup, playUnlock, playPour, playStrike, playTalk, playWin, playSound });

}
