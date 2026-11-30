// ============================================================
// REWINDTV — SOUND ENGINE
// All sounds generated via Web Audio API — no external files
// ============================================================

const Sound = (() => {
  let ctx = null;
  let masterGain = null;
  let enabled = true;
  let initialized = false;

  // Lazy init — browsers require user gesture before AudioContext
  function init() {
    if (initialized) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.7;
      masterGain.connect(ctx.destination);
      initialized = true;
    } catch (e) {
      console.warn('[Sound] Web Audio not available:', e);
      enabled = false;
    }
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  // ---- Utility: create oscillator burst ----
  function osc(type, freq, duration, gainVal = 0.3, detune = 0) {
    if (!enabled || !initialized) return;
    resume();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (detune) o.detune.setValueAtTime(detune, ctx.currentTime);
    g.gain.setValueAtTime(gainVal, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    o.connect(g);
    g.connect(masterGain);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + duration);
  }

  // ---- White noise buffer ----
  function createNoiseBuffer(duration) {
    const sampleRate = ctx.sampleRate;
    const samples = sampleRate * duration;
    const buffer = ctx.createBuffer(1, samples, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples; i++) {
      data[i] = (Math.random() * 2 - 1);
    }
    return buffer;
  }

  function noise(duration, gainVal = 0.2, highpass = 0) {
    if (!enabled || !initialized) return;
    resume();
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    if (highpass > 0) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = highpass;
      source.connect(filter);
      filter.connect(g);
    } else {
      source.connect(g);
    }

    g.connect(masterGain);
    source.start(ctx.currentTime);
    source.stop(ctx.currentTime + duration);
  }

  // ============================================================
  // PUBLIC SOUND EVENTS
  // ============================================================

  const sounds = {

    // CRT warmup hum — low drone that fades in then out
    crtPowerOn() {
      if (!enabled || !initialized) return;
      resume();

      // Initial electrical buzz
      noise(0.15, 0.5, 2000);

      // Rising hum
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(40, ctx.currentTime);
      o.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.4);
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.3);
      g.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.5);
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 3);
      o.connect(g);
      g.connect(masterGain);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 3);

      // Click
      setTimeout(() => sounds.mechanicalClick(), 50);
    },

    // Channel switch static crackle
    channelSwitch() {
      if (!enabled || !initialized) return;
      resume();

      // White noise burst
      noise(0.25, 0.6, 500);

      // VHF beep
      setTimeout(() => {
        osc('square', 1200, 0.08, 0.15);
        osc('square', 800, 0.06, 0.1);
      }, 60);

      // Second crackle
      setTimeout(() => noise(0.12, 0.3, 300), 120);
    },

    // Remote rubber-dome button click
    remoteClick() {
      if (!enabled || !initialized) return;
      resume();
      noise(0.04, 0.18, 1500);
      osc('square', 600, 0.03, 0.08);
    },

    // Mechanical click (era selector dial, power button)
    mechanicalClick() {
      if (!enabled || !initialized) return;
      resume();
      noise(0.025, 0.25, 2000);
      osc('sawtooth', 200, 0.025, 0.1);
    },

    // VHS rewind squeak (hover on show)
    vhsSqueak() {
      if (!enabled || !initialized) return;
      resume();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(800, ctx.currentTime);
      o.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.06);
      o.frequency.linearRampToValueAtTime(900, ctx.currentTime + 0.12);
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
      o.connect(g);
      g.connect(masterGain);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 0.15);
    },

    // Cassette insert + mechanical clunk (marathon mode)
    cassetteInsert() {
      if (!enabled || !initialized) return;
      resume();
      noise(0.08, 0.35, 800);
      setTimeout(() => noise(0.12, 0.4, 600), 80);
      setTimeout(() => osc('square', 300, 0.05, 0.12), 180);
    },

    // CRT power OFF — descending whine + static fade
    crtPowerOff() {
      if (!enabled || !initialized) return;
      resume();

      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(800, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 1.2);
      g.gain.setValueAtTime(0.2, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
      o.connect(g);
      g.connect(masterGain);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 1.4);

      noise(0.3, 0.15, 1000);
    },

    // Sign-off tone (TV station closing)
    signOff() {
      if (!enabled || !initialized) return;
      resume();

      // Descending tones
      [880, 660, 440, 220].forEach((freq, i) => {
        setTimeout(() => osc('sine', freq, 0.8, 0.15), i * 300);
      });

      // Static fade
      setTimeout(() => noise(1.5, 0.2, 200), 1200);
    },

    // 8-bit fanfare (Konami code)
    konamiFanfare() {
      if (!enabled || !initialized) return;
      resume();

      const melody = [
        [262, 0], [330, 100], [392, 200], [523, 300],
        [660, 400], [784, 500], [1047, 600]
      ];

      melody.forEach(([freq, delay]) => {
        setTimeout(() => osc('square', freq, 0.2, 0.12), delay);
      });
    },

    // System startup chime (easter egg activation)
    startupChime() {
      if (!enabled || !initialized) return;
      resume();

      const chime = [523, 659, 784, 1047];
      chime.forEach((freq, i) => {
        setTimeout(() => osc('sine', freq, 0.5, 0.1), i * 120);
      });
    },

    // Dial click (era/lang selector)
    dialClick() {
      if (!enabled || !initialized) return;
      resume();
      noise(0.02, 0.2, 3000);
      osc('square', 400, 0.02, 0.08);
    },

    // Boot progress tick
    bootTick() {
      if (!enabled || !initialized) return;
      resume();
      osc('square', 880, 0.015, 0.04);
    },

    // Surprise Me randomize sound
    surpriseMe() {
      if (!enabled || !initialized) return;
      resume();

      // Rapid clicks
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          noise(0.03, 0.2, 2000);
        }, i * 40);
      }

      // Final pop
      setTimeout(() => {
        osc('square', 1047, 0.1, 0.15);
        osc('square', 1319, 0.08, 0.12);
      }, 360);
    },

    // Channel bumper sting — brief tone drop, like a station ID jingle
    bumperTone() {
      if (!enabled || !initialized) return;
      resume();
      osc('square', 660, 0.15, 0.14);
      setTimeout(() => osc('square', 990, 0.12, 0.12), 90);
      setTimeout(() => noise(0.06, 0.15, 1200), 180);
    },

    // Ambient CRT hum (very low, continuous)
    startAmbient() {
      if (!enabled || !initialized) return;
      resume();

      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 60; // 60Hz mains hum
      g.gain.value = 0.025;
      o.connect(g);
      g.connect(masterGain);
      o.start();

      // Store ref to stop later
      Sound._ambientOsc = o;
      Sound._ambientGain = g;
    },

    stopAmbient() {
      if (Sound._ambientOsc) {
        try {
          Sound._ambientOsc.stop();
          Sound._ambientOsc = null;
        } catch(e) {}
      }
    }
  };

  // Public API
  return {
    init,
    resume,
    ...sounds,
    setVolume(v) {
      if (masterGain) masterGain.gain.value = Math.max(0, Math.min(1, v));
    },
    toggle() {
      enabled = !enabled;
      if (masterGain) {
        masterGain.gain.value = enabled ? 0.7 : 0;
      }
      return enabled;
    },
    isEnabled: () => enabled
  };
})();
