// Replay validated Gemini responses through the same code used by the browser.
// No keys or network required. Optionally pass a previous analyzer.js by absolute path.
const cases = require("./requests.json");
const samples = require("./gemini-samples.json");
const { fromGemini } = require(process.argv[2] || "../analyzer.js");
const assert = require("node:assert/strict");

function contains(actual, term) {
  // "6 April" must not match the tail of "16 April".
  const escaped = term.replace(/[.*+?^$'{}()|[\]\\]/g, "\\$&");
  const start = /^\d/.test(term) ? "(?<!\\d)" : "";
  const end = /\d$/.test(term) ? "(?!\\d)" : "";
  return new RegExp(start + escaped + end, "i").test(actual);
}

function evaluate(names, version) {
  let passed = 0,
    total = 0;
  for (const [name, text, checks] of names) {
    const response = samples[name][version];
    assert.ok(response, name + " missing " + version + " sample");
    const result = fromGemini(text, response);
    const values = { tasks: result.checklist.map((x) => x.value).join(" · ") };
    for (const row of result.rows) {
      if (!row.quote) continue;
      assert.ok(text.includes(row.quote), name + " missing source evidence");
      const key = (row.status === "Unclear" ? "?" : "") + row.key;
      values[key] = [values[key], row.quote].filter(Boolean).join(" · ");
    }
    // ?key tests unresolved evidence. !key forbids any listed term in confirmed work.
    for (const [key, terms] of Object.entries(checks)) {
      const exclude = key.startsWith("!");
      const actual = values[exclude ? key.slice(1) : key] || "";
      const ok = terms
        .split(exclude ? "|" : "&")
        .every((t) => contains(actual, t) !== exclude);
      total++;
      if (ok) passed++;
      else console.log("FAIL", name, key, terms, "got", actual || "(empty)");
    }
  }
  console.log(
    version,
    names.length + " requests,",
    passed + "/" + total + " checks passed",
  );
  if (passed !== total) process.exitCode = 1;
}
const initial = cases.filter(([name]) => samples[name].before);
evaluate(initial, "before");
if (!process.argv[2]) {
  evaluate(initial, "after");
  evaluate(
    cases.filter(([name]) => !samples[name].before),
    "after",
  );
}
