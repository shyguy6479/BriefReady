const { test } = require("node:test");
const assert = require("node:assert/strict");
const { analyze, TBC } = require("../analyzer.js");
function check(request) {
  const { rows, fields, ask, checklist } = analyze(request);
  for (const row of rows) {
    assert.ok(["Confirmed", "Unclear", "Missing"].includes(row.status));
    if (row.status === "Missing") assert.equal(row.quote, "");
    else assert.ok(row.quote.length && request.includes(row.quote));
    if (row.status !== "Confirmed") {
      assert.ok(ask.some((q) => q.key === row.key));
      assert.ok(
        fields.some((f) => f.key.split("-")[0] === row.key && f.value === TBC),
      );
    }
  }
  for (const c of checklist)
    assert.ok(
      rows.some((r) => r.status === "Confirmed" && r.quote === c.value),
    );
  for (const f of fields)
    if (f.value !== TBC)
      assert.equal(
        f.value,
        rows
          .filter((r) => r.key === f.key && r.status === "Confirmed")
          .map((r) => r.quote)
          .join(" · "),
      );
  return {
    rows,
    fields,
    ask,
    checklist,
    has: (key, status, quote) =>
      rows.some(
        (r) =>
          r.key === key && r.status === status && (!quote || r.quote === quote),
      ),
  };
}
test("Round 1 example: no invented deadline or page count", () => {
  const r = check("Build a modern website quickly.");
  assert.ok(r.has("deliverable", "Confirmed", "website"));
  assert.ok(r.has("style", "Unclear", "modern"));
  assert.ok(r.has("deadline", "Unclear", "quickly"));
  assert.deepEqual(
    r.checklist.map((c) => c.value),
    ["website"],
  );
  assert.equal(r.ask[0].key, "scope");
  for (const k of ["scope", "features", "budget", "content", "acceptance"])
    assert.ok(r.has(k, "Missing"));
});
test("detailed site with named pages and signoff", () => {
  const r = check(
    "Build a five-page website with Home, About, Services, Blog and Contact. Include a contact form. Use WordPress. We will supply text and photos. Budget is ₹50,000. Launch on 30 January 2027. Done when the form sends email to the owner.",
  );
  assert.equal(r.ask.length, 0);
  assert.ok(
    r.has("scope", "Confirmed", "Home, About, Services, Blog and Contact"),
  );
  assert.ok(r.has("constraints", "Confirmed", "WordPress"));
  assert.ok(r.has("budget", "Confirmed", "₹50,000"));
});
test("different project types use different scope language", () => {
  assert.match(check("Build a mobile app.").ask[0].value, /screens/);
  assert.ok(!check("Design a logo.").fields.some((f) => f.key === "scope"));
});
test("input bounds", () => {
  for (const s of [null, "", "  ", "x".repeat(6001)])
    assert.throws(() => analyze(s));
  check("x".repeat(6000));
});
test("negative feature is excluded", () => {
  const r = check("Build a website with no payments. Do not add login.");
  assert.ok(r.has("deliverable", "Confirmed", "website"));
  assert.equal(r.checklist.length, 1);
  assert.ok(r.has("exclusions", "Confirmed"));
});
test("optional feature alongside an agreed feature", () => {
  const r = check("Build a website with login and maybe payments.");
  assert.ok(r.has("features", "Unclear"));
  assert.ok(r.has("features", "Confirmed", "login"));
  assert.ok(!r.checklist.some((c) => /payments/.test(c.value)));
});
test("budget conflicts", () => {
  let r = check("Budget $2000. Budget $3000.");
  assert.ok(r.has("budget", "Unclear"));
  assert.ok(!r.has("budget", "Confirmed"));
});
test("budget cap retains qualifier", () =>
  assert.ok(
    check("Keep it under ₹40,000.").has("budget", "Confirmed", "under ₹40,000"),
  ));
test("context is not a deliverable", () =>
  assert.equal(
    check("Create a landing page for my new app.").rows.filter(
      (r) => r.key === "deliverable",
    ).length,
    1,
  ));
test("content handover is not launch", () =>
  assert.ok(
    check("We will supply copy by 10 March 2027.").has("deadline", "Missing"),
  ));
test("two dates need human review", () =>
  assert.ok(
    !check("Launch by 2027-02-02. Launch by 2027-02-04.").has(
      "deadline",
      "Confirmed",
    ),
  ));
test("multiple page counts", () =>
  assert.ok(
    check("A 4-page website. We want 7 pages.").has("scope", "Unclear"),
  ));
test("optional terms not confirmed", () =>
  assert.ok(
    !check("Maybe a chatbot and payments.").rows.some(
      (r) => r.status === "Confirmed",
    ),
  ));
test("unknown request leaves all fields open", () =>
  assert.ok(check("Can you help me").fields.every((f) => f.value === TBC)));
for (const [key, quote] of [
  ["deadline", "quickly"],
  ["deadline", "ASAP"],
  ["deadline", "30 February 2027"],
  ["deadline", "2027-02-29"],
  ["deadline", "03/04/2027"],
  ["deadline", "next week"],
  ["deadline", "by Friday"],
  ["deadline", "15 March"],
  ["budget", "50k"],
  ["budget", "around $700"],
  ["budget", "₹400 or ₹500"],
  ["features", "usual features"],
  ["scope", "a few pages"],
  ["style", "user-friendly"],
]) {
  test("needs clarification: " + quote, () =>
    assert.ok(
      check(
        (key === "budget" ? "Budget is " : "We need it ") + quote + ".",
      ).has(key, "Unclear"),
    ),
  );
}
for (const date of [
  "2028-02-29",
  "June 1, 2027",
  "31 December 2027",
  "within two weeks of kickoff",
]) {
  test("firm deadline: " + date, () =>
    assert.ok(
      check("Launch by " + date + ".").has("deadline", "Confirmed", date),
    ),
  );
}
test("a range is not an agreed single count", () => {
  const r = check("Build 5-6 pages. Budget ₹20-30k.");
  assert.ok(r.has("scope", "Unclear"));
  assert.ok(r.has("budget", "Unclear"));
});
test("a meeting is not a handoff deadline", () =>
  assert.ok(check("We should talk tomorrow.").has("deadline", "Missing")));
test("content owner by role", () =>
  assert.ok(
    check("My assistant will share the copy.").has("content", "Confirmed"),
  ));
test("amount without currency remains open", () =>
  assert.ok(check("We can pay 50k.").has("budget", "Unclear")));
