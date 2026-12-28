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
