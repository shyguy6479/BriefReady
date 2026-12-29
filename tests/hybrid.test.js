const { test } = require("node:test");
const assert = require("node:assert/strict");
const { fromGemini, TBC } = require("../analyzer.js");
const row = (key, quote, status = "Confirmed", question = "") => ({
  key,
  quote,
  status,
  question,
});
const run = (text, ...findings) => fromGemini(text, { findings });
test("semantic features outside the local dictionary enter the checklist only with evidence", () => {
  const r = run(
    "Build a web app. Readers can place holds on library books.",
    row("features", "place holds on library books"),
    row("deliverable", "web app"),
    row("budget", "$4000"),
  );
  assert.equal(r.discarded, 1);
  assert.ok(
    r.checklist.some((c) => c.value === "place holds on library books"),
  );
  assert.equal(r.fields.find((f) => f.key === "budget").value, TBC);
});
test("reject responses without source support", () => {
  assert.throws(
    () => run("Build a site", row("features", "payments")),
    /evidence/,
  );
  assert.throws(() => run("Build a site"), /evidence/);
});
test("negative context overrides an isolated phrase", () => {
  const r = run(
    "Build a website. No payments.",
    row("deliverable", "website"),
    row("features", "payments"),
  );
  assert.deepEqual(
    r.checklist.map((c) => c.value),
    ["website"],
  );
  assert.ok(
    r.fields.find((f) => f.key === "exclusions").value === "No payments",
  );
});
test("optional additions and early milestones stay outside commitments", () => {
  const r = run(
    "Build a site. Maybe add login. First draft due 4 May 2027. Launch by 1 June 2027.",
    row("deliverable", "site"),
    row("features", "login"),
    row("deadline", "4 May 2027"),
  );
  assert.equal(r.fields.find((f) => f.key === "features").value, TBC);
  assert.equal(r.fields.find((f) => f.key === "deadline").value, "1 June 2027");
});
test("invalid date and ambiguous currency never reach the draft", () => {
  const r = run(
    "Build a site. Due 31 February 2027. Budget 50k.",
    row("deliverable", "site"),
    row("deadline", "31 February 2027"),
    row("budget", "50k"),
  );
  for (const k of ["deadline", "budget"])
    assert.equal(r.fields.find((f) => f.key === k).value, TBC);
});
test("a targeted follow-up is kept and an invented amount is removed", () => {
  const r = run(
    "Maybe allow library holds. Budget TBD.",
    row(
      "features",
      "Maybe allow library holds",
      "Unclear",
      "Do library holds belong in this version?",
    ),
    row("budget", "Budget TBD", "Unclear", "Is $9000 the limit?"),
  );
  assert.ok(
    r.ask.some((q) => q.value === "Do library holds belong in this version?"),
  );
  assert.ok(!r.ask.some((q) => q.value.includes("9000")));
});
test("quoted negatives do not cancel the positive part of a request", () => {
  const r = run(
    "Members can book rooms without registration.",
    row("features", "book rooms without registration"),
    row("features", "registration"),
  );
  assert.deepEqual(
    r.checklist.map((c) => c.value),
    ["book rooms"],
  );
  assert.equal(
    r.fields.find((f) => f.key === "exclusions").value,
    "without registration",
  );
});
test("a quote deadline and an event date are not handoff dates", () => {
  const r = run(
    "Build a landing page. Quote by 3 June 2027. The event is on 17 July 2027.",
    row("deliverable", "landing page"),
    row("deadline", "3 June 2027"),
    row("deadline", "17 July 2027"),
  );
  assert.equal(r.rows.find((f) => f.key === "deadline").status, "Missing");
});
test("a date suffix cannot turn the final release into the earlier review", () => {
  const r = run(
    "Design review 3 March 2027, go live 13 March 2027.",
    row("milestones", "3 March 2027"),
    row("deadline", "13 March 2027"),
  );
  assert.equal(
    r.fields.find((f) => f.key === "deadline").value,
    "13 March 2027",
  );
});
test("drop withdrawn values even when the model repeats them", () => {
  const r = run(
    "Ignore the old budget of $600. Budget up to $690 plus tax.",
    row("budget", "$600"),
    row("budget", "$690"),
  );
  assert.equal(
    r.fields.find((f) => f.key === "budget").value,
    "up to $690 plus tax",
  );
  assert.ok(!r.ask.some((q) => q.key === "budget"));
});
test("a deposit and monthly hosting are not alternative budgets", () => {
  const r = run(
    "Hosting $30/month. We paid a $400 deposit. Budget £3,000 including VAT.",
    row("budget", "$30"),
    row("budget", "$400"),
    row("budget", "£3,000"),
  );
  assert.equal(
    r.fields.find((f) => f.key === "budget").value,
    "£3,000 including VAT",
  );
  assert.ok(!r.ask.some((q) => q.key === "budget"));
});
test("separate the required feature from an optional one", () => {
  const r = run(
    "Search is required, login would be nice.",
    row("features", "Search"),
    row("features", "login"),
  );
  assert.equal(r.fields.find((f) => f.key === "features").value, "Search");
  assert.ok(!r.ask.some((q) => q.key === "style"));
  assert.ok(r.ask.some((q) => q.key === "features"));
});
test("a URL preservation obligation stays on the migration checklist", () => {
  const text = "Migrate the blog and keep the current URLs.";
  const r = run(text, row("extra", "keep the current URLs"));
  assert.deepEqual(
    r.checklist.map((c) => c.value),
    ["keep the current URLs"],
  );
  const optional = run(
    "Maybe keep the current URLs.",
    row("extra", "Maybe keep the current URLs", "Unclear"),
  );
  assert.equal(optional.checklist.length, 0);
});
