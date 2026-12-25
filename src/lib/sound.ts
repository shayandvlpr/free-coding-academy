import { getProgress } from './progress.ts';

let audio: AudioContext | undefined;

function note(frequency: number, at: number, length: number, volume = 0.05, type: OscillatorType = 'triangle') {
  const start = audio!.currentTime + at;
  const tone = audio!.createOscillator();
  const gain = audio!.createGain();
  tone.type = type;
  tone.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  tone.connect(gain).connect(audio!.destination);
  tone.start(start);
  tone.stop(start + length);
}

/** صداهای کوتاه، بدون هیچ فایل صوتی */
const SOUNDS = {
  tap: () => note(420, 0, 0.05, 0.03),
  print: () => { note(900, 0, 0.03, 0.02, 'square'); note(700, 0.05, 0.03, 0.02, 'square'); },
  right: () => { note(660, 0, 0.14); note(880, 0.1, 0.22); },
  wrong: () => note(210, 0, 0.18, 0.05),
  finish: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.3)),
};

export function play(name: keyof typeof SOUNDS) {
  if (!getProgress().sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    SOUNDS[name]();
  } catch { /* بدون صدا هم همه‌چیز کار می‌کند */ }
}
