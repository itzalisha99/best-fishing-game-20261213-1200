// All sound is synthesised in the browser — no audio files, no network.
// A soft pluck for the cast, a splash for the landing, a rising creak as
// line tension climbs, and a warm chime whose pitch rises with rarity.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, gain, lowpass) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast()   { tone(520, 0.22, 'sine', 0.05, 180); noiseBurst(0.18, 0.03, 2400); },
  splash() { noiseBurst(0.35, 0.12, 900); tone(190, 0.18, 'sine', 0.05, 90); },
  bite()   { tone(880, 0.12, 'triangle', 0.09); setTimeout(() => tone(1174, 0.16, 'triangle', 0.09), 90); },
  hook()   { tone(330, 0.14, 'square', 0.04, 660); noiseBurst(0.2, 0.08, 1400); },
  creak(tension) { tone(90 + tension * 2.2, 0.09, 'sawtooth', 0.012 + tension / 4000); },
  snap()   { noiseBurst(0.12, 0.16, 3200); tone(1200, 0.25, 'sine', 0.06, 300); },
  caught(rarity) {
    const base = 523 * Math.pow(1.122, rarity);
    [0, 4, 7, 12].forEach((step, i) =>
      setTimeout(() => tone(base * Math.pow(2, step / 12), 0.4, 'triangle', 0.08), i * 95));
    noiseBurst(0.5, 0.07, 700);
  },
  coin()   { tone(1568, 0.1, 'square', 0.035); setTimeout(() => tone(2093, 0.22, 'square', 0.035), 70); },
  page()   { noiseBurst(0.14, 0.05, 1800); },
};
