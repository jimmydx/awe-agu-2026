"use strict";

const film = document.querySelector("#film");
const stage = document.querySelector("#player");
const playButton = document.querySelector("#play-film");
const overlay = document.querySelector("#play-overlay");
const fullScreenButton = document.querySelector("#full-screen");
const exitFullScreenButton = document.querySelector("#exit-full-screen");
const playbackError = document.querySelector("#media-error");
const chapters = [...document.querySelectorAll(".chapter")];
let filmStarted = false;

function updatePlayback() {
  const playing = !film.paused && !film.ended;
  const label = playing ? "Pause film" : "Play film";
  if (playButton.textContent !== label) playButton.textContent = label;
  overlay.hidden = filmStarted;
  if (film.controls !== filmStarted) film.controls = filmStarted;
  const current = filmStarted
    ? chapters.filter((chapter) => film.currentTime >= Number(chapter.dataset.start)).pop()
    : undefined;
  for (const chapter of chapters) {
    if (chapter === current) {
      chapter.setAttribute("aria-current", "true");
    } else {
      chapter.removeAttribute("aria-current");
    }
  }
}

function playFilm(startAt) {
  playbackError.hidden = true;
  if (typeof startAt === "number") film.currentTime = startAt;
  filmStarted = true;
  updatePlayback();
  film.play().catch((error) => {
    if (error.name === "AbortError") return;
    playbackError.hidden = false;
    filmStarted = false;
    updatePlayback();
  });
}

function exitFullScreen() {
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  return Promise.resolve(exit?.call(document)).catch(() => {});
}

playButton.addEventListener("click", () => {
  if (film.paused || film.ended) playFilm();
  else film.pause();
});

overlay.addEventListener("click", () => {
  playFilm();
  const focusTarget = (document.fullscreenElement || document.webkitFullscreenElement) === stage
    ? film
    : playButton;
  focusTarget.focus({ preventScroll: true });
});

for (const chapter of chapters) {
  chapter.addEventListener("click", () => playFilm(Number(chapter.dataset.start)));
}

for (const event of ["play", "pause", "timeupdate", "seeked"]) {
  film.addEventListener(event, updatePlayback);
}

film.addEventListener("error", () => {
  playbackError.hidden = false;
  updatePlayback();
});

film.addEventListener("ended", () => {
  filmStarted = false;
  if ((document.fullscreenElement || document.webkitFullscreenElement) === stage) {
    exitFullScreen();
  }
  film.load();
  updatePlayback();
});

const requestFullScreen = stage.requestFullscreen || stage.webkitRequestFullscreen;
const fullScreenAvailable = document.fullscreenEnabled || document.webkitFullscreenEnabled;
const supportsNativeFullScreen = typeof film.webkitEnterFullscreen === "function";
fullScreenButton.hidden = !(requestFullScreen && fullScreenAvailable) && !supportsNativeFullScreen;

exitFullScreenButton.addEventListener("click", async () => {
  await exitFullScreen();
  fullScreenButton.focus({ preventScroll: true });
});

fullScreenButton.addEventListener("click", async () => {
  if (requestFullScreen && fullScreenAvailable) {
    try {
      await requestFullScreen.call(stage);
      return;
    } catch {
      // Some Safari versions support full-screen only on the video element.
    }
  }
  if (supportsNativeFullScreen) {
    try {
      film.webkitEnterFullscreen();
      return;
    } catch {
      // The embedded film is still available when the venue blocks full-screen.
    }
  }
  fullScreenButton.hidden = true;
});
