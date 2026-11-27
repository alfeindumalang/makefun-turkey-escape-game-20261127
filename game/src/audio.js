// Turkey Escape — every sound is a WebAudio oscillator beep.
// No audio files, no network: the helper builds short tones on the fly and
// a single muted flag silences them all.

export function makeAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, seconds, type, volume, when = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      tone(320, 0.12, 'sine', 0.12);
      tone(520, 0.1, 'sine', 0.08, 0.05);
    },
    collect() {
      tone(880, 0.08, 'triangle', 0.12);
      tone(1318, 0.1, 'triangle', 0.1, 0.06);
    },
    feather() {
      tone(660, 0.09, 'triangle', 0.12);
      tone(990, 0.09, 'triangle', 0.12, 0.07);
      tone(1320, 0.14, 'triangle', 0.12, 0.14);
    },
    stumble() {
      tone(180, 0.22, 'sawtooth', 0.14);
      tone(120, 0.25, 'sawtooth', 0.12, 0.08);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.12));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.2, 'sawtooth', 0.1, i * 0.15));
    },
    click() {
      tone(700, 0.05, 'square', 0.06);
    },
  };
}
