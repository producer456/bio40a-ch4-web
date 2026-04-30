// Browse-mode gallery: all reference slides grouped by tissue category.

import { el, loadJSON, imagePath } from "./app.js";

const root = document.getElementById("root");

const slides = await loadJSON("data/histology_slides.json").catch(() => []);

renderHeader();
const container = el("div", { class: "container" });
root.appendChild(container);

if (!slides.length) {
  container.appendChild(el("p", {}, "No slides available yet."));
  throw new Error("no slides");
}

// Order in which to surface tissue categories — matches Chapter 4 reading order
const order = [
  "Simple Squamous", "Simple Cuboidal", "Simple Columnar",
  "Pseudostratified Columnar",
  "Stratified Squamous (Keratinized)", "Stratified Squamous (Non-keratinized)",
  "Stratified Cuboidal", "Stratified Columnar",
  "Transitional",
  "Mucous CT (Wharton's Jelly)", "Areolar (Loose CT)", "Adipose (White)",
  "Adipose (Brown)", "Reticular CT", "Dense Regular CT", "Dense Irregular CT",
  "Mast Cells",
  "Hyaline Cartilage", "Fibrocartilage", "Elastic Cartilage",
  "Compact Bone", "Compact and Spongy Bone",
  "Skeletal Muscle", "Cardiac Muscle", "Smooth Muscle",
  "Neuron (Multipolar)", "Spinal Cord", "Peripheral Nerve",
  "Dorsal Root Ganglion", "Pacinian Corpuscle", "Blood (Fluid CT)"
];

const grouped = {};
for (const s of slides) {
  (grouped[s.tissueType] ||= []).push(s);
}

for (const category of order) {
  const group = grouped[category];
  if (!group || !group.length) continue;
  const groupEl = el("div", { class: "gallery-group" });
  groupEl.appendChild(el("h3", {}, category));
  const grid = el("div", { class: "gallery-grid" });
  for (const slide of group) {
    const tile = el("a", {
      class: "gallery-tile",
      href: slide.sourceURL,
      target: "_blank",
      rel: "noopener noreferrer",
    });
    const img = el("img", { src: imagePath(slide.image), alt: slide.label });
    img.onerror = () => {
      img.replaceWith(el("div", {
        style: "background: var(--bg-soft); height: 110px; display: flex; align-items: center; justify-content: center; font-size: 12px; color: var(--text-muted);"
      }, "(no image)"));
    };
    tile.appendChild(img);
    tile.appendChild(el("div", { class: "gallery-label" }, slide.label));
    grid.appendChild(tile);
  }
  groupEl.appendChild(grid);
  container.appendChild(groupEl);
}

container.appendChild(el("div", { class: "attribution" },
  `${slides.length} slides · text content from OpenStax A&P 2e (CC BY 4.0).`
));

function renderHeader() {
  root.appendChild(el("div", { class: "app-header" }, [
    el("a", { class: "back", href: "index.html" }, "← Hub"),
    el("h1", {}, "Slide Gallery")
  ]));
}
