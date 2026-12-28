(function () {
  const AUDIO_SRC = "images/audio.bell.mp3.mp4";
  const STORAGE_KEY = "alboxing_audio_active";
  const MUTE_KEY = "alboxing_sound_muted";
  const TIME_KEY = "alboxing_audio_time";

  const audio = new Audio(AUDIO_SRC);
  audio.preload = "auto";
  audio.loop = true;
  audio.volume = 0.65;

  let ctx = null;
  let muted = localStorage.getItem(MUTE_KEY) === "1";
  let btn = null;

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

  function syncToggleUI() {
    const isOn = !muted && localStorage.getItem(STORAGE_KEY) === "1";
    if (btn) {
      btn.innerHTML = isOn
        ? '<i class="bi bi-volume-up-fill me-1"></i> Sound On'
        : '<i class="bi bi-volume-mute-fill me-1"></i> Sound Off';
      btn.setAttribute("aria-pressed", String(isOn));
    }
    document.querySelectorAll("[data-sound-toggle], #btn-toggle-sound").forEach((el) => {
      el.innerHTML = isOn
        ? '<i class="bi bi-volume-up-fill me-1"></i> Sound'
        : '<i class="bi bi-volume-mute-fill me-1"></i> Muted';
    });
  }

  async function playAudio() {
    if (muted) return false;
    restoreTimeOnce();
    try {
      await audio.play();
      localStorage.setItem(STORAGE_KEY, "1");
      syncToggleUI();
      return true;
    } catch (_) {
      syncToggleUI();
      return false;
    }
  }

  function pauseAudio(keepActiveFlag = false) {
    saveCurrentTime();
    audio.pause();
    if (!keepActiveFlag) {
      localStorage.setItem(STORAGE_KEY, "0");
    }
    syncToggleUI();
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
    async toggleMute() {
      muted = !muted;
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
      if (muted) {
        pauseAudio(false);
      } else {
        await playAudio();
        this.click();
      }
      syncToggleUI();
      return muted;
    },
    play: playAudio,
    pause: () => pauseAudio(false)
  };

  window.AlboxingSound = AlboxingSound;

  function createFloatingButton() {
    const el = document.createElement("button");
    el.id = "global-audio-toggle";
    el.type = "button";
    el.style.cssText = [
      "position:fixed",
      "right:16px",
      "bottom:16px",
      "z-index:1080",
      "background:#120e11",
      "color:#f3f4f6",
      "border:1px solid rgba(239,68,68,0.6)",
      "border-radius:6px",
      "padding:0.45rem 0.78rem",
      "font-size:0.82rem",
      "font-weight:600",
      "cursor:pointer",
      "box-shadow:0 6px 20px rgba(0,0,0,0.45)"
    ].join(";");
    el.addEventListener("click", (e) => {
      e.preventDefault();
      AlboxingSound.toggleMute();
    });
    return el;
  }

  function mountButton() {
    if (!document.body) return;
    if (!btn) btn = createFloatingButton();
    if (!document.getElementById("global-audio-toggle")) {
      document.body.appendChild(btn);
    }
    syncToggleUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountButton);
  } else {
    mountButton();
  }

  if (localStorage.getItem(STORAGE_KEY) === "1" && !muted) {
    const resumeOnInteract = () => {
      playAudio();
    };
    window.addEventListener("pointerdown", resumeOnInteract, { once: true });
    window.addEventListener("keydown", resumeOnInteract, { once: true });
  }

  window.addEventListener("pagehide", saveCurrentTime);

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-sound-toggle], #btn-toggle-sound")) {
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
