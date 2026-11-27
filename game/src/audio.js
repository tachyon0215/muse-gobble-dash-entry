// Gobble Dash sound: small WebAudio chirps made in code, no audio files to load.
// The context is created lazily on the first user gesture, and every call is safe
// when sound is unavailable or the tab has not been interacted with yet.

export function createSoundBank() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (context) return context;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    } catch {
      context = null;
    }
    return context;
  }

  function chirp(frequencyFrom, frequencyTo, seconds, type, volume) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx || ctx.state === 'suspended') return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequencyFrom, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequencyTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  }

  return {
    unlock() {
      const ctx = ensureContext();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    jump() { chirp(420, 760, 0.14, 'square', 0.05); },
    gobble() {
      chirp(680, 240, 0.11, 'sawtooth', 0.06);
      setTimeout(() => chirp(720, 260, 0.11, 'sawtooth', 0.05), 110);
    },
    collect(golden) { chirp(golden ? 880 : 660, golden ? 1320 : 990, 0.16, 'sine', 0.08); },
    hit() { chirp(220, 70, 0.28, 'sawtooth', 0.1); },
    caught() { chirp(320, 55, 0.7, 'triangle', 0.11); },
    escaped() {
      chirp(523, 523, 0.14, 'sine', 0.08);
      setTimeout(() => chirp(659, 659, 0.14, 'sine', 0.08), 140);
      setTimeout(() => chirp(784, 1046, 0.3, 'sine', 0.09), 280);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
  };
}
