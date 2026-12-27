/* =====================================================================
   Unicorn Doctor — Synthesized Web Audio Sound Engine
   Zero external audio files needed; works 100% offline on iOS Safari!
   ===================================================================== */

const SoundFX = (() => {
  let ctx = null;
  let muted = false;
  let lastRubTime = 0;

  try {
    muted = localStorage.getItem('unicorn_doc_muted') === '1';
  } catch (_) {}

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.14, type = 'sine', gainPeak = 0.12, slideTo = null, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      try {
        localStorage.setItem('unicorn_doc_muted', muted ? '1' : '0');
      } catch (_) {}
      if (!muted) {
        playTone(587.33, 0.12, 'triangle', 0.1);
        playTone(880, 0.16, 'triangle', 0.09, null, 0.07);
      }
      return muted;
    },
    unlock: () => {
      ensureContext();
    },
    click: () => {
      playTone(660, 0.08, 'triangle', 0.09, 780);
    },
    selectTool: () => {
      playTone(523.25, 0.09, 'sine', 0.1, 659.25);
    },
    bubble: () => {
      const now = Date.now();
      if (now - lastRubTime < 110) return;
      lastRubTime = now;
      const base = 420 + Math.random() * 280;
      playTone(base, 0.1, 'sine', 0.075, base * 1.45);
    },
    brush: () => {
      const now = Date.now();
      if (now - lastRubTime < 130) return;
      lastRubTime = now;
      const notes = [523.25, 587.33, 659.25, 783.99, 880];
      const n = notes[Math.floor(Math.random() * notes.length)];
      playTone(n, 0.11, 'triangle', 0.065, n * 1.08);
    },
    sparkle: () => {
      const now = Date.now();
      if (now - lastRubTime < 120) return;
      lastRubTime = now;
      const notes = [783.99, 1046.5, 1174.66, 1318.5];
      const n = notes[Math.floor(Math.random() * notes.length)];
      playTone(n, 0.16, 'sine', 0.065);
    },
    bandaid: () => {
      playTone(440, 0.08, 'triangle', 0.11, 554.37);
      playTone(659.25, 0.14, 'sine', 0.11, 880, 0.08);
    },
    heartbeat: () => {
      const now = Date.now();
      if (now - lastRubTime < 420) return;
      lastRubTime = now;
      playTone(135, 0.11, 'sine', 0.18, 92);
      playTone(155, 0.13, 'sine', 0.15, 100, 0.14);
    },
    potion: () => {
      const now = Date.now();
      if (now - lastRubTime < 150) return;
      lastRubTime = now;
      playTone(392, 0.12, 'sine', 0.08, 784);
      playTone(587.33, 0.14, 'sine', 0.06, 1046.5, 0.06);
    },
    stepDone: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        playTone(freq, 0.18, 'triangle', 0.1, null, i * 0.075);
      });
    },
    wrongTool: () => {
      playTone(290, 0.12, 'sine', 0.06, 240);
    },
    celebrate: () => {
      const melody = [
        [523.25, 0.0],
        [659.25, 0.1],
        [783.99, 0.2],
        [1046.5, 0.32],
        [783.99, 0.44],
        [1046.5, 0.54],
        [1318.51, 0.68]
      ];
      melody.forEach(([freq, delay], i) => {
        playTone(freq, i === melody.length - 1 ? 0.45 : 0.18, 'triangle', 0.11, null, delay);
      });
    }
  };
})();
