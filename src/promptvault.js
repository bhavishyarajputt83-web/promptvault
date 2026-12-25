/**
 * PromptVault core library — template rendering, search and filtering.
 * Zero dependencies. Works in Node (>=18) and modern browsers.
 */

/** Extract unique {variable} names from a template string, in order. */
export function extractVariables(template) {
  if (typeof template !== "string") return [];
  const seen = new Set();
  const out = [];
  for (const match of template.matchAll(/\{(\w+)\}/g)) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      out.push(match[1]);
    }
  }
  return out;
}

/**
 * Render a template with values. Missing or empty values keep their
 * {placeholder} so the user can see what is still unfilled.
 */
export function renderTemplate(template, values = {}) {
  if (typeof template !== "string") return "";
  return template.replace(/\{(\w+)\}/g, (whole, name) => {
    const value = values[name];
    return value === undefined || value === null || value === ""
      ? whole
      : String(value);
  });
}

/** True when every variable in the template has a non-empty value. */
export function isComplete(template, values = {}) {
  return extractVariables(template).every((name) => {
    const value = values[name];
    return value !== undefined && value !== null && String(value).trim() !== "";
  });
}

/** Validate one prompt record. Returns an array of error strings (empty = valid). */
export function validatePrompt(prompt) {
  const errors = [];
  if (!prompt || typeof prompt !== "object") return ["prompt is not an object"];
  for (const field of ["id", "title", "category", "template"]) {
    if (typeof prompt[field] !== "string" || prompt[field].trim() === "") {
      errors.push(`missing or empty "${field}"`);
    }
  }
  if (!Array.isArray(prompt.tags)) errors.push('"tags" must be an array');
  if (!Array.isArray(prompt.variables)) {
    errors.push('"variables" must be an array');
  } else if (typeof prompt.template === "string") {
    const inTemplate = extractVariables(prompt.template).sort();
    const declared = [...prompt.variables].sort();
    if (JSON.stringify(inTemplate) !== JSON.stringify(declared)) {
      errors.push('"variables" does not match the placeholders in "template"');
    }
  }
  const desc = prompt.description;
  if (!desc || typeof desc.en !== "string" || typeof desc.hi !== "string") {
    errors.push('"description" must have "en" and "hi" strings');
  }
  return errors;
}

/** Filter prompts by category and/or tag. Empty filter values match everything. */
export function filterPrompts(prompts, { category = "", tag = "" } = {}) {
  return prompts.filter((p) => {
    if (category && p.category !== category) return false;
    if (tag && !(p.tags || []).includes(tag)) return false;
    return true;
  });
}

/**
 * Case-insensitive search across title, category, tags, template and
 * both descriptions. Every whitespace-separated term must match somewhere.
 */
export function searchPrompts(prompts, query) {
  const terms = String(query || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...prompts];
  return prompts.filter((p) => {
    const haystack = [
      p.title, p.category, (p.tags || []).join(" "), p.template,
      p.description?.en || "", p.description?.hi || "",
    ].join(" ").toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

/** Sorted list of distinct categories present in a prompt collection. */
export function listCategories(prompts) {
  return [...new Set(prompts.map((p) => p.category))].sort();
}

/** Sorted list of distinct tags present in a prompt collection. */
export function listTags(prompts) {
  return [...new Set(prompts.flatMap((p) => p.tags || []))].sort();
}
