import {
  extractVariables, renderTemplate, filterPrompts, searchPrompts,
  listCategories, listTags, validatePrompt,
} from "./src/promptvault.js";

const $ = (id) => document.getElementById(id);
const SAVED_KEY = "promptvault.saved.v1";

let library = [];
let current = null;
let savedOnly = false;

const loadSaved = () => {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY)) || []; }
  catch { return []; }
};
const storeSaved = (items) => localStorage.setItem(SAVED_KEY, JSON.stringify(items));

function visiblePrompts() {
  let items = searchPrompts(library, $("search").value);
  items = filterPrompts(items, { category: $("category").value, tag: $("tag").value });
  if (savedOnly) {
    const savedIds = new Set(loadSaved().map((s) => s.sourceId));
    items = items.filter((p) => savedIds.has(p.id));
  }
  return items;
}

function renderGrid() {
  const items = visiblePrompts();
  $("status").textContent = `${items.length} template${items.length === 1 ? "" : "s"}`;
  $("grid").innerHTML = "";
  for (const p of items) {
    const card = document.createElement("article");
    card.className = "card";
    const cat = document.createElement("span"); cat.className = "cat"; cat.textContent = p.category;
    const title = document.createElement("h3"); title.textContent = p.title;
    const desc = document.createElement("p");
    desc.textContent = `${p.description.en} ${p.description.hi}`;
    const tags = document.createElement("div"); tags.className = "tags";
    for (const t of p.tags) {
      const s = document.createElement("span"); s.textContent = t; tags.append(s);
    }
    const btn = document.createElement("button");
    btn.type = "button"; btn.textContent = "Use template";
    btn.addEventListener("click", () => openEditor(p));
    card.append(cat, title, desc, tags, btn);
    $("grid").append(card);
  }
}

function openEditor(prompt) {
  current = prompt;
  $("editor").hidden = false;
  $("editor-title").textContent = prompt.title;
  $("editor-desc").textContent = `${prompt.description.en} · ${prompt.description.hi}`;
  $("copy-note").textContent = "";
  const form = $("vars-form");
  form.innerHTML = "";
  for (const name of extractVariables(prompt.template)) {
    const label = document.createElement("label");
    label.textContent = name.replaceAll("_", " ");
    const input = document.createElement("input");
    input.name = name;
    input.placeholder = `{${name}}`;
    input.addEventListener("input", updatePreview);
    label.append(input);
    form.append(label);
  }
  updatePreview();
  $("editor").scrollIntoView({ behavior: "smooth" });
}

function currentValues() {
  const values = {};
  for (const input of $("vars-form").querySelectorAll("input")) {
    values[input.name] = input.value;
  }
  return values;
}

function updatePreview() {
  if (current) $("preview").value = renderTemplate(current.template, currentValues());
}

function renderSaved() {
  const items = loadSaved();
  const list = $("saved-list");
  list.innerHTML = "";
  if (items.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Nothing saved yet — open a template and press “Save to my prompts”.";
    list.append(li);
    return;
  }
  items.forEach((item, index) => {
    const li = document.createElement("li");
    const wrap = document.createElement("div");
    const t = document.createElement("span"); t.className = "saved-title"; t.textContent = item.title;
    const x = document.createElement("span"); x.className = "saved-text"; x.textContent = item.text;
    wrap.append(t, x);
    const del = document.createElement("button");
    del.type = "button"; del.textContent = "Delete";
    del.addEventListener("click", () => {
      const next = loadSaved(); next.splice(index, 1); storeSaved(next);
      renderSaved(); renderGrid();
    });
    li.append(wrap, del);
    list.append(li);
  });
}

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("preview").value);
    $("copy-note").textContent = "Copied ✓";
  } catch {
    $("preview").select();
    $("copy-note").textContent = "Clipboard blocked — text selected, press Ctrl/Cmd+C.";
  }
});

$("save").addEventListener("click", () => {
  if (!current) return;
  const items = loadSaved();
  items.unshift({
    title: current.title, sourceId: current.id,
    text: $("preview").value, values: currentValues(),
    savedAt: new Date().toISOString(),
  });
  storeSaved(items);
  renderSaved();
  $("copy-note").textContent = "Saved ✓";
});

$("editor-close").addEventListener("click", () => { $("editor").hidden = true; });

$("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(loadSaved(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "promptvault-saved.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("import").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data)) throw new Error("not an array");
    const valid = data.filter(
      (d) => d && typeof d.title === "string" && typeof d.text === "string",
    );
    storeSaved([...valid, ...loadSaved()]);
    renderSaved(); renderGrid();
    $("io-note").textContent = `Imported ${valid.length} prompt(s) ✓`;
  } catch {
    $("io-note").textContent = "Import failed — file is not a PromptVault JSON export.";
  }
  event.target.value = "";
});

$("show-saved").addEventListener("click", () => {
  savedOnly = !savedOnly;
  $("show-saved").setAttribute("aria-pressed", String(savedOnly));
  renderGrid();
});
for (const id of ["search", "category", "tag"]) {
  $(id).addEventListener("input", renderGrid);
}

async function init() {
  try {
    const res = await fetch("data/prompts.json");
    if (!res.ok) throw new Error(res.status);
    library = await res.json();
  } catch {
    $("status").textContent =
      "Could not load data/prompts.json — serve this folder over HTTP (npm run serve) instead of opening the file directly.";
    return;
  }
  library = library.filter((p) => validatePrompt(p).length === 0);
  for (const c of listCategories(library)) {
    $("category").append(new Option(c, c));
  }
  for (const t of listTags(library)) {
    $("tag").append(new Option(t, t));
  }
  renderGrid();
  renderSaved();
}

init();
