// 10-question round: random slide → 4-choice "what tissue is this?"

import { el, loadJSON, shuffle, imagePath } from "./app.js";

const ROUND_SIZE = 10;
const root = document.getElementById("root");

const allSlides = await loadJSON("data/histology_slides.json").catch(() => []);
// Only quiz on slides that actually have an image bundled.
const slides = allSlides.filter(s => s.hasImage);

if (!slides.length) {
  root.innerHTML = `
    <div class="app-header"><a class="back" href="index.html">← Hub</a><h1>Tissue ID</h1></div>
    <div class="container narrow"><p>No slides available yet. Check back once the image pack is wired up.</p></div>`;
  throw new Error("no slides");
}

const allTypes = [...new Set(slides.map(s => s.tissueType))];

// Round state
let deck = [];
let idx = 0;
let correctCount = 0;
let incorrect = [];
let picked = null;
let currentChoices = [];

renderHeader();
const stage = el("div", { class: "container narrow" });
root.appendChild(stage);

startRound();

function renderHeader() {
  root.appendChild(el("div", { class: "app-header" }, [
    el("a", { class: "back", href: "index.html" }, "← Hub"),
    el("h1", {}, "Tissue ID Quiz")
  ]));
}

function startRound() {
  deck = shuffle(slides).slice(0, ROUND_SIZE);
  idx = 0;
  correctCount = 0;
  incorrect = [];
  picked = null;
  renderQuestion();
}

function renderQuestion() {
  stage.innerHTML = "";
  if (idx >= deck.length) return renderResult();

  const slide = deck[idx];
  // Build choices: correct + 3 random distractors
  const distractors = shuffle(allTypes.filter(t => t !== slide.tissueType)).slice(0, 3);
  currentChoices = shuffle([slide.tissueType, ...distractors]);
  picked = null;

  const card = el("div", { class: "quiz-stage" });

  card.appendChild(el("div", { class: "quiz-meta" }, [
    el("span", {}, `${idx + 1} / ${deck.length}`),
    el("span", {}, `Score: ${correctCount}`),
  ]));

  const img = el("img", {
    class: "quiz-image",
    src: imagePath(slide.image),
    alt: "histology slide",
    loading: "eager",
  });
  img.onerror = () => {
    img.replaceWith(el("div", { class: "img-placeholder" }, [
      `Image not yet available — `,
      el("a", { href: slide.sourceURL, target: "_blank", rel: "noopener noreferrer" }, "view source")
    ]));
  };
  card.appendChild(img);

  card.appendChild(el("p", { class: "checkpoint-question" }, "What tissue is this?"));

  const choicesWrap = el("div", { class: "checkpoint-choices" });
  const choiceEls = currentChoices.map((choice, i) => {
    const btn = el("button", { class: "checkpoint-choice", type: "button" }, [
      el("span", { class: "marker" }),
      el("span", {}, choice)
    ]);
    btn.onclick = () => onPick(i);
    return btn;
  });
  choiceEls.forEach(b => choicesWrap.appendChild(b));
  card.appendChild(choicesWrap);

  const advanceBtn = el("button", { class: "btn", style: "display:none" },
    idx + 1 < deck.length ? "Next" : "See Results");
  advanceBtn.onclick = advance;
  card.appendChild(advanceBtn);

  // Explanation slot
  const explSlot = el("div");
  card.appendChild(explSlot);

  function onPick(i) {
    if (picked !== null) return;
    picked = i;
    const slide = deck[idx];
    const correct = currentChoices[i] === slide.tissueType;
    if (correct) correctCount++;
    else incorrect.push(slide);

    choiceEls.forEach((btn, j) => {
      btn.disabled = true;
      if (currentChoices[j] === slide.tissueType) btn.classList.add("correct");
      else if (j === i) btn.classList.add("wrong");
    });

    const expl = el("div", {
      class: "checkpoint-explanation" + (correct ? "" : " wrong")
    }, [
      el("span", { class: "verdict" }, correct ? "Correct" : "Not quite"),
    ]);
    if (slide.keyFeatures?.length) {
      expl.appendChild(el("div", { class: "features" },
        "Look for: " + slide.keyFeatures.join(" · ")));
    }
    explSlot.appendChild(expl);
    advanceBtn.style.display = "block";
  }

  stage.appendChild(card);
}

function advance() {
  idx++;
  renderQuestion();
}

function renderResult() {
  stage.innerHTML = "";
  const card = el("div", { class: "quiz-stage" });
  const banner = el("div", { class: "score-banner" }, [
    el("div", { class: "num" }, `${correctCount} / ${deck.length}`),
    el("div", { class: "copy" }, scoreCopy()),
  ]);
  card.appendChild(banner);

  if (incorrect.length) {
    const list = el("div", { class: "miss-list" });
    list.appendChild(el("h4", {}, "Tissues to revisit"));
    for (const slide of incorrect) {
      const row = el("div", { class: "miss-row" });
      const img = el("img", { src: imagePath(slide.image), alt: "" });
      img.onerror = () => img.style.display = "none";
      row.appendChild(img);
      row.appendChild(el("div", {}, [
        el("strong", {}, slide.tissueType),
        el("br"),
        el("span", { class: "card-sub" }, slide.label),
      ]));
      list.appendChild(row);
    }
    card.appendChild(list);
  }

  const btn = el("button", { class: "btn" }, "Play Again");
  btn.onclick = startRound;
  card.appendChild(btn);

  const homeBtn = el("a", { class: "btn secondary", href: "index.html" }, "Back to Hub");
  card.appendChild(homeBtn);

  stage.appendChild(card);
}

function scoreCopy() {
  if (correctCount >= 9) return "Outstanding — you can read these slides like a textbook.";
  if (correctCount >= 7) return "Solid grasp on tissue ID. Skim the missed ones.";
  if (correctCount >= 5) return "Decent. Revisit the cell-shape × layer table and try again.";
  if (correctCount >= 3) return "Push through — the next round will reinforce what you missed.";
  return "Read the section, then try again. The patterns will lock in.";
}
