/**
 * Background Wedding Music Controller
 * Continuously plays the uploaded wedding track (./assets/audio/wedding-music.mp3)
 * whenever the page is open, with automatic interaction unlock if the browser
 * pauses initial unmuted autoplay and a top-right "Turn Off Music" control.
 */
(function () {
  "use strict";

  var toggleBtn = document.getElementById("musicToggle");
  var labelEl = document.getElementById("musicToggleLabel");
  var audioEl = document.getElementById("weddingMusicAudio");
  var toastEl = document.getElementById("toast");

  if (!toggleBtn || !audioEl) return;

  var state = {
    isPlaying: false,
    wantPlaying: true,
    userMuted: false
  };

  var toastTimer = null;

  function showMusicToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  function renderToggleUI(playing) {
    state.isPlaying = Boolean(playing);
    toggleBtn.classList.toggle("is-playing", state.isPlaying);
    toggleBtn.setAttribute("aria-pressed", state.isPlaying ? "true" : "false");
    toggleBtn.setAttribute(
      "aria-label",
      state.isPlaying ? "Turn off background music" : "Turn on background music"
    );
    if (labelEl) {
      labelEl.textContent = state.isPlaying ? "Turn Off Music" : "Turn On Music";
    }
  }

  var unlockEvents = ["pointerdown", "touchstart", "click", "keydown", "wheel"];

  function detachUnlockListeners() {
    unlockEvents.forEach(function (ev) {
      window.removeEventListener(ev, onFirstGesture);
    });
  }

  function startMusic() {
    if (state.userMuted) return;
    state.wantPlaying = true;
    audioEl.muted = false;
    audioEl.volume = 0.75;
    audioEl.loop = true;

    try {
      var playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            renderToggleUI(true);
            detachUnlockListeners();
          })
          .catch(function () {
            renderToggleUI(false);
          });
      } else {
        renderToggleUI(!audioEl.paused);
      }
    } catch (_) {
      renderToggleUI(false);
    }
  }

  function stopMusic(byUser) {
    if (byUser) state.userMuted = true;
    state.wantPlaying = false;
    try {
      audioEl.pause();
    } catch (_) {
      // Ignore pause errors
    }
    renderToggleUI(false);
  }

  audioEl.addEventListener("play", function () {
    renderToggleUI(true);
    detachUnlockListeners();
  });

  audioEl.addEventListener("pause", function () {
    renderToggleUI(false);
  });

  audioEl.addEventListener("canplay", function () {
    if (state.wantPlaying && !state.userMuted && !state.isPlaying) {
      startMusic();
    }
  });

  toggleBtn.addEventListener("click", function () {
    if (state.isPlaying) {
      stopMusic(true);
      showMusicToast("Music turned off");
    } else {
      state.userMuted = false;
      startMusic();
      showMusicToast("Music turned on");
    }
  });

  function onFirstGesture(event) {
    if (event && event.target && toggleBtn.contains(event.target)) return;
    if (state.userMuted || state.isPlaying) {
      detachUnlockListeners();
      return;
    }
    startMusic();
  }

  unlockEvents.forEach(function (ev) {
    window.addEventListener(ev, onFirstGesture, { passive: true });
  });

  renderToggleUI(!audioEl.paused);
  startMusic();
  window.addEventListener("load", function () {
    if (state.wantPlaying && !state.userMuted && !state.isPlaying) {
      startMusic();
    }
  });
})();
