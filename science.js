"use strict";

const regionButtons = document.querySelectorAll("[data-region]");
const viewButtons = document.querySelectorAll("[data-view]");
const figures = document.querySelectorAll("[data-figure]");
const mapDialog = document.querySelector("#map-dialog");
const enlargedMap = document.querySelector("#enlarged-map");
const dialogTitle = document.querySelector("#map-dialog-title");
const scienceStatus = document.querySelector("#science-status");
const europeMovie = document.querySelector("#europe-movie");
const playEurope = document.querySelector("#play-europe");
const europeError = document.querySelector("#europe-error");

let region = "japan";
const regionView = { japan: "weather", europe: "movie" };

function selectFigure() {
  const view = regionView[region];
  for (const button of regionButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.region === region));
  }
  for (const button of viewButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.view === view));
    if (button.dataset.view === "movie") button.hidden = region !== "europe";
  }
  for (const figure of figures) {
    figure.hidden = figure.dataset.figure !== `${region}-${view}`;
  }
  if (view !== "movie") europeMovie.pause();
  const activeRegion = document.querySelector("[data-region][aria-pressed=true]").textContent;
  const activeView = document.querySelector("[data-view][aria-pressed=true]").textContent;
  scienceStatus.textContent = `${activeRegion}, ${activeView}`;
}

for (const button of regionButtons) {
  button.addEventListener("click", () => {
    region = button.dataset.region;
    selectFigure();
  });
}

for (const button of viewButtons) {
  button.addEventListener("click", () => {
    regionView[region] = button.dataset.view;
    selectFigure();
  });
}

function showMap(source, title, description) {
  enlargedMap.src = source;
  enlargedMap.alt = description;
  dialogTitle.textContent = title;
  mapDialog.showModal();
}

for (const link of document.querySelectorAll(".pass-card")) {
  link.addEventListener("click", (event) => {
    if (typeof mapDialog.showModal !== "function") return;
    event.preventDefault();
    showMap(link.href, link.dataset.mapTitle, "Original Japan map with instrument legends and observation times.");
  });
}

for (const button of document.querySelectorAll(".enlarge-map")) {
  const image = button.closest("[data-figure]").querySelector("img");
  button.addEventListener("click", () => {
    if (typeof mapDialog.showModal !== "function") {
      window.location.assign(image.src);
      return;
    }
    showMap(image.src, scienceStatus.textContent, image.alt);
  });
}

function updateMovieButton() {
  playEurope.textContent = europeMovie.paused || europeMovie.ended ? "Play movie" : "Pause movie";
}

playEurope.addEventListener("click", () => {
  if (!europeMovie.paused && !europeMovie.ended) {
    europeMovie.pause();
    return;
  }
  europeError.hidden = true;
  europeMovie.play().catch((error) => {
    if (error.name !== "AbortError") europeError.hidden = false;
  });
});

for (const event of ["play", "pause", "ended"]) {
  europeMovie.addEventListener(event, updateMovieButton);
}

europeMovie.addEventListener("error", () => {
  europeError.hidden = false;
  updateMovieButton();
});
