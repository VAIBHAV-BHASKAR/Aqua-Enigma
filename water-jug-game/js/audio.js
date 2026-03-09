/**
 * audio.js — Procedural sound effects using Web Audio API
 *
 * All sounds are generated programmatically — no audio files needed.
 * Uses oscillators, noise, and filters to create water-like sounds.
 */

const Audio = (() => {
  let ctx = null;
  let musicGain = null;
  let musicOscillators = [];
  let musicPlaying = false;

  function getContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function canPlay() {
    return Storage.getSetting('sfx') !== false;
  }

  function canPlayMusic() {
    return Storage.getSetting('music') === true;
  }

  /**
   * Create a white noise buffer for water-like sounds
   */
  function createNoiseBuffer(duration = 1) {
    const ac = getContext();
    const bufferSize = ac.sampleRate * duration;
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Water pouring sound — filtered noise with pitch modulation
   */
  function playPour() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    const noise = ac.createBufferSource();
    noise.buffer = createNoiseBuffer(0.8);

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.linearRampToValueAtTime(1200, now + 0.3);
    filter.frequency.linearRampToValueAtTime(600, now + 0.7);
    filter.Q.value = 2;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gain.gain.setValueAtTime(0.15, now + 0.5);
    gain.gain.linearRampToValueAtTime(0, now + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    noise.start(now);
    noise.stop(now + 0.8);
  }

  /**
   * Splash sound — burst of filtered noise
   */
  function playSplash() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    const noise = ac.createBufferSource();
    noise.buffer = createNoiseBuffer(0.5);

    const filter = ac.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.linearRampToValueAtTime(500, now + 0.4);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    noise.start(now);
    noise.stop(now + 0.5);
  }

  /**
   * Fill sound — rising tone + water noise
   */
  function playFill() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    // Rising tone
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(400, now + 0.6);

    const oscGain = ac.createGain();
    oscGain.gain.setValueAtTime(0.05, now);
    oscGain.gain.linearRampToValueAtTime(0.08, now + 0.3);
    oscGain.gain.linearRampToValueAtTime(0, now + 0.6);

    osc.connect(oscGain);
    oscGain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.6);

    // Water noise
    const noise = ac.createBufferSource();
    noise.buffer = createNoiseBuffer(0.7);
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    filter.Q.value = 1;

    const nGain = ac.createGain();
    nGain.gain.setValueAtTime(0, now);
    nGain.gain.linearRampToValueAtTime(0.1, now + 0.1);
    nGain.gain.linearRampToValueAtTime(0, now + 0.7);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ac.destination);
    noise.start(now);
    noise.stop(now + 0.7);
  }

  /**
   * Empty sound — descending tone + splash
   */
  function playEmpty() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.5);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.5);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.5);

    playSplash();
  }

  /**
   * Click sound — short blip
   */
  function playClick() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 600;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * Win chime — ascending arpeggio
   */
  function playWin() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const gain = ac.createGain();
      const start = now + i * 0.15;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.05);
      gain.gain.setValueAtTime(0.12, start + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.8);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(start);
      osc.stop(start + 0.8);
    });
  }

  /**
   * Star reveal sound
   */
  function playStar() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.linearRampToValueAtTime(1320, now + 0.15);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /**
   * Hint sound — gentle bell
   */
  function playHint() {
    if (!canPlay()) return;
    const ac = getContext();
    const now = ac.currentTime;

    [880, 1108.73].forEach((freq, i) => {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + 0.6);
    });
  }

  /**
   * Ambient background music — gentle drones and soft tones
   */
  function startMusic() {
    if (!canPlayMusic() || musicPlaying) return;
    const ac = getContext();
    musicPlaying = true;

    musicGain = ac.createGain();
    musicGain.gain.value = 0.03;
    musicGain.connect(ac.destination);

    // Soft pad drone
    const freqs = [130.81, 196.00, 261.63]; // C3, G3, C4
    freqs.forEach(freq => {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const lfo = ac.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.1 + Math.random() * 0.1;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 2;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;

      osc.connect(filter);
      filter.connect(musicGain);
      osc.start();
      lfo.start();
      musicOscillators.push(osc, lfo);
    });
  }

  function stopMusic() {
    musicPlaying = false;
    musicOscillators.forEach(osc => {
      try { osc.stop(); } catch {}
    });
    musicOscillators = [];
  }

  function toggleMusic(on) {
    if (on) startMusic();
    else stopMusic();
  }

  /**
   * Initialize audio context on first user interaction
   */
  function init() {
    const handler = () => {
      getContext();
      document.removeEventListener('click', handler);
      document.removeEventListener('touchstart', handler);
    };
    document.addEventListener('click', handler);
    document.addEventListener('touchstart', handler);
  }

  return {
    init,
    playPour,
    playSplash,
    playFill,
    playEmpty,
    playClick,
    playWin,
    playStar,
    playHint,
    startMusic,
    stopMusic,
    toggleMusic
  };
})();
