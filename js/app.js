// Shared utilities for the Chapter 4 web app.

export async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  return res.json();
}

export function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v);
  }
  for (const child of [].concat(children)) {
    if (typeof child === "string") node.appendChild(document.createTextNode(child));
    else if (child) node.appendChild(child);
  }
  return node;
}

/// Resolve an image filename from the manifest to a real path under /images/.
/// Returns null if the image doesn't exist (for graceful "image coming" UX).
export function imagePath(filename) {
  if (!filename) return null;
  return `images/${filename}`;
}

/// Render the standard sticky header used on all pages.
export function mountHeader(parent, title, backLabel = "← Back") {
  const back = el("a", { class: "back", href: "index.html" }, backLabel);
  const h1 = el("h1", {}, title);
  parent.appendChild(el("div", { class: "app-header" }, [back, h1]));
}
