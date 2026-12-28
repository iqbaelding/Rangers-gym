(function () {
  const AUDIO_SRC = "images/audio.bell.mp3.mp4";
  const STORAGE_KEY = "alboxing_audio_active";
  const MUTE_KEY = "alboxing_sound_muted";
  const TIME_KEY = "alboxing_audio_time";

  const audio = new Audio(AUDIO_SRC);
  audio.preload = "auto";
  audio.loop = true;
  audio.volume = 0.65;
  audio.playsInline = true;

  let ctx = null;
  let muted = localStorage.getItem(MUTE_KEY) === "1";
  let audioBroken = false;
  let playingLock = false;

  audio.addEventListener("error", () => {
    audioBroken = true;
  });

  function getAudioCtx() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, duration = 0.14, type = "triangle", gainPeak = 0.1, delay = 0) {
    const ac = getAudioCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function saveCurrentTime() {
    if (!Number.isNaN(audio.currentTime) && audio.currentTime > 0) {
      sessionStorage.setItem(TIME_KEY, String(audio.currentTime));
    }
  }

  function restoreTimeOnce() {
    const saved = Number(sessionStorage.getItem(TIME_KEY) || "0");
    if (saved > 0 && Number.isFinite(audio.duration) && saved < audio.duration) {
      audio.currentTime = saved;
    }
  }

  audio.addEventListener("loadedmetadata", restoreTimeOnce, { once: true });

  async function playAudio() {
    if (muted || playingLock) return false;
    playingLock = true;
    getAudioCtx();
    restoreTimeOnce();

    try {
      audio.load();
      await audio.play();
      audioBroken = false;
      localStorage.setItem(STORAGE_KEY, "1");
      playingLock = false;
      return true;
    } catch (_) {
      playingLock = false;
      // Fallback bunyi singkat biar user tetap dapat feedback audio di HP
      tone(523.25, 0.12, "triangle", 0.08, 0);
      return false;
    }
  }

  function pauseAudio() {
    saveCurrentTime();
    audio.pause();
    localStorage.setItem(STORAGE_KEY, "0");
  }

  const AlboxingSound = {
    click() {
      tone(620, 0.055, "sine", 0.06);
    },
    submit() {
      tone(587.33, 0.09, "triangle", 0.08, 0);
      tone(880, 0.16, "triangle", 0.09, 0.08);
    },
    bell() {
      if (muted) return;
      if (audioBroken) {
        tone(880, 0.35, "triangle", 0.14, 0);
        tone(1318.5, 0.55, "sine", 0.12, 0.12);
        return;
      }
      const bellAudio = new Audio(AUDIO_SRC);
      bellAudio.volume = 0.85;
      bellAudio.play().catch(() => {
        tone(880, 0.35, "triangle", 0.14, 0);
        tone(1318.5, 0.55, "sine", 0.12, 0.12);
      });
    },
    error() {
      tone(220, 0.18, "sawtooth", 0.07);
    },
    isMuted: () => muted,
    isBroken: () => audioBroken,
    async toggleMute() {
      muted = !muted;
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
      if (muted) {
        pauseAudio();
      } else {
        await playAudio();
        this.click();
      }
      return muted;
    },
    play: playAudio,
    pause: pauseAudio
  };

  window.AlboxingSound = AlboxingSound;

  async function tryUnlockFromGesture() {
    if (muted) return;
    if (!audio.paused) return;
    const ok = await playAudio();
    if (ok) {
      cleanupGestureListeners();
    }
  }

  const gestureEvents = ["touchend", "click", "pointerup", "keydown"];
  function cleanupGestureListeners() {
    gestureEvents.forEach((evt) => {
      window.removeEventListener(evt, tryUnlockFromGesture, true);
    });
  }

  gestureEvents.forEach((evt) => {
    window.addEventListener(evt, tryUnlockFromGesture, { capture: true, passive: true });
  });

  window.addEventListener("pagehide", saveCurrentTime);

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-sound-toggle], #btn-toggle-sound, #global-audio-toggle")) {
      e.preventDefault();
      AlboxingSound.toggleMute();
      return;
    }
    if (e.target.closest("button, a.btn, .nav-link, .ember-nav-link, [role='button']")) {
      AlboxingSound.click();
    }
  });

  document.addEventListener("submit", () => {
    AlboxingSound.submit();
  });
})();
