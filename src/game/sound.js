let audioContext = null;
let masterGain = null;

function getContext() {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.4;
    masterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }

  return audioContext;
}

/** Call from a real user gesture so mobile browsers allow audio. */
export function unlockAudio() {
  try {
    getContext();
  } catch {
    // Audio is a nice-to-have.
  }
}

function tone(frequency, options = {}) {
  const {
    start = 0,
    duration = 0.18,
    type = "sine",
    volume = 0.3,
    glideTo = null,
  } = options;

  let context;
  try {
    context = getContext();
  } catch {
    return;
  }
  if (!context) return;

  const startAt = context.currentTime + start;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  if (glideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(glideTo, startAt + duration);
  }

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.03);
}

const SOUNDS = {
  moveX: () => tone(680, { duration: 0.14, volume: 0.2, type: "triangle", glideTo: 520 }),
  moveO: () => tone(420, { duration: 0.16, volume: 0.2, type: "triangle", glideTo: 570 }),
  moveT: () => tone(540, { duration: 0.15, volume: 0.2, type: "sine", glideTo: 740 }),
  moveS: () => tone(300, { duration: 0.16, volume: 0.2, type: "square", glideTo: 240 }),
  win: () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) =>
      tone(frequency, {
        start: index * 0.085,
        duration: 0.5,
        volume: 0.16,
      }),
    );
  },
  lose: () => {
    [392, 329.63, 261.63].forEach((frequency, index) =>
      tone(frequency, {
        start: index * 0.12,
        duration: 0.4,
        volume: 0.14,
        type: "sawtooth",
      }),
    );
  },
  draw: () => {
    [329.63, 392].forEach((frequency, index) =>
      tone(frequency, { start: index * 0.13, duration: 0.35, volume: 0.13 }),
    );
  },
  click: () => tone(880, { duration: 0.05, volume: 0.1, type: "square" }),
  undo: () => tone(600, { duration: 0.16, volume: 0.12, type: "triangle", glideTo: 300 }),
  shuffle: () => tone(520, { duration: 0.14, volume: 0.09, glideTo: 820 }),
  open: () => tone(440, { duration: 0.16, volume: 0.1, glideTo: 880 }),
  error: () => tone(150, { duration: 0.18, volume: 0.16, type: "square" }),
};

export function playSfx(name, enabled = true) {
  if (!enabled) return;
  const sound = SOUNDS[name];
  if (!sound) return;
  try {
    sound();
  } catch {
    // Ignore any WebAudio failures so gameplay is never interrupted.
  }
}
