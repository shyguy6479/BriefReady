// Both browser builds and the Node test suite use this exact extractor.
const BriefReady = (() => {
  const TBC = "To be confirmed";
  const project =
    /\b(?:e[- ]?commerce (?:store|site|website|platform)|(?:online|web) (?:shop|store)|landing page|web ?site|(?:portfolio|marketing|business|company|brochure) site|(?:mobile|web|iOS|android|native) (?:application|app)|app|dashboard|software|web portal|portal|platform|site|brand identity|logo(?: design)?|branding|poster|brochure|flyer|pitch deck|presentation|illustration|newsletter|campaign|video|animation|chatbot|API|plugin|prototype|shop|store|blog|wireframes?|mockups?|design system|social media posts?)\b/gi;
  const count =
    /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|single|twelve|fifteen|twenty)[ -](?:web ?pages?|screens?|pages?|sections?|views?)\b/gi;
  const pageNames =
    /\b(?:home(?:page)?|about(?: us)?|services|pricing|contact(?: us)?(?! form)|menu|portfolio|gallery|testimonials|case studies|products?|blog|FAQ|checkout|shop|team|categories|cart|support|bookings?|profile|settings|onboarding|login|sign[ -]?up)\b/gi;
  const features =
    /\b(?:contact forms?|enquiry forms?|inquiry forms?|booking (?:forms?|calendar|system)|online (?:payments?|ordering|booking)|(?:user |social |google )?(?:log[ -]?in|sign[ -]?in|sign[ -]?up|registration|authentication|accounts?)|(?:payment|stripe|razorpay) (?:gateway|links?|integration|processing|checkout)|payments?|(?:shopping )?cart|checkout|product (?:catalog(?:ue)?|search|filters?)|(?:live )?chat(?:bot)?|(?:email |push )?notifications?|admin (?:panel|dashboard)|search(?: bar)?|filters?|(?:newsletter|email) (?:signup|sign-up|subscription)|forms?|(?:class |appointment )?bookings?|subscriptions?|reservations?|wishlist|analytics|WhatsApp(?: button| link| integration)?|Google Maps|map embed|GPS tracking|reports?|file uploads?|reviews|(?:social media|social) links|dark mode|export to (?:CSV|PDF)|CSV export|PDF export|order tracking|live stock levels|(?:appointment |class )?scheduler|scheduling|calendar|inventory management|photo gallery|image carousel|CMS|API integration|blog section|SEO|multilingual support|password reset|donations?|shopping basket|product listings?|coupon codes?|Stripe|Razorpay|PayPal)\b/gi;
  const limits =
    /\b(?:wordpress|webflow|shopify|react(?:\.js)?|vue(?:\.js)?|next\.js|tailwind(?: css)?|figma|flutter|wix|squarespace|woocommerce|firebase|supabase|django|python|node\.js|html|pdf|svg|png|jpeg|jpg|ai files?|mobile[- ](?:first|friendly|responsive)|responsive|iOS|android|WCAG(?: [\d.]+)?(?: AA[A]?)?|chrome|safari|desktop only|english|hindi|telugu)\b/gi;
  const money =
    /(?:(?:₹|\$|€|£|\b(?:INR|USD|EUR|GBP|Rs\.?))\s*\d[\d,]*(?:\.\d+)?(?:\s?(?:[kKmM]\b|lakhs?\b))?|\b\d[\d,]*(?:\.\d+)?\s?(?:INR|USD|EUR|GBP|rupees|dollars|lakhs?)\b)/gi;
  const exactDate =
    /\b(?:\d{4}-\d\d?-\d\d?|(?:\d{1,2}(?:st|nd|rd|th)?[\s-]+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)[\s-]+\d{1,2}(?:st|nd|rd|th)?)(?:,?[\s-]+\d{4})?|(?:within|in) (?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:business |working )?(?:days?|weeks?|months?) (?:of|from|after) (?:kick[- ]?off|sign[- ]?off|approval|contract signing|deposit))\b/gi;
  const looseDate =
    /\b(?:asap|a\.s\.a\.p|as soon as possible|soon(?:ish)?|urgent(?:ly)?|quick(?:ly)?|rush|immediately|fast turnaround|(?:early|late|mid|by|in|before|end of) (?:the )?(?:month|week|year|Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)|(?:this|next) (?:week|month|weekend|year)|(?:next |this |by )?(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|today|tomorrow|(?:in|within) (?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|a few|a couple of) (?:business |working )?(?:days?|weeks?|months?)|\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})\b/gi;
  const style =
    /\b(?:modern|clean|beautiful|nice|sleek|professional(?: looking)?|simple|basic|intuitive|polished|elegant|cool|attractive|stunning|minimal(?:ist|istic)?|fresh|stylish|creative|premium|eye[- ]catching|amazing|trendy|user[- ]friendly|easy to use|seamless|high[- ]quality|fast(?:er)?|scalable|lightweight|engaging|unique|bold|fun|classy|smooth|secure|better)\b/gi;
  const uncertain =
    /\b(?:maybe|possibly|perhaps|might|could (?!you)|optional(?:ly)?|if possible|if (?:time|budget)|would be nice|nice[- ]to[- ]have|not sure|consider(?:ing)?|probably|ideally|hopefully|tentative(?:ly)?|tbd|to be (?:confirmed|decided)|unsure|around|roughly|approximately|about (?=\d|[₹$£€])|prefer(?:ably)?|potentially|flexible|or\b(?! less| fewer| under))|\?/i;
  const negative =
    /\b(?:no(?! later than| more than)|not(?! more than)|never|without|exclude[ds]?|excluding|avoid|skip|except|don['’]t|doesn['’]t|won['’]t|can['’]t|isn['’]t|out of scope|do not|rather than|instead of)\b/i;
  const questions = {
    deliverable: "What exactly should I deliver at handoff?",
    scope:
      "Which pages or sections should be included, and how many are there?",
    features: "Which features must work at launch, and what can wait?",
    deadline: "What is the firm delivery date, including the year?",
    budget: "What budget range and currency should I plan around?",
    content:
      "Who will supply the final copy, images and brand assets, and when?",
    acceptance: "What checks must the work pass, and who will sign it off?",
    constraints: "Which tools, formats or platform requirements are mandatory?",
    style: "Could you share a reference and point out what you like about it?",
    extra: "Which items are essential for this phase?",
    exclusions: "What should we explicitly leave out of this phase?",
  };
  const labels = {
    deliverable: "Deliverable",
    scope: "Pages & sections",
    features: "Features",
    deadline: "Deadline",
    budget: "Budget",
    content: "Content owner",
    acceptance: "Acceptance criteria",
    constraints: "Technical requirements",
    style: "Design & quality",
    extra: "Scope details",
    exclusions: "Exclusions",
  };
  const hits = (s, re) => Array.from(s.matchAll(re), (m) => m[0]);
  function calendarDate(value) {
    if (/^(?:in|within) /i.test(value)) return true;
    const normalized = value
      .replace(/(\d)(?:st|nd|rd|th)\b/i, "$1")
      .replace(/,/g, "")
      .replace(/-/g, " ");
    const parts = normalized.split(/\s+/);
    if (parts.length !== 3) return false;
    let [year, month, day] = parts.map(Number);
    if (parts[0].length !== 4 || !Number.isFinite(year)) {
      year = Number(parts[2]);
      month =
        "jan feb mar apr may jun jul aug sep oct nov dec".split(" ").indexOf(
          parts
            .find((x) => /[a-z]/i.test(x))
            ?.slice(0, 3)
            .toLowerCase(),
        ) + 1;
      day = Number(parts.find((x) => /^\d{1,2}$/.test(x)));
    }
    return (
      year >= 1000 &&
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= new Date(Date.UTC(year, month, 0)).getUTCDate()
    );
  }
  function analyze(text) {
    if (typeof text !== "string" || !text.trim() || text.length > 6000)
      throw Error("Enter a client request of up to 6,000 characters.");
    const found = [];
    const add = (key, quote, status = "Confirmed", reason = "") => {
      if (!quote || !text.includes(quote)) throw Error("Missing evidence");
      if (
        !found.some(
          (f) =>
            f.key === key &&
            f.quote.toLowerCase() === quote.toLowerCase() &&
            f.status === status,
        )
      )
        found.push({ key, status, quote, reason });
    };
    const chunks = text
      .split(
        /(?:[\n;!•]+|(?<!\bRs)\.(?=\s|$)|(?<=\?)\s+|\s+(?=(?:with no\b|without\b|excluding\b|except\b|(?:and )?(?:maybe|perhaps|possibly|ideally)\b|(?:and )?(?:budget is|deadline is)\b))|\s+and\s+(?=(?:no |not |don[’\x27]t ))|,?\s+(?:but|however)\s+|,\s+(?=(?:we |i |they |(?:no|without|maybe|possibly|ideally|optional|budget|deadline|launch|due)\b))|\s+and\s+(?=(?:we |i |they |maybe |no |without |ideally |possibly )))/i,
      )
      .map((x) => x.trim())
      .filter(Boolean);
    const vagueReason =
      "This wording leaves room for different interpretations.";
    for (const s of chunks) {
      const maybe = uncertain.test(s),
        neg = negative.test(s);
      const flag = (key, reason) =>
        add(
          key,
          s,
          "Unclear",
          reason || "The wording is conditional or offers alternatives.",
        );
      const mark = (key, q, soft = maybe) => (soft ? flag(key) : add(key, q));
      if (neg) {
        if (/\bno (?:fixed |set )?(?:budget|deadline|timeline)\b/i.test(s))
          flag(
            /budget/i.test(s) ? "budget" : "deadline",
            "No firm limit was agreed.",
          );
        else if (
          maybe ||
          /\b(?:not only|not just|not yet|no idea|not decided)\b/i.test(s)
        )
          flag("extra");
        else add("exclusions", s);
        continue;
      }
      const items = hits(s, project);
      const lower = s.toLowerCase();
      for (const q of items) {
        const before = lower.slice(0, lower.indexOf(q.toLowerCase()));
        if (items.length > 1 && /\bfor (?:[\w-]+ ){0,5}$/.test(before))
          continue;
        if (
          /\b(?:provide|send|share|suppl(?:y|ied)|already have)\b/i.test(
            before,
          ) &&
          /^(logo|video|branding|illustration)/i.test(q)
        )
          continue;
        if (
          /^(blog|shop|store|site|dashboard|app)$/i.test(q) &&
          items.length > 1 &&
          /\b(?:with|include|including|pages?|sections?|home|for|to)\b/i.test(
            before,
          )
        )
          continue;
        if (
          /\b(?:provide|supply|send|share|have|use|our existing|already|like|integrate|via|with)\b/i.test(
            s.slice(0, s.toLowerCase().indexOf(q.toLowerCase())).slice(-30),
          ) &&
          /^(logo|video|blog|api|shop|store|site|illustration|branding|dashboard|newsletter)/i.test(
            q,
          )
        )
          continue;
        if (
          /\b(?:existing|example|reference)\b/i.test(s) &&
          !/redesign|revamp|rebuild|build|create|need/i.test(s)
        )
          continue;
        mark(
          "deliverable",
          q,
          maybe &&
            (!/\b(?:maybe|perhaps|possibly|ideally|optional)\b/i.test(s) ||
              uncertain.test(s.slice(0, s.indexOf(q) + q.length))),
        );
      }
      const nums = hits(s, count),
        names = hits(s, pageNames);
      if (
        names.length >= 2 &&
        (/\b(pages?|screens?|sections?|views?)\b/i.test(s) ||
          /\b(?:home|about|pricing|services|menu)\b/i.test(s))
      ) {
        const first = s.indexOf(names[0]),
          last = s.lastIndexOf(names.at(-1)) + names.at(-1).length;
        mark("scope", s.slice(first, last));
      }
      if (
        /\b\d+\s*(?:-|–|to)\s*\d+\s+(?:pages|screens|sections|views)\b/i.test(s)
      )
        flag("scope", "Agree on one count for the first release.");
      else for (const q of nums) mark("scope", q);
      if (/\blanding page\b/i.test(s) && !nums.length && !names.length)
        mark("scope", s.match(/landing page/i)[0]);
      const openCount = s.match(
        /\b(?:a few|several|some|couple of|multiple|few|various|many|handful of) (?:\w+ )?(?:screens?|pages?|sections?|views?)\b/i,
      );
      if (openCount)
        add(
          "scope",
          openCount[0],
          "Unclear",
          "The number of pages or screens is open.",
        );
      for (const q of hits(s, features)) {
        if (
          /\b(?:usual|standard|basic|some)\s+$/i.test(s.slice(0, s.indexOf(q)))
        )
          flag("features", vagueReason);
        else mark("features", q);
      }
      for (const q of hits(s, limits)) mark("constraints", q);
      const openFeatures = s.match(
        /\b(?:usual|standard|basic|some|all|normal|typical|etc\b|and more|similar|like)\s*(?:\w+ )?(?:features?|functionality|stuff|things|options?|tools?|integrations?|forms?)\b|\betc\b|\band so on\b/i,
      );
      if (openFeatures)
        add("features", openFeatures[0], "Unclear", vagueReason);
      // A time attached to a conversation is not a delivery promise.
      const meeting =
        /\b(?:talk|discuss|meet|meeting|call|sync|catch up)\b/i.test(s) &&
        !/\b(?:launch|deliver|deadline|due|ship|live|release|finish)\b/i.test(
          s,
        );
      const dates = meeting ? [] : hits(s, exactDate);
      if (dates.length) {
        for (const d of dates) {
          if (
            /\b(?:supply|send|provide|share)\b/i.test(s) &&
            !/\b(?:launch|deadline|due|live|finish|delivery)\b/i.test(s)
          )
            continue;
          if (
            maybe ||
            dates.length > 1 ||
            !calendarDate(d) ||
            (/\b(?:kickoff|start date|started|since|founded|created in)\b/i.test(
              s,
            ) &&
              !/\b(?:within|after|from|launch|deliver|due|deadline)\b/i.test(s))
          )
            flag(
              "deadline",
              "Check that the date is valid, includes a year and applies to final delivery.",
            );
          else add("deadline", d);
        }
      } else if (!meeting)
        for (const q of hits(s, looseDate))
          add(
            "deadline",
            q,
            "Unclear",
            "Confirm a calendar date before scheduling.",
          );
      const amounts = hits(s, money);
      if (amounts.length) {
        if (
          maybe ||
          amounts.length > 1 ||
          (/\d[kKmM]?\s*(?:-|–|to)\s*\d/.test(s) &&
            /budget|price|cost|spend|pay/i.test(s) &&
            !dates.length) ||
          /\b(?:per|hourly|rate|price|deposit|costs?|monthly)\b/i.test(s)
        )
          flag(
            "budget",
            "Check the total budget, currency and any separate costs.",
          );
        else {
          const pos = s.indexOf(amounts[0]),
            prefix = s
              .slice(0, pos)
              .match(
                /(?:under|below|up to|maximum(?: of)?|max|capped at|less than|no more than|within|at most|not more than)\s*[:=]?\s*$/i,
              );
          add(
            "budget",
            s.slice(prefix ? prefix.index : pos, pos + amounts[0].length),
          );
        }
      } else if (
        /\b(?:budget|(?:pay|spend|cap|limit)\s+\d+[kKmM]?|affordable|cheap|low[- ]cost|inexpensive|cost[- ]effective)\b/i.test(
          s,
        )
      )
        flag("budget", "The spending limit or currency needs confirmation.");
      if (
        /\b(?:content|copy(?:writing)?|images?|photos?|assets?|text|logo|brand guidelines|product descriptions?)\b/i.test(
          s,
        ) &&
        /\b(?:supply|provide|share|send|prepare|responsible|sends?|writes?|handles?|create|supplies|provides|provided|supplied|own|have|give)\b/i.test(
          s,
        )
      ) {
        if (
          /\b(?:we|i|client|you|our team|designer|team|my team|customer|owner|agency|assistant|manager|coordinator|editor|copywriter|marketing)\b/i.test(
            s,
          ) &&
          !hits(s, style).length &&
          !hits(s, looseDate).length
        )
          mark("content", s);
        else
          flag(
            "content",
            "Confirm who owns the final materials and when they will arrive.",
          );
      }
      if (
        /\b(?:accepted (?:if|when|once)|acceptance(?: criteria| tests?)?|done (?:if|when|once|means)|sign[- ]?off (?:if|when|once|requires)|approve (?:if|when|once)|must pass|passes? (?:all|the)|complete (?:if|when|once)|success criteria|loads? in (?:under|less than)|consider it done)\b/i.test(
          s,
        )
      ) {
        if (
          maybe ||
          hits(s, style).length ||
          s.length < 18 ||
          /\b(?:unknown|unclear|pending|later)\b/i.test(s)
        )
          flag("acceptance", vagueReason);
        else add("acceptance", s);
      }
      for (const q of hits(s, style)) add("style", q, "Unclear", vagueReason);
      if (
        maybe &&
        !found.some((f) => f.status === "Unclear" && s.includes(f.quote))
      )
        flag("extra");
    }
    const isApp = found.some(
      (f) =>
        f.key === "deliverable" &&
        /\b(?:app|application|dashboard|portal)\b/i.test(f.quote),
    );
    const isDesign =
      found.some(
        (f) =>
          f.key === "deliverable" &&
          /logo|identity|poster|illustration|flyer|branding|video|brochure|presentation|animation|deck|posts/i.test(
            f.quote,
          ),
      ) &&
      !found.some(
        (f) => f.key === "deliverable" && /website|app|site/i.test(f.quote),
      );
    // Contradictory milestones, totals and page counts cannot silently win.
    for (const key of ["deadline", "budget", "scope"]) {
      const group = found.filter(
        (x) =>
          x.key === key &&
          x.status === "Confirmed" &&
          (key !== "scope" || hits(x.quote, count).length),
      );
      if (group.length > 1)
        for (const x of group) {
          x.status = "Unclear";
          x.reason = "Multiple values were found. Agree on which one applies.";
        }
    }
    const required = [
      "deliverable",
      ...(isDesign ? ["constraints"] : ["scope", "features"]),
      "deadline",
      "budget",
      "content",
      "acceptance",
    ];
    const rows = [];
    for (const key of Object.keys(labels)) {
      const same = found.filter((f) => f.key === key);
      if (!same.length && required.includes(key))
        same.push({
          key,
          status: "Missing",
          quote: "",
          reason: "No clear answer found in the request.",
        });
      const label = key === "scope" && isApp ? "Screens & views" : labels[key];
      for (const f of same) rows.push({ ...f, label });
    }
    const fields = [],
      ask = [];
    for (const key of Object.keys(labels)) {
      const same = rows.filter((f) => f.key === key);
      if (!same.length) continue;
      const verified = same
          .filter((x) => x.status === "Confirmed")
          .map((f) => f.quote),
        open = same.filter((x) => x.status !== "Confirmed");
      const label = same[0].label;
      fields.push({ key, label, value: verified.join(" · ") || TBC });
      if (open.length) {
        const terms = open
          .map((x) => x.quote)
          .filter(Boolean)
          .slice(0, 3)
          .map((s) => "“" + (s.length > 70 ? s.slice(0, 67) + "…" : s) + "”")
          .join(", ");
        let q = questions[key];
        if (key === "scope" && isApp)
          q = "Which screens and user journeys should the first version cover?";
        if (key === "style")
          q =
            "What would " +
            terms +
            " look like in practice? Could you share a reference or a measurable target?";
        else if (terms)
          q = "Regarding " + terms + ", " + q[0].toLowerCase() + q.slice(1);
        ask.push({ key, label, value: q });
        if (verified.length)
          fields.push({
            key: key + "-open",
            label: label + " (open)",
            value: TBC,
          });
      }
    }
    const checklist = rows
      .filter(
        (f) =>
          f.status === "Confirmed" &&
          ["deliverable", "scope", "features", "constraints"].includes(f.key),
      )
      .map((f) => ({ value: f.quote, done: false }));
    return { rows, fields, ask, checklist };
  }
  return { analyze, TBC };
})();
if (typeof module !== "undefined") module.exports = BriefReady;
