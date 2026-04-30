// Speed match: 4 slides on the left, 4 type names on the right (shuffled).
// Tap a slide, then a label to lock a pair. All 4 paired = round complete.

import { el, loadJSON, shuffle, imagePath } from "./app.js";

const PAIR_COUNT = 4;
const root = document.getElementById("root");

const allSlides = await loadJSON("data/histology_slides.json").catch(() => []);
const slides = allSlides.filter(s => s.hasImage);

if (slides.length < PAIR_COUNT) {
  root.innerHTML = `
    <div class="app-header"><a class="back" href="index.html">← Hub</a><h1>Speed Match</h1></div>
    <div class="container narrow"><p>Need at least ${PAIR_COUNT} tissues with images. Currently ${slides.length} available — check back as the image pack expands.</p></div>`;
  throw new Error("no slides");
}

renderHeader();
const stage = el("div", { class: "container narrow" });
root.appendChild(stage);

let pickedSlides = [];
let pickedLabels = [];
let pairedSlideIDs = new Set();
let pairedLabelText = new Set();
let slideToLabel = {};
let selectedSlideID = null;
let attempts = 0;
let startMs = 0;
let timerInterval = null;
let done = false;

const meta = el("div", { class: "quiz-meta" });
const grid = el("div", { class: "match-grid" });
const banner = el("div");
const resetBtn = el("button", { class: "btn" }, "Reset");
resetBtn.onclick = startRound;

stage.appendChild(meta);
stage.appendChild(banner);
stage.appendChild(grid);
stage.appendChild(resetBtn);

startRound();

function renderHeader() {
  root.appendChild(el("div", { class: "app-header" }, [
    el("a", { class: "back", href: "index.html" }, "← Hub"),
    el("h1", {}, "Speed Match")
  ]));
}

function startRound() {
  // Pick 4 slides with DISTINCT tissue types
  const seen = new Set();
  pickedSlides = [];
  for (const s of shuffle(slides)) {
    if (!seen.has(s.tissueType)) {
      pickedSlides.push(s);
      seen.add(s.tissueType);
      if (pickedSlides.length === PAIR_COUNT) break;
    }
  }
  pickedLabels = shuffle(pickedSlides.map(s => s.tissueType));
  pairedSlideIDs = new Set();
  pairedLabelText = new Set();
  slideToLabel = {};
  selectedSlideID = null;
  attempts = 0;
  done = false;
  startMs = Date.now();
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateMeta, 100);
  banner.innerHTML = "";
  resetBtn.textContent = "Reset";
  render();
  updateMeta();
}

function updateMeta() {
  const elapsed = ((Date.now() - startMs) / 1000).toFixed(1);
  meta.innerHTML = "";
  meta.appendChild(el("span", {}, `⏱ ${elapsed}s`));
  meta.appendChild(el("span", {}, `${pairedSlideIDs.size} / ${PAIR_COUNT} matched`));
  meta.appendChild(el("span", {}, `Attempts: ${attempts}`));
}

function render() {
  grid.innerHTML = "";

  // Build alternating layout: slide tile, label tile, slide tile, label tile...
  // Actually use a single grid of (slides, labels) interleaved per row to keep
  // visual pairing clean.
  for (let i = 0; i < PAIR_COUNT; i++) {
    grid.appendChild(slideTile(pickedSlides[i]));
    grid.appendChild(labelTile(pickedLabels[i]));
  }
}

function slideTile(slide) {
  const isPaired = pairedSlideIDs.has(slide.id);
  const isSelected = selectedSlideID === slide.id;
  const tile = el("button", {
    class: "match-tile" + (isSelected ? " selected" : "") + (isPaired ? " matched" : ""),
    type: "button",
  });
  const img = el("img", { src: imagePath(slide.image), alt: "" });
  img.onerror = () => {
    img.replaceWith(el("div", { class: "img-placeholder", style: "padding: 16px; font-size: 11px;" }, "(no image)"));
  };
  tile.appendChild(img);
  if (isPaired) {
    tile.appendChild(el("span", { class: "pair-label" }, slideToLabel[slide.id]));
  }
  if (isPaired || done) tile.disabled = true;
  tile.onclick = () => {
    if (isPaired || done) return;
    selectedSlideID = isSelected ? null : slide.id;
    render();
  };
  return tile;
}

function labelTile(label) {
  const isPaired = pairedLabelText.has(label);
  const tile = el("button", {
    class: "match-tile label" + (isPaired ? " matched" : ""),
    type: "button",
  }, label);
  if (isPaired || done) tile.disabled = true;
  tile.onclick = () => {
    if (isPaired || done) return;
    if (!selectedSlideID) return;
    attempts++;
    const slide = pickedSlides.find(s => s.id === selectedSlideID);
    if (slide && slide.tissueType === label) {
      pairedSlideIDs.add(slide.id);
      pairedLabelText.add(label);
      slideToLabel[slide.id] = label;
      selectedSlideID = null;
      if (pairedSlideIDs.size === PAIR_COUNT) {
        done = true;
        clearInterval(timerInterval);
        showWinBanner();
      }
      render();
      updateMeta();
    } else {
      tile.classList.add("flash-wrong");
      setTimeout(() => {
        tile.classList.remove("flash-wrong");
        selectedSlideID = null;
        render();
      }, 500);
      updateMeta();
    }
  };
  return tile;
}

function showWinBanner() {
  const elapsed = ((Date.now() - startMs) / 1000).toFixed(1);
  banner.innerHTML = "";
  banner.appendChild(el("div", { class: "checkpoint-explanation", style: "margin-bottom: 14px;" }, [
    el("span", { class: "verdict" }, "🏆 Round complete"),
    document.createTextNode(`${elapsed}s · ${attempts} attempt${attempts === 1 ? "" : "s"}`)
  ]));
  resetBtn.textContent = "New Round";
}
