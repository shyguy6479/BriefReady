// Synthetic formative evaluation. Labels set by the developer, not independent users.
// Column order: deliverable / scope / features / deadline / budget / content / acceptance.
// C = confirmed, U = unclear, M = missing. Mixed findings collapse to U.
const { analyze } = require("../analyzer");
const fields = [
  "deliverable",
  "scope",
  "features",
  "deadline",
  "budget",
  "content",
  "acceptance",
];
const cases = [
  [
    "Cafe",
    "CCCUCCM",
    "Need a website for our cafe. 3 pages with a menu and a booking form. Launch next Friday. Budget INR 18,000. I will send photos.",
  ],
  [
    "Portfolio",
    "CUCUMMM",
    "Make me a portfolio site, just a few sections with a contact form. I need it soon.",
  ],
  [
    "Store",
    "CMCCUMM",
    "Can we talk tomorrow? Build an online store. Include Stripe and a cart. Launch by 1 March 2027. Budget around $900.",
  ],
  [
    "Gym",
    "CCCMUCM",
    "Develop an Android app with six screens and class booking. We supply images. Budget flexible.",
  ],
  [
    "Consulting",
    "CMUCCMM",
    "Build a site for our firm. Maybe offer live chat. Go live on 2027-04-08. Keep it under £2,000.",
  ],
  [
    "Agency",
    "CCCUCCM",
    "Please create a 4-page website with a newsletter signup. I will provide copy. Budget €1200. Ready in 3 weeks.",
  ],
  [
    "Product",
    "CCMUMMM",
    "Create a landing page. No checkout. Can we go live before May?",
  ],
  [
    "Internal",
    "CMCMUMM",
    "Build a dashboard showing live stock levels and CSV export. We can pay 20k.",
  ],
  [
    "School",
    "CCCCMCC",
    "We need a website with Home, About and Contact pages. Include a contact form. We will send the copy. Deliver by July 3, 2027. Done when the form sends to our inbox.",
  ],
  [
    "Marketplace",
    "CMUUMMM",
    "We need a web app. Payments would be nice if time permits. Launch ASAP.",
  ],
  [
    "Studio",
    "CMCMMCM",
    "We need a website with an appointment scheduler. My assistant will supply all the text.",
  ],
  [
    "Events",
    "CCCUUMM",
    "Build an event website with 5 pages and registration. Deadline is 30 February 2027. Budget is $500 or $900.",
  ],
];
let counts = {
    C: { C: 0, U: 0, M: 0 },
    U: { C: 0, U: 0, M: 0 },
    M: { C: 0, U: 0, M: 0 },
  },
  correct = 0;
for (const [name, expected, input] of cases) {
  const { rows } = analyze(input);
  const actual = fields
    .map((key) => {
      const group = rows.filter((x) => x.key === key).map((x) => x.status[0]);
      return group.includes("U") ? "U" : group.includes("C") ? "C" : "M";
    })
    .join("");
  console.log(name, expected, actual);
  for (let i = 0; i < fields.length; i++) {
    counts[expected[i]][actual[i]]++;
    if (expected[i] === actual[i]) correct++;
  }
}
console.table(counts);
console.log(
  correct,
  "of",
  fields.length * cases.length,
  "field labels matched",
);
