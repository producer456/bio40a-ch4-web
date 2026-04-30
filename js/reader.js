// Section reader with inline retention checkpoints (concept MCQ + slide-ID).

import { el, loadJSON, getQueryParam, imagePath } from "./app.js";

const root = document.getElementById("root");

const sectionID = getQueryParam("section") || "ch04_s01";

const [chapter, checkpoints, slidesManifest] = await Promise.all([
  loadJSON("data/ch04.json"),
  loadJSON("data/ch04_checkpoints.json"),
  loadJSON("data/histology_slides.json").catch(() => []),
]);

const slidesById = Object.fromEntries(slidesManifest.map(s => [s.id, s]));
const section = chapter.sections.find(s => s.id === sectionID);

if (!section) {
  document.body.innerHTML = "<p style='padding:20px'>Section not found.</p>";
  throw new Error("section not found");
}

// Header
const back = el("a", { class: "back", href: "index.html" }, "← Hub");
root.appendChild(el("div", { class: "app-header" }, [
  back,
  el("h1", {}, section.title.trim())
]));

const container = el("div", { class: "container narrow reader" });
root.appendChild(container);

// Objectives
if (section.objectives && section.objectives.length) {
  const objBox = el("div", { class: "reader-objectives" }, [
    el("h3", {}, "Learning Objectives"),
    el("ul", {}, section.objectives.map(o => el("li", {}, o)))
  ]);
  container.appendChild(objBox);
}

// Build a map: paragraph index → list of checkpoints to show after it
const cpGroup = checkpoints.find(g => g.sectionID === sectionID);
const cpByPara = {};
for (const cp of (cpGroup?.checkpoints ?? [])) {
  (cpByPara[cp.afterParagraph] ||= []).push(cp);
}

// Render paragraphs + interleaved checkpoints
section.content.forEach((para, idx) => {
  container.appendChild(el("p", {}, para));
  for (const cp of (cpByPara[idx] ?? [])) {
    container.appendChild(renderCheckpoint(cp, slidesById[cp.slideId]));
  }
});

// Footer link to next section / back to hub
container.appendChild(el("div", { class: "section-group", style: "margin-top: 32px;" }, [
  el("a", { class: "card-link", href: "index.html" }, [
    el("div", { class: "card-row" }, [
      el("div", { class: "card-icon" }, "🏠"),
      el("div", { class: "card-body" }, [
        el("div", { class: "card-title" }, "Back to Chapter 4 Hub"),
        el("div", { class: "card-sub" }, "Pick another section or play a game"),
      ]),
      el("div", { class: "card-chev" }, "›")
    ])
  ])
]));


function renderCheckpoint(cp, slide) {
  const card = el("div", { class: "checkpoint" });

  // Header
  card.appendChild(el("div", { class: "checkpoint-header" }, "✓ QUICK CHECK"));

  // Slide image (or placeholder if file missing)
  if (cp.type === "slide" && slide) {
    const path = imagePath(slide.image);
    if (path) {
      const img = el("img", {
        class: "checkpoint-image",
        src: path,
        alt: slide.label,
        loading: "lazy",
      });
      img.onerror = () => {
        img.replaceWith(buildMissingImage(slide));
      };
      card.appendChild(img);
    } else {
      card.appendChild(buildMissingImage(slide));
    }
  }

  // Question
  card.appendChild(el("p", { class: "checkpoint-question" }, cp.question));

  // Choices
  const choicesWrap = el("div", { class: "checkpoint-choices" });
  const choiceEls = cp.choices.map((choice, idx) => {
    const btn = el("button", {
      class: "checkpoint-choice",
      type: "button"
    }, [
      el("span", { class: "marker" }),
      el("span", {}, choice)
    ]);
    btn.onclick = () => onPick(idx);
    return btn;
  });
  choiceEls.forEach(b => choicesWrap.appendChild(b));
  card.appendChild(choicesWrap);

  function onPick(pickedIdx) {
    if (card.dataset.answered) return;
    card.dataset.answered = "1";
    const correct = pickedIdx === cp.correctAnswer;
    choiceEls.forEach((btn, i) => {
      btn.disabled = true;
      if (i === cp.correctAnswer) btn.classList.add("correct");
      else if (i === pickedIdx) btn.classList.add("wrong");
    });

    // Explanation
    const explBox = el("div", {
      class: "checkpoint-explanation" + (correct ? "" : " wrong"),
    }, [
      el("span", { class: "verdict" }, correct ? "Correct" : "Not quite"),
      document.createTextNode(cp.explanation)
    ]);
    if (cp.type === "slide" && slide && slide.keyFeatures?.length) {
      explBox.appendChild(el("div", { class: "features" },
        "Look for: " + slide.keyFeatures.join(" · ")));
    }
    card.appendChild(explBox);
  }

  return card;
}

function buildMissingImage(slide) {
  return el("div", { class: "img-placeholder" }, [
    `Image for "${slide.label}" coming soon — `,
    el("a", { href: slide.sourceURL, target: "_blank", rel: "noopener noreferrer" },
      "view full slide on histologyguide.com")
  ]);
}
