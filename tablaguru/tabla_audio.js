// TablaGuru Web Audio Engine - Low-latency polyphonic Web Audio API driver + mic spectrum analyser (rule-based)
(function () {
  'use strict';

  let audioCtx = null;
  const sampleBuffers = new Map();
  let tanpuraSource = null;
  let tanpuraGain = null;
  let lehraSource = null;
  let lehraGain = null;
  let masterGain = null;

  // Microphone / Real-time DSP Stream
  let micStream = null;
  let micSource = null;
  let analyserNode = null;
  let micDataArray = null;
  let isMicActive = false;

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 1.0;
        masterGain.connect(audioCtx.destination);
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // Auto-resume AudioContext on first user interaction
  const unlockEvents = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'];
  function unlockAudio() {
    ensureAudioContext();
    if (audioCtx && audioCtx.state === 'running') {
      unlockEvents.forEach(function (evt) {
        window.removeEventListener(evt, unlockAudio, true);
      });
    }
  }
  unlockEvents.forEach(function (evt) {
    window.addEventListener(evt, unlockAudio, { passive: true, capture: true });
  });

  window.TablaAudio = {
    init: function () {
      ensureAudioContext();
    },

    loadBuffer: async function (key, arrayBuffer) {
      const ctx = ensureAudioContext();
      if (!ctx) return false;
      try {
        const copy = arrayBuffer.slice(0);
        const decoded = await ctx.decodeAudioData(copy);
        sampleBuffers.set(key, decoded);
        return true;
      } catch (err) {
        console.warn('TablaAudio: Error decoding audio buffer for ' + key, err);
        return false;
      }
    },

    isLoaded: function (key) {
      return sampleBuffers.has(key);
    },

    playSample: function (key, pitchShift, volume) {
      const ctx = ensureAudioContext();
      if (!ctx) return false;
      const buffer = sampleBuffers.get(key);
      if (!buffer) return false;

      try {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const rate = (typeof pitchShift === 'number' && pitchShift > 0) ? pitchShift : 1.0;
        source.playbackRate.value = rate;

        if (typeof volume === 'number' && volume < 1.0) {
          const gain = ctx.createGain();
          gain.gain.value = Math.max(0, Math.min(1, volume));
          source.connect(gain);
          gain.connect(masterGain || ctx.destination);
        } else {
          source.connect(masterGain || ctx.destination);
        }

        source.start(0);
        return true;
      } catch (err) {
        console.warn('TablaAudio: Error playing sample ' + key, err);
        return false;
      }
    },

    playHarmonium: function (midiNote, volume) {
      const ctx = ensureAudioContext();
      if (!ctx) return false;
      const key = 'harmonium_' + midiNote;
      const buffer = sampleBuffers.get(key);
      if (!buffer) return false;

      try {
        if (lehraSource) {
          try {
            lehraSource.stop();
            lehraSource.disconnect();
          } catch (_) {}
          lehraSource = null;
        }

        lehraGain = ctx.createGain();
        lehraGain.gain.value = (typeof volume === 'number') ? Math.max(0, Math.min(1, volume)) : 0.82;
        lehraGain.connect(masterGain || ctx.destination);

        lehraSource = ctx.createBufferSource();
        lehraSource.buffer = buffer;
        lehraSource.connect(lehraGain);
        lehraSource.start(0);
        return true;
      } catch (err) {
        console.warn('TablaAudio: Error playing harmonium note ' + midiNote, err);
        return false;
      }
    },

    setLehraVolume: function (volume) {
      if (lehraGain && audioCtx) {
        lehraGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), audioCtx.currentTime);
      }
    },

    stopLehra: function () {
      if (lehraSource) {
        try {
          lehraSource.stop();
          lehraSource.disconnect();
        } catch (_) {}
        lehraSource = null;
      }
    },

    startTanpura: function (tonic, volume, tuning) {
      const ctx = ensureAudioContext();
      if (!ctx) return false;
      // The second course is tuned to Pa by default, or Ma for ragas that omit
      // the fifth. Unknown values fall back to Pa.
      const course = (String(tuning || 'pa').trim().toLowerCase() === 'ma') ? 'ma' : 'pa';
      const key = 'tanpura_' + String(tonic).trim().toUpperCase() + '_' + course;
      const buffer = sampleBuffers.get(key);
      if (!buffer) return false;

      this.stopTanpura();

      try {
        tanpuraGain = ctx.createGain();
        const vol = (typeof volume === 'number') ? Math.max(0, Math.min(1, volume)) : 0.58;
        tanpuraGain.gain.value = vol;
        tanpuraGain.connect(masterGain || ctx.destination);

        tanpuraSource = ctx.createBufferSource();
        tanpuraSource.buffer = buffer;
        tanpuraSource.loop = true;
        tanpuraSource.connect(tanpuraGain);
        tanpuraSource.start(0);
        return true;
      } catch (err) {
        console.warn('TablaAudio: Error starting tanpura ' + tonic, err);
        return false;
      }
    },

    setTanpuraVolume: function (volume) {
      if (tanpuraGain && audioCtx) {
        tanpuraGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), audioCtx.currentTime);
      }
    },

    stopTanpura: function () {
      if (tanpuraSource) {
        try {
          tanpuraSource.stop();
          tanpuraSource.disconnect();
        } catch (_) {}
        tanpuraSource = null;
      }
    },

    // --- Microphone capture & spectrum analysis ---
    startMicCapture: async function () {
      const ctx = ensureAudioContext();
      if (!ctx) return false;
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          console.warn('TablaAudio: getUserMedia is not supported');
          return false;
        }

        if (micStream) {
          this.stopMicCapture();
        }

        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });

        micSource = ctx.createMediaStreamSource(micStream);
        analyserNode = ctx.createAnalyser();
        analyserNode.fftSize = 1024;
        analyserNode.smoothingTimeConstant = 0.45;
        micSource.connect(analyserNode);

        micDataArray = new Float32Array(analyserNode.frequencyBinCount);
        isMicActive = true;
        return true;
      } catch (err) {
        console.warn('TablaAudio: Failed to initialize microphone capture', err);
        return false;
      }
    },

    stopMicCapture: function () {
      if (micStream) {
        try {
          micStream.getTracks().forEach(function (t) { t.stop(); });
        } catch (_) {}
        micStream = null;
      }
      if (micSource) {
        try { micSource.disconnect(); } catch (_) {}
        micSource = null;
      }
      analyserNode = null;
      micDataArray = null;
      isMicActive = false;
    },

    isMicCapturing: function () {
      return isMicActive && analyserNode !== null;
    },

    getSpectrumMagnitudes: function () {
      if (!isMicActive || !analyserNode || !micDataArray) {
        return [];
      }
      analyserNode.getFloatFrequencyData(micDataArray);
      const binCount = Math.min(128, micDataArray.length);
      const output = new Array(binCount);
      for (let i = 0; i < binCount; i++) {
        const db = micDataArray[i];
        // Normalize dB (-90dB to 0dB) -> [0.0, 1.0]
        output[i] = Math.max(0, Math.min(1, (db + 90) / 90));
      }
      return output;
    },

    getMicRms: function () {
      if (!isMicActive || !analyserNode || !micDataArray) return 0;
      const spectrum = this.getSpectrumMagnitudes();
      if (!spectrum || spectrum.length === 0) return 0;
      let sum = 0;
      for (let i = 0; i < spectrum.length; i++) {
        sum += spectrum[i] * spectrum[i];
      }
      return Math.sqrt(sum / spectrum.length);
    },

    stopAll: function () {
      this.stopTanpura();
      this.stopLehra();
      this.stopMicCapture();
    },
  };
})();
