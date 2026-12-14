/**
 * SantaMagic — English Christmas Medley Remix & Interactive Sound Engine
 * Combines 5 properly licensed English Christmas MP3 recordings (CC BY 3.0 / 4.0)
 * in a continuous crossfading medley remix with Web Audio API SFX,
 * Santa greeting voiceover (Web Speech API), and procedural synth fallback.
 *
 * Music Credits: Kevin MacLeod (incompetech.com) — CC BY 3.0 / 4.0
 */
(function (global) {
  'use strict';

  const SESSION_KEY = 'santamagic_audio_pref_v2';

const MEDLEY_PLAYLIST = [
  {
    title: 'Upbeat Christmas Pop',
    src: 'assets/audio/christmas-pop-vocals.mp3',
    segmentSeconds: 120
  },
  {
    title: "It's Christmas",
    src: 'assets/audio/its-christmas-vocals.mp3',
    segmentSeconds: 120
  },
  {
    title: 'Christmas Carols',
    src: 'assets/audio/christmas-carols-vocals.mp3',
    segmentSeconds: 120
  },
    {
      title: 'Jingle Bells — Glockenspiel Finale',
      src: 'assets/audio/jingle-bells.mp3',
      segmentSeconds: 52
    },
    {
      title: 'Silent Night — Midnight Piano',
      src: 'assets/audio/silent-night.mp3',
      segmentSeconds: 60
    }
  ];

  class SantaAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;

      this.isPlaying = false;
      this.isMuted = false;
      this.volume = 0.65;
      this.hasUserActivated = false;

      // Dual-deck HTMLAudio medley for smooth crossfade without CORS issues on file://
      this.trackIndex = 0;
      this.activeDeckIdx = 0;
      this.decks = [this.createDeck(), this.createDeck()];
      this.usingFallbackSynth = false;
      this.medleyTimer = null;
      this.fadeRafs = [null, null];

      // Fallback synth scheduler
      this.schedulerTimer = null;
      this.stepIndex = 0;

      this.loadSessionPrefs();
      this.bindUI();
    }

    createDeck() {
      const audio = new Audio();
      audio.preload = 'none';
      audio.volume = 0;
      audio.addEventListener('ended', () => {
        if (this.isPlaying && !this.usingFallbackSynth) {
          this.nextTrack();
        }
      });
      return audio;
    }

    loadSessionPrefs() {
      try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.volume === 'number') this.volume = Math.max(0, Math.min(1, parsed.volume));
        if (typeof parsed.isMuted === 'boolean') this.isMuted = parsed.isMuted;
      } catch (_) {}
    }

    saveSessionPrefs() {
      try {
        sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            isPlaying: this.isPlaying,
            isMuted: this.isMuted,
            volume: this.volume
          })
        );
      } catch (_) {}
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.gain.value = 0.55;
      this.sfxGain.gain.value = 0.72;
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      return true;
    }

    bindUI() {
      this.playBtn = document.getElementById('music-toggle-btn');
      this.nextBtn = document.getElementById('music-next-btn');
      this.muteBtn = document.getElementById('mute-toggle-btn');
      this.volumeSlider = document.getElementById('volume-slider');
      this.barsEl = document.getElementById('audio-bars');
      this.trackTitleEl = document.getElementById('audio-track-title');
      this.stateLabel = document.getElementById('audio-state-label');

      if (this.volumeSlider) {
        this.volumeSlider.value = String(Math.round(this.volume * 100));
        this.volumeSlider.addEventListener('input', (e) => {
          this.setVolume(Number(e.target.value) / 100);
        });
      }

      if (this.playBtn) {
        this.playBtn.addEventListener('click', () => {
          this.hasUserActivated = true;
          this.toggleMusic();
        });
      }

      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', () => {
          this.hasUserActivated = true;
          if (!this.isPlaying) {
            this.startMusic();
          } else {
            this.nextTrack();
          }
        });
      }

      if (this.muteBtn) {
        this.muteBtn.addEventListener('click', () => {
          this.hasUserActivated = true;
          this.toggleMute();
        });
      }

      this.updateUI();
    }

    updateUI() {
      if (this.playBtn) {
        const playIcon = this.playBtn.querySelector('.icon-play');
        const pauseIcon = this.playBtn.querySelector('.icon-pause');
        if (playIcon && pauseIcon) {
          playIcon.classList.toggle('hidden', this.isPlaying);
          pauseIcon.classList.toggle('hidden', !this.isPlaying);
        }
        this.playBtn.setAttribute('aria-label', this.isPlaying ? 'Pause Christmas music' : 'Play Christmas music');
      }

      if (this.muteBtn) {
        const unmuted = this.muteBtn.querySelector('.icon-unmuted');
        const muted = this.muteBtn.querySelector('.icon-muted');
        if (unmuted && muted) {
          unmuted.classList.toggle('hidden', this.isMuted);
          muted.classList.toggle('hidden', !this.isMuted);
        }
      }

      if (this.barsEl) {
        this.barsEl.classList.toggle('playing', this.isPlaying && !this.isMuted);
      }

      if (this.trackTitleEl) {
        const current = MEDLEY_PLAYLIST[this.trackIndex];
        this.trackTitleEl.textContent = this.usingFallbackSynth
          ? 'Midnight Carol (Synth)'
          : current
          ? current.title
          : 'Christmas Medley Remix';
      }

      if (this.stateLabel) {
        if (this.isMuted) {
          this.stateLabel.textContent = 'Muted';
        } else if (this.isPlaying) {
          this.stateLabel.textContent = 'Playing Medley Remix';
        } else {
          this.stateLabel.textContent = 'Click to Play';
        }
      }
    }

    fadeDeck(deckIdx, targetVol, durationMs, onComplete) {
      if (this.fadeRafs[deckIdx]) {
        cancelAnimationFrame(this.fadeRafs[deckIdx]);
      }
      const deck = this.decks[deckIdx];
      const startVol = deck.volume;
      const startTime = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        deck.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * eased));
        if (t < 1) {
          this.fadeRafs[deckIdx] = requestAnimationFrame(step);
        } else {
          this.fadeRafs[deckIdx] = null;
          if (onComplete) onComplete();
        }
      };

      this.fadeRafs[deckIdx] = requestAnimationFrame(step);
    }

    getTargetMusicVolume() {
      return this.isMuted ? 0 : Math.max(0, Math.min(1, this.volume * 0.78));
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      if (this.volume > 0 && this.isMuted) {
        this.isMuted = false;
      }

      const activeDeck = this.decks[this.activeDeckIdx];
      if (this.isPlaying && !this.usingFallbackSynth && activeDeck) {
        this.fadeDeck(this.activeDeckIdx, this.getTargetMusicVolume(), 120);
      }

      if (this.masterGain && this.ctx) {
        const target = this.isMuted ? 0 : this.volume;
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.08);
      }

      this.saveSessionPrefs();
      this.updateUI();
    }

    toggleMute() {
      this.ensureContext();
      this.isMuted = !this.isMuted;

      if (this.isPlaying && !this.usingFallbackSynth) {
        this.fadeDeck(this.activeDeckIdx, this.getTargetMusicVolume(), 220);
      }

      if (this.masterGain && this.ctx) {
        const target = this.isMuted ? 0 : this.volume;
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.12);
      }

      if (this.isMuted && global.speechSynthesis) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
      }

      this.saveSessionPrefs();
      this.updateUI();
    }

    playDeckTrack(idx, crossfade = true) {
      clearTimeout(this.medleyTimer);
      const track = MEDLEY_PLAYLIST[idx % MEDLEY_PLAYLIST.length];
      if (!track) return;

      const prevIdx = this.activeDeckIdx;
      const nextIdx = crossfade ? (prevIdx + 1) % 2 : prevIdx;
      const nextDeck = this.decks[nextIdx];
      const prevDeck = this.decks[prevIdx];

      nextDeck.src = track.src;
      nextDeck.currentTime = 0;
      nextDeck.volume = 0;

      const playPromise = nextDeck.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.usingFallbackSynth = false;
            this.activeDeckIdx = nextIdx;
            this.fadeDeck(nextIdx, this.getTargetMusicVolume(), crossfade ? 1800 : 1200);
            if (crossfade && prevIdx !== nextIdx && !prevDeck.paused) {
              this.fadeDeck(prevIdx, 0, 1800, () => prevDeck.pause());
            }
            this.scheduleMedleyCrossfade(track.segmentSeconds);
            this.updateUI();
          })
          .catch(() => {
            this.activateFallbackSynth();
          });
      }
    }

    scheduleMedleyCrossfade(seconds) {
      clearTimeout(this.medleyTimer);
      this.medleyTimer = setTimeout(() => {
        if (this.isPlaying && !this.usingFallbackSynth) {
          this.nextTrack();
        }
      }, seconds * 1000);
    }

    nextTrack() {
      this.trackIndex = (this.trackIndex + 1) % MEDLEY_PLAYLIST.length;
      this.playDeckTrack(this.trackIndex, true);
      this.updateUI();
    }

    activateFallbackSynth() {
      if (this.usingFallbackSynth) return;
      this.usingFallbackSynth = true;
      this.ensureContext();
      if (this.musicGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(0.01, now);
        this.musicGain.gain.linearRampToValueAtTime(0.55, now + 0.9);
      }
      this.scheduleNextMeasure();
      this.updateUI();
    }

    startMusic() {
      this.hasUserActivated = true;
      this.ensureContext();

      // Never restart if already playing!
      if (this.isPlaying) return;

      this.isPlaying = true;
      const activeDeck = this.decks[this.activeDeckIdx];

      if (!this.usingFallbackSynth && activeDeck && activeDeck.src) {
        const p = activeDeck.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.fadeDeck(this.activeDeckIdx, this.getTargetMusicVolume(), 900);
            const track = MEDLEY_PLAYLIST[this.trackIndex];
            this.scheduleMedleyCrossfade(track ? track.segmentSeconds : 55);
          }).catch(() => this.activateFallbackSynth());
        }
      } else {
        this.playDeckTrack(this.trackIndex, false);
      }

      this.saveSessionPrefs();
      this.updateUI();
    }

    pauseMusic() {
      this.isPlaying = false;
      clearTimeout(this.medleyTimer);
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;

      this.decks.forEach((d, idx) => {
        if (!d.paused) {
          this.fadeDeck(idx, 0, 350, () => d.pause());
        }
      });

      if (this.musicGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.linearRampToValueAtTime(0.001, now + 0.35);
      }

      this.saveSessionPrefs();
      this.updateUI();
    }

    toggleMusic() {
      if (this.isPlaying) {
        this.pauseMusic();
      } else {
        this.startMusic();
      }
    }

    /* ---------------- Santa Voiceover (Web Speech API) ---------------- */
    playIntroVoiceover() {
      this.hasUserActivated = true;
      if (this.isMuted) return;
      this.ensureContext();

      this.playSleighBells();
      setTimeout(() => this.playStarBurst(), 280);

      if (!('speechSynthesis' in global)) return;
      try {
        global.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          'Ho, ho, ho! Merry Christmas, and a very Happy New Year! May your days be filled with love, laughter, happiness, and endless Christmas magic.'
        );
        utter.lang = 'en-US';
        utter.rate = 0.88;
        utter.pitch = 0.82;
        utter.volume = Math.min(1, this.volume + 0.15);

        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        const preferred = voices.find(
          (v) => v.lang && v.lang.startsWith('en') && /david|george|daniel|mark|google us english/i.test(v.name)
        );
        if (preferred) utter.voice = preferred;
        global.speechSynthesis.speak(utter);
      } catch (_) {}
    }

    playIntroTransition() {
      this.hasUserActivated = true;
      if (this.isMuted || !this.ensureContext()) return;
      this.playStarBurst();
      setTimeout(() => this.playSleighBells(), 180);
    }

    /* ---------------- Fallback Web Audio Synth (if MP3s unavailable) ---------------- */
    scheduleNextMeasure() {
      if (!this.isPlaying || !this.usingFallbackSynth || !this.ctx) return;

      const N = {
        D3: 146.83, G3: 196.00, A3: 220.00, B3: 246.94,
        D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88, Cs5: 554.37,
        D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77
      };

      const progression = [
        { pad: [N.D3, N.Fs4, N.A4, N.Cs5], arp: [N.D4, N.Fs4, N.A4, N.D5, N.Fs5, N.A5], mel: [N.Fs5, N.A5, N.Fs5] },
        { pad: [N.G3, N.G4, N.B4, N.D5],  arp: [N.G3, N.B4, N.D5, N.G5, N.B5, N.G5],  mel: [N.G5, N.Fs5, N.D5] },
        { pad: [N.B3, N.D4, N.Fs4, N.A4], arp: [N.B3, N.D4, N.Fs4, N.B4, N.D5, N.Fs5], mel: [N.E5, N.Fs5, N.A5] },
        { pad: [N.A3, N.E4, N.A4, N.Cs5], arp: [N.A3, N.E4, N.A4, N.Cs5, N.E5, N.A5], mel: [N.E5, N.Cs5, N.A4] }
      ];

      const bar = progression[this.stepIndex % progression.length];
      const beat = 0.62;
      const barDuration = beat * 3;
      const t0 = this.ctx.currentTime + 0.05;

      bar.pad.forEach((freq) => this.playPadNote(freq, t0, barDuration * 0.96, 0.045));
      bar.arp.forEach((freq, idx) => this.playCelestaNote(freq, t0 + idx * (beat * 0.5), 0.7, 0.06));
      bar.mel.forEach((freq, idx) => this.playCelestaNote(freq, t0 + idx * beat, 1.05, 0.11));
      this.playSleighBellPulse(t0, 0.025, this.musicGain);

      this.stepIndex += 1;
      this.schedulerTimer = setTimeout(() => this.scheduleNextMeasure(), barDuration * 1000);
    }

    playPadNote(freq, startTime, duration, peakGain) {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + duration * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }

    playCelestaNote(freq, startTime, duration, peakGain, dest) {
      if (!this.ctx) return;
      const targetDest = dest || this.musicGain;
      if (!targetDest) return;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      const g2 = this.ctx.createGain();
      g2.gain.value = 0.22;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(targetDest);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.04);
      osc2.stop(startTime + duration + 0.04);
    }

    playSleighBellPulse(startTime, peakGain, dest) {
      if (!this.ctx || !dest) return;
      const freqs = [2840, 3490, 4180, 5120];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f + idx * 35, startTime + idx * 0.012);
        gain.gain.setValueAtTime(0.0001, startTime + idx * 0.012);
        gain.gain.linearRampToValueAtTime(peakGain, startTime + idx * 0.012 + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + idx * 0.012 + 0.24);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(startTime + idx * 0.012);
        osc.stop(startTime + idx * 0.012 + 0.28);
      });
    }

    /* ---------------- Interactive Sound Effects ---------------- */
    canPlaySfx() {
      if (this.isMuted) return false;
      if (!this.hasUserActivated) return false;
      return this.ensureContext();
    }

    playSleighBells() {
      if (!this.canPlaySfx()) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 4; i++) {
        this.playSleighBellPulse(now + i * 0.14, 0.065 - i * 0.01, this.sfxGain);
      }
    }

    playChime(index = 0) {
      if (!this.hasUserActivated) this.hasUserActivated = true;
      if (this.isMuted || !this.ensureContext()) return;
      const scale = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51, 1479.98, 1760.0, 1975.53];
      const freq = scale[Math.abs(index) % scale.length];
      const now = this.ctx.currentTime;
      this.playCelestaNote(freq, now, 1.2, 0.22, this.sfxGain);
      this.playCelestaNote(freq * 1.5, now + 0.06, 0.9, 0.09, this.sfxGain);
    }

    playSparkle() {
      if (this.isMuted || !this.hasUserActivated || !this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const notes = [1174.66, 1479.98, 1760.0, 2349.32];
      notes.forEach((f, idx) => {
        this.playCelestaNote(f, now + idx * 0.045, 0.55, 0.1, this.sfxGain);
      });
    }

    playGiftOpen() {
      this.hasUserActivated = true;
      if (this.isMuted || !this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const arpeggio = [587.33, 739.99, 880.0, 1174.66, 1479.98];
      arpeggio.forEach((f, i) => {
        this.playCelestaNote(f, now + i * 0.07, 1.15, 0.18, this.sfxGain);
      });
      this.playSleighBellPulse(now + 0.12, 0.04, this.sfxGain);
    }

    playStarBurst() {
      this.hasUserActivated = true;
      if (this.isMuted || !this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const chord = [587.33, 739.99, 880.0, 1108.73, 1318.51, 1760.0];
      chord.forEach((f, i) => {
        this.playCelestaNote(f, now + i * 0.055, 1.7, 0.16, this.sfxGain);
      });
    }

    playCelebration() {
      this.hasUserActivated = true;
      if (this.isMuted || !this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const fanfare = [587.33, 587.33, 880.0, 739.99, 880.0, 1174.66, 1479.98];
      const offsets = [0, 0.16, 0.34, 0.52, 0.68, 0.88, 1.1];
      fanfare.forEach((f, idx) => {
        this.playCelestaNote(f, now + offsets[idx], 1.4, 0.22, this.sfxGain);
      });
      for (let i = 0; i < 6; i++) {
        this.playSleighBellPulse(now + i * 0.18, 0.045, this.sfxGain);
      }
    }
  }

  global.SantaAudio = new SantaAudioEngine();
})(window);
