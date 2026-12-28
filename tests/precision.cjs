// Synthetic checks, each with one targeted error to catch. Run against any analyzer module.
const { analyze } = require(process.argv[2] || "../analyzer.js");
const cases = [
  [
    "A first draft is due on 1 May 2027. Launch on 22 May 2027.",
    "deadline",
    "22 May 2027",
  ],
  ["We need a website. First draft due 14 June 2027.", "deadline", null],
  [
    "The prototype is due by 10 June 2027 and final delivery by 8 July 2027.",
    "deadline",
    "8 July 2027",
  ],
  ["We will send the photos next week. Build a website.", "deadline", null],
  ["The old site launched on 2 May 2024. Rebuild it.", "deadline", null],
  [
    "Logo design. Sign-off by our team on 15 May 2027. Final handoff by 30 May 2027.",
    "deadline",
    "30 May 2027",
  ],
  ["Hosting is $20 per month. Project budget is $900.", "budget", "$900"],
  ["The booking deposit is ₹500. Build a website.", "budget", null],
  ["Our products sell for $15 each.", "budget", null],
  [
    "Build a site for our bakery, including a contact form. Leave out payments.",
    "features",
    "contact form",
  ],
  ["Add search but leave out login.", "features", "search"],
  ["Bookings are out of scope. Include login.", "features", "login"],
  ["Include registration. Payments can wait.", "features", "registration"],
  [
    "We already have a website. We need a mobile app.",
    "deliverable",
    "mobile app",
  ],
  ["The reference app uses Stripe. Include search.", "features", "search"],
  [
    "We need a 3-page site. We will supply the logo and photos.",
    "scope",
    "3-page",
  ],
  ["Create a web app. It must work offline.", "features", "work offline"],
  [
    "We need a multilingual website. Support English and Hindi.",
    "constraints",
    "English · Hindi",
  ],
  ["Launch on 29 February 2028.", "deadline", "29 February 2028"],
  ["Deliver before 20 January 2027.", "deadline", "before 20 January 2027"],
];
let correct = 0;
for (const [request, key, expected] of cases) {
  const r = analyze(request);
  const values =
    r.rows
      .filter((x) => x.key === key && x.status === "Confirmed")
      .map((x) => x.quote)
      .join(" · ") || null;
  if (
    values === expected &&
    !(
      expected === null &&
      r.rows.some((x) => x.key === key && x.status === "Unclear")
    )
  )
    correct++;
  else console.log("Mismatch:", key, request, values);
}
console.log(correct, "of", cases.length, "targeted checks passed");
if (correct !== cases.length) process.exitCode = 1;
