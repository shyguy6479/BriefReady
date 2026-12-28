const $ = (id) => document.getElementById(id),
  icon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const action = (a, body, cls = "", title = "") =>
  `<button type="button" data-action="${a}" class="${cls}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ""}>${body}</button>`;
document
  .querySelectorAll("[data-i]")
  .forEach((el) => (el.outerHTML = icon(el.dataset.i)));
$("privacy").ariaLabel = "Private by design";
const samples = [
  [
    "panels-top-left",
    "Website redesign",
    "A vague request",
    "Build a modern website quickly. We need a few pages and the usual features. Maybe add online booking.",
  ],
  [
    "smartphone",
    "Mobile app",
    "Some details missing",
    "We need a mobile app for our gym with 4 screens. Members need login, class booking and push notifications. We will provide photos and copy. Budget is ₹80,000. Ideally launch next month.",
  ],
  [
    "palette",
    "Brand identity",
    "A detailed brief",
    "Design a logo and brand identity for our bakery. Deliver SVG and PNG files. Our team will supply the brand guidelines and copy. Budget is ₹25,000. Deliver by 15 February 2027. Acceptance criteria: both files open in Figma and the owner approves the final logo.",
  ],
];
const privacyHint = $("hint").innerHTML;
const input = $("request"),
  modal = $("modal");
let data = null,
  source = "",
  tab = "review",
  filter = "All",
  timer;
function notice(message) {
  clearTimeout(timer);
  $("notice").textContent = message;
  timer = setTimeout(() => ($("notice").textContent = ""), 3600);
}
function dialog(title, html, confirm, onOk) {
  modal.innerHTML = `<div class="between"><h2 id="dialogTitle">${title}</h2>${action("close", icon("x"), "icon", "Close")}</div>${html}<div class="actions">${onOk ? action("close", "Cancel", "outline") : ""}<button id="ok" class="primary">${confirm || "Got it"}</button></div>`;
  $("ok").onclick = () => {
    modal.close();
    onOk?.();
  };
  modal.showModal();
}
$("how").onclick = () =>
  dialog(
    "How it works",
    "<p><b>1. Paste one request.</b> Start with a client message or load an example. On device works locally. On the web, choose Gemini for a second way to analyze the message.</p><p><b>2. Check the evidence.</b> Select a quote to find it in the original. Confirmed means the wording was found. Unclear means a decision is open. Missing means the tool found no clear answer.</p><p><b>3. Prepare your reply.</b> Edit the draft and checklist. Adjust the questions and copy them to your client. Review everything before sharing.</p>",
  );
$("privacy").onclick = () =>
  dialog(
    "Private by design",
    "<p>On device keeps your message in this browser. If you select Gemini and analyze, the text passes through our server to Google. Google may retain or use inputs under its API terms. Avoid personal and confidential information. BriefReady keeps no request history.</p><p>New request clears this workspace. Downloads and clipboard copies remain on your device. Keep passwords and private client data out of the request.</p>",
  );
$("about").onclick = () =>
  dialog(
    "About the analysis",
    "<p>On device uses English language rules. Gemini uses a Google model to interpret the message, then BriefReady checks the quotes against the original and applies local rules for dates, budgets and exclusions. It works best for web, app and design projects.</p><p>It can miss unusual phrasing, interpret dates incorrectly or overlook a negation. A quote shows the words were present. You decide whether they represent a commitment.</p><p>Fields, tasks and questions can be edited independently. The review always reflects the original request.</p>",
  );
function count() {
  $("counter").textContent =
    input.value.length.toLocaleString("en-US") + " / 6,000";
  $("clear").hidden = !input.value;
  input.setCustomValidity("");
  document
    .querySelectorAll(".example")
    .forEach((b, n) =>
      b.setAttribute("aria-pressed", input.value === samples[n][3]),
    );
}
input.oninput = count;
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    $("compose").requestSubmit();
  }
});
$("analyze").title = "Analyze request (Ctrl or ⌘ + Enter)";
input.addEventListener("paste", (e) => {
  const s = e.clipboardData.getData("text/plain");
  if (
    s.length +
      input.value.length -
      (input.selectionEnd - input.selectionStart) >
    6000
  ) {
    e.preventDefault();
    notice("This would exceed 6,000 characters. Paste a shorter request.");
  }
});
function replace(s) {
  input.value = s;
  count();
  input.focus();
  input.setSelectionRange(s.length, s.length);
}
$("clear").onclick = () => replace("");
$("paste").onclick = async () => {
  try {
    const s = await navigator.clipboard.readText();
    if (!s.trim()) return notice("Your clipboard is empty.");
    if (s.length > 6000)
      return notice("Paste a shorter request, up to 6,000 characters.");
    if (pending || $("start").hidden) return;
    if (input.value.trim())
      return dialog(
        "Replace this text?",
        "<p>The clipboard will replace the current request.</p>",
        "Replace",
        () => replace(s),
      );
    replace(s);
  } catch {
    input.focus();
    notice("Paste directly in the box with ⌘V, Ctrl+V or a long press.");
  }
};
$("examples").innerHTML = samples
  .map(([i, title], n) =>
    action("sample-" + n, `${icon(i)}<span>${title}</span>`, "example"),
  )
  .join("");
function showResults(yes) {
  $("start").hidden = yes;
  $("results").hidden = !yes;
  if (yes) {
    render();
    $("resultsTitle").focus({ preventScroll: true });
  } else if (data) {
    $("hint").innerHTML = action(
      "resume",
      icon("arrow-left") + "Return to previous review",
      "link",
    );
    input.focus();
  }
  window.scrollTo(0, 0);
}
function reset() {
  data = null;
  source = "";
  $("access").value = "";
  $("accessLine").hidden = true;
  selectMode("local");
  $("results").replaceChildren();
  $("hint").innerHTML = privacyHint;
  showResults(false);
  replace("");
}
function startOver() {
  if (data)
    dialog(
      "Start a new request?",
      "<p>This will clear the request and your edits. Copy or download anything you want to keep first.</p>",
      "Start over",
      reset,
    );
  else {
    window.scrollTo(0, 0);
    input.focus();
  }
}
$("brand").onclick = (e) => {
  e.preventDefault();
  if (!pending) startOver();
};
const onPages = location.hostname === "shyguy6479.github.io";
const endpoint = onPages
  ? "https://briefready-teachhack.vercel.app/api/analyze"
  : "/api/analyze";
const offline = location.protocol === "file:";
let mode = "local",
  pending = null,
  checkId = 0,
  cloudReady = false;
async function checkService(id) {
  $("availability").textContent = "Checking Gemini availability…";
  $("disclosure").hidden = true;
  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw Error("unavailable");
    const info = await response.json();
    if (mode !== "gemini" || id !== checkId) return;
    cloudReady = info.configured === true;
    $("availability").textContent = cloudReady
      ? ""
      : "Gemini setup is pending. Choose On device to analyze now, or select Gemini again to retry.";
    $("accessLine").hidden = !info.protected;
  } catch {
    if (mode !== "gemini" || id !== checkId) return;
    $("availability").textContent =
      "Gemini is unavailable. Choose On device or select Gemini again to retry.";
  }
  $("analyze").disabled = !cloudReady;
  $("disclosure").hidden = !cloudReady;
}
const analyzeButton = $("analyze").innerHTML;
function selectMode(next) {
  mode = next;
  checkId++;
  cloudReady = false;
  $("analyze").disabled = mode === "gemini";
  if (mode === "gemini") checkService(checkId);
  $("local").setAttribute("aria-pressed", mode === "local");
  $("gemini").setAttribute("aria-pressed", mode === "gemini");
  $("cloudNote").hidden = mode !== "gemini";
  $("hint").hidden = mode === "gemini" && !data;
  $("analyze").innerHTML =
    mode === "local"
      ? analyzeButton
      : "Analyze with Gemini" + icon("arrow-right");
}
$("local").onclick = () => selectMode("local");
$("gemini").onclick = () => selectMode("gemini");
if (offline) $("modes").hidden = true;
const errors = {
  not_configured: "Gemini isn’t configured on this server yet.",
  provider: "Google couldn’t complete the request. Check the model or API key.",
  busy: "Too many requests. Try again in a minute.",
  quota: "The Gemini quota has been reached. Please try again later.",
  evidence: "Gemini didn’t return usable evidence from the message.",
  timeout: "Gemini took too long to respond.",
  network: "Couldn’t reach the Gemini service.",
  access: "The demo access code is required or incorrect.",
};
function loading(active) {
  input.readOnly = active;
  $("compose").setAttribute("aria-busy", active);
  for (const el of document.querySelectorAll("#start button:not(#cancel)"))
    el.disabled = active;
  $("access").disabled = active;
  $("analyze").hidden = active;
  $("cancel").hidden = !active;
  $("progress").textContent = active ? "Checking the request with Gemini…" : "";
}
$("cancel").onclick = () => {
  pending?.abort();
};
async function processRequest(text, engine) {
  let result;
  if (engine === "gemini") {
    const request = new AbortController();
    pending = request;
    loading(true);
    let timeout = false;
    const timer = setTimeout(() => {
      timeout = true;
      request.abort();
    }, 33000);
    try {
      const headers = { "Content-Type": "application/json" };
      if ($("access").value) headers["X-Brief-Access"] = $("access").value;
      const response = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({ text }),
        signal: request.signal,
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        redirect: "error",
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok)
        throw Error(Object.hasOwn(errors, body.error) ? body.error : "network");
      if (!/^gemini-[a-z0-9.-]+$/.test(body.model)) throw Error("evidence");
      result = BriefReady.fromGemini(text, body);
      result.model = body.model;
    } catch (err) {
      if (request.signal.aborted && !timeout) {
        notice("Stopped waiting. Your draft is unchanged.");
        return;
      }
      const code = timeout
        ? "timeout"
        : Object.hasOwn(errors, err.message)
          ? err.message
          : "network";
      if (code === "access") $("accessLine").hidden = false;
      dialog(
        "Gemini unavailable",
        "<p>" +
          errors[code] +
          "</p><p>You can keep editing or use the local analyzer. No Gemini result has been applied.</p>",
        "Use local analysis",
        () => {
          selectMode("local");
          processRequest(text, "local");
        },
      );
      return;
    } finally {
      clearTimeout(timer);
      loading(false);
      pending = null;
    }
  } else result = BriefReady.analyze(text);
  source = text;
  data = result;
  data.engine = engine;
  data.prompts = new Map(data.ask.map((q) => [q.key, q.value]));
  tab = "review";
  filter = "All";
  showResults(true);
}
$("compose").onsubmit = (e) => {
  e.preventDefault();
  if (pending || (mode === "gemini" && !cloudReady)) return;
  if (!input.value.trim()) {
    input.setCustomValidity("Paste a client request or choose an example.");
    input.reportValidity();
    return;
  }
  const next = input.value;
  if (data && next === source && mode === data.engine) return showResults(true);
  const run = () => processRequest(next, mode);
  if (data)
    dialog(
      "Replace this review?",
      "<p>A new review will replace the current draft, questions and edits once the analysis succeeds.</p>",
      "Analyze again",
      run,
    );
  else run();
};
function highlighted(selected = -1) {
  const spans = [];
  const order = [...data.rows.keys()].sort((a, b) =>
    a === selected
      ? -1
      : b === selected
        ? 1
        : data.rows[b].quote.length - data.rows[a].quote.length,
  );
  for (const i of order) {
    const { quote, status } = data.rows[i];
    if (!quote) continue;
    let start = source.indexOf(quote);
    while (start >= 0) {
      const end = start + quote.length;
      if (
        !spans.some((x) => x.start < end && x.end > start) &&
        (!/\w/.test(quote[0]) || !/[\w]/.test(source[start - 1] || "")) &&
        (!/\w/.test(quote.at(-1)) || !/[\w]/.test(source[end] || ""))
      ) {
        spans.push({ start, end, status, i });
        break;
      }
      start = source.indexOf(quote, end);
    }
  }
  let html = "",
    last = 0;
  for (const { start, end, status, i } of spans.sort(
    (a, b) => a.start - b.start,
  )) {
    html +=
      esc(source.slice(last, start)) +
      `<mark class="${status}${i === selected ? " selected" : ""}">${esc(source.slice(start, end))}</mark>`;
    last = end;
  }
  return html + esc(source.slice(last));
}
const signals = {
  Confirmed: "circle-check",
  Unclear: "circle-alert",
  Missing: "circle-dashed",
};
const tabs = [
  ["review", "scan-text", "Review"],
  ["brief", "file-text", "Draft brief"],
  ["ask", "messages-square", "Questions"],
];
const head = (title, sub) =>
  `<h2 class="editorTitle">${title}</h2><p class="muted">${sub}</p>`;
function findings() {
  return (
    '<div class="filters">' +
    ["All", ...Object.keys(signals)]
      .map((s) =>
        action(
          "filter-" + s,
          `${signals[s] ? icon(signals[s]) : ""}${s} ${data.rows.filter((f) => s === "All" || f.status === s).length}`,
          s + (filter === s ? " active" : ""),
        ),
      )
      .join("") +
    "</div>" +
    (data.rows
      .map(({ status, label, quote, reason, key }, i) => {
        if (filter !== "All" && filter !== status) return "";
        const question = data.prompts.get(key);
        const detail = quote
          ? action(
              "quote-" + i,
              "“" + esc(quote) + "” " + icon("link-2"),
              "quote",
            )
          : esc(question || reason);
        return `<div class="finding"><h3>${label}</h3><div class="detail">${detail}${reason && quote ? '<p class="explain">' + esc(reason) + "</p>" : ""}</div><span class="status ${status}">${icon(signals[status])}${status}</span></div>`;
      })
      .join("") || "<p>No items in this category.</p>") +
    '<div class="actions">' +
    action("go-brief", "Edit draft brief" + icon("arrow-right"), "primary") +
    "</div>"
  );
}
function field(key, i, title) {
  const v = data[key][i].value;
  return `<textarea rows="1" class="field ${v === BriefReady.TBC ? "pending" : ""}" data-key="${key}" data-index="${i}" id="${key}-${i}" aria-label="${title}">${esc(v)}</textarea>`;
}
function editor() {
  return (
    head(
      "Draft brief",
      "Edit the fields below as you hear back from the client.",
    ) +
    data.fields
      .map(
        (f, i) =>
          `<div class="editrow"><label for="fields-${i}">${f.label}</label>${field("fields", i, f.label)}</div>`,
      )
      .join("") +
    '<div class="section">' +
    head(
      "Deliverables checklist",
      "These tasks are independent of the draft fields. Edit or check them off as you go.",
    ) +
    data.checklist
      .map(
        (c, i) =>
          `<div class="checkrow"><input type="checkbox" aria-label="Complete item ${i + 1}" data-check="${i}" ${c.done ? "checked" : ""}>${field("checklist", i, "Task " + (i + 1))}${action("task-" + i, icon("x"), "icon", "Remove task " + (i + 1))}</div>`,
      )
      .join("") +
    action("add-task", icon("plus") + "Add item", "link") +
    '</div><div class="actions">' +
    action("copy-brief", icon("copy") + "Copy brief", "outline") +
    action("go-ask", "Questions" + icon("arrow-right"), "primary") +
    "</div>"
  );
}
function questions() {
  return (
    head(
      "Client questions",
      "Edit the wording and remove any questions you’ve already settled.",
    ) +
    (data.ask
      .map(
        (q, i) =>
          `<div class="askrow"><span class="number">${i + 1}.</span>${field("ask", i, "Question " + (i + 1))}${action("remove-" + i, icon("x"), "icon", "Remove question " + (i + 1))}</div>`,
      )
      .join("") ||
      '<p class="section">No outstanding questions in this list. Check the original for anything else to ask.</p>') +
    action("add-ask", icon("plus") + "Add question", "link") +
    '<div class="actions">' +
    action("copy-ask", icon("copy") + "Copy questions", "outline") +
    action("copy-all", icon("copy") + "Copy all", "primary") +
    "</div>"
  );
}
function render() {
  $("results").innerHTML =
    `<div class="between resultHeader"><h1 id="resultsTitle" tabindex="-1">Your project brief</h1><div class="row">${action("download", icon("download") + "<span>Download draft</span>", "outline", "Download draft as text")}${action("new", icon("plus") + "New request", "small")}</div></div>
    <div class="layout">
    <aside>
      <div class="paper"><div class="between"><h2>Original request</h2>${action("edit", icon("pencil") + "Edit")}</div><div id="original">${highlighted()}</div></div>
      <p class="readingTip">${icon("link-2")}<span>Pick a quote in Review to find the exact words in the request.</span></p>
      <p class="muted">Check the draft before sharing. A source match alone can miss context.</p>
    </aside>
    <section class="workspace panel">
      <div class="tabs">${tabs.map(([id, i, name]) => action("go-" + id, icon(i) + name, tab === id ? "active" : "")).join("")}</div>
      <p class="engine" id="engine">${data.model ? "Gemini + evidence checks · " + esc(data.model) : "On-device analysis"}${data.discarded ? " · " + data.discarded + " unsupported finding(s) omitted" : ""}</p>
      <div id="entry">${tab === "review" ? findings() : tab === "brief" ? editor() : questions()}</div>
    </section></div>`;
  document
    .querySelectorAll(".tabs button,.filters button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", b.classList.contains("active")),
    );
  document.querySelectorAll(".field").forEach(grow);
}
function grow(el) {
  el.style.height = "auto";
  el.style.height = el.scrollHeight + 3 + "px";
}
window.addEventListener("resize", () =>
  document.querySelectorAll(".field").forEach(grow),
);
$("results").addEventListener("focusin", (e) => {
  if (e.target.matches(".field.pending")) e.target.select();
});
$("results").oninput = (e) => {
  const el = e.target,
    { key, index, check } = el.dataset;
  if (check !== undefined) data.checklist[check].done = el.checked;
  if (key) {
    data[key][index].value = el.value;
    el.classList.toggle("pending", el.value === BriefReady.TBC);
    grow(el);
  }
};
function output(which) {
  const tasks = data.checklist
    .filter((c) => c.value.trim())
    .map((c) => (c.done ? "[x] " : "[ ] ") + c.value.trim());
  const brief =
    "PROJECT BRIEF (DRAFT)\n" +
    data.fields
      .map((f) => f.label + ": " + (f.value.trim() || BriefReady.TBC))
      .join("\n") +
    (tasks.length ? "\n\nDELIVERABLES CHECKLIST\n" + tasks.join("\n") : "");
  const ask = data.ask
    .filter((q) => q.value.trim())
    .map((q, i) => i + 1 + ". " + q.value.trim())
    .join("\n");
  return which === "ask"
    ? ask
    : which === "brief" || !ask
      ? brief
      : brief + "\n\nQUESTIONS FOR THE CLIENT\n" + ask;
}
async function copy(which) {
  const text = output(which);
  if (!text) return notice("Add a question to copy first.");
  try {
    await navigator.clipboard.writeText(text);
    notice("Copied to clipboard");
  } catch {
    dialog(
      "Copy your draft",
      '<textarea class="field" id="manual" rows="9" aria-label="Text to copy">' +
        esc(text) +
        "</textarea><p>Select and copy the text above.</p>",
      "Done",
    );
    $("manual").select();
  }
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const [cmd, value] = btn.dataset.action.split("-"),
    i = Number(value);
  switch (cmd) {
    case "sample": {
      const load = () => replace(samples[i][3]);
      if (input.value.trim() && !samples.some((s) => s[3] === input.value))
        dialog(
          "Load this example?",
          "<p>This will replace what you typed.</p>",
          "Load example",
          load,
        );
      else load();
      break;
    }
    case "close":
      modal.close();
      break;
    case "edit":
      replace(source);
      selectMode(data.engine);
      showResults(false);
      input.focus();
      break;
    case "resume":
      replace(source);
      selectMode(data.engine);
      showResults(true);
      break;
    case "new":
      startOver();
      break;
    case "go":
      tab = value;
      render();
      const area = document.querySelector(".workspace");
      if (area.getBoundingClientRect().top < 0 || window.innerWidth <= 800)
        area.scrollIntoView({ block: "start" });
      document.querySelector(".tabs .active").focus({ preventScroll: true });
      break;
    case "quote":
      $("original").innerHTML = highlighted(i);
      $("original")
        .querySelector(".selected")
        ?.scrollIntoView({ block: "nearest" });
      break;
    case "filter":
      filter = value;
      render();
      document.querySelector(".filters .active").focus({ preventScroll: true });
      break;
    case "task":
    case "remove":
      data[cmd === "remove" ? "ask" : "checklist"].splice(i, 1);
      render();
      break;
    case "add": {
      const key = value === "task" ? "checklist" : "ask";
      data[key].push({ value: "", done: false });
      render();
      $(key + "-" + (data[key].length - 1)).focus();
      break;
    }
    case "copy":
      copy(value);
      break;
    case "download": {
      const a = document.createElement("a");
      a.download = "BriefReady-draft.txt";
      a.href = URL.createObjectURL(
        new Blob([output("all")], { type: "text/plain;charset=utf-8" }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      break;
    }
  }
});
count();
