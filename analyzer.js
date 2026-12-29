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
    /\b(?:(?:work|works|run|runs) offline|book (?:an? )?(?:appointments?|rooms?|tickets?)|offline (?:support|mode)|contact forms?|enquiry forms?|inquiry forms?|booking (?:forms?|calendar|system)|online (?:payments?|ordering|booking)|(?:user |social |google )?(?:log[ -]?in|sign[ -]?in|sign[ -]?up|registration|authentication|accounts?)|(?:payment|stripe|razorpay) (?:gateway|links?|integration|processing|checkout)|payments?|(?:shopping )?cart|checkout|product (?:catalog(?:ue)?|search|filters?)|(?:live )?chat(?:bot)?|(?:email |push )?notifications?|admin (?:panel|dashboard)|search(?: bar)?|filters?|(?:newsletter|email) (?:signup|sign-up|subscription)|forms?|(?:class |appointment )?bookings?|subscriptions?|reservations?|wishlist|analytics|WhatsApp(?: button| link| integration)?|Google Maps|map embed|GPS tracking|reports?|file uploads?|reviews|(?:social media|social) links|dark mode|export to (?:CSV|PDF)|CSV export|PDF export|order tracking|live stock levels|(?:appointment |class )?scheduler|scheduling|calendar|inventory management|photo gallery|image carousel|CMS|API integration|blog section|SEO|multilingual support|password reset|donations?|shopping basket|product listings?|coupon codes?|Stripe|Razorpay|PayPal)\b/gi;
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
    /\b(?:no(?! later than| more than)|not(?! more than| later than| before| only| just)|nahi(?:n)?|mat (?:add|karo)|never|without|exclude[ds]?|excluding(?! (?:VAT|GST|tax(?:es)?)\b)|avoid|skip|except|don['’]t|doesn['’]t|won['’]t|can['’]t|isn['’]t|out of scope|leave out|can wait|defer(?:red)?|postpone[ds]?|phase (?:two|2) only|do not|rather than|instead of)\b/i;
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
    milestones: "Which intermediate dates and review steps are fixed?",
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
    milestones: "Milestones",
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
  const prior =
    /\b(?:reference (?:site|app|website)|(?:old|previous|current|existing) (?:website|site|app|store)|already (?:have|use|own)|launched on|originally (?:built|launched))\b/i;
  const phase =
    /\b(?:first (?:draft|proof|cut)|initial (?:draft|proof)|mockups?|prototype|sign[- ]?off|feedback|(?:client |design |internal )?review(?: date)?|wireframes?|kickoff|kick-off|review meeting|interim delivery|beta test)\b/i;
  const finalDate =
    /\b(?:launch(?:es)?|go[- ]live|release date|final (?:handoff|delivery|release|version)|production release|publish)\b/i;
  // Dates tied to an event or a price quotation are not delivery dates.
  const nonDelivery =
    /\b(?:wedding|conference|event|concert|festival|ceremony|workshop|webinar|opening)(?: date| itself)?(?:\s+(?:is|falls|takes place|starts|happens))?(?:\s+(?:on|set for|scheduled for|is|starts|falls|takes place|happens)\b|\s*:)|\b(?:quote|estimate|proposal|quotation|bid|pricing) (?:is )?(?:due|before|by|on|needed)\b/i;
  const outdated =
    /\b(?:(?:old|previous|superseded|original|former) (?:launch date|deadline|delivery date|budget|estimate)|(?:ignore|disregard|scratch) (?:the |our |that )?(?:earlier |old |previous )?(?:deadline|budget|date|estimate))\b/i;
  const otherCost =
    /\b(?:products? (?:sell|cost)|sells? for|each|per (?:order|item|product|ticket)|booking deposit|ticket price|unit price|shipping fee|menu prices?)\b/i;
  const partialCost =
    /\b(?:per|hourly|rate|price|deposit|costs?|monthly|weekly|yearly|hosting|subscription fee)\b/i;
  const action =
    /\b(?:redesign|revamp|rebuild|build|create|need|replace|add|want|update|migrate)\b/i;
  function sourceChecks(text) {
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
    // Separate contrasting clauses before applying negation, hedging or dates.
    // Preserve the original slices so highlights still point to the user's words.
    const chunks = text
      .split(
        /(?:,\s*|\s+and\s+)(?=(?:then\s+)?(?:(?:client |design |internal )?review\b|go[- ]live\b|(?:the )?(?:total |approved |project )*budget\b|(?:the )?(?:new |revised )(?:launch date|deadline|budget)\b|not (?!more than|later than|before)|(?:\S+\s+){1,5}(?:would be nice|is optional|can wait|is out of scope)\b))/i,
      )
      .flatMap((part) =>
        part.split(
          /(?:[\n;!•]+|(?<!\bRs)\.(?=\s|$)|(?<=\?)\s+|(?:,\s*|\s+and\s+)(?=(?:final (?:delivery|handoff|launch|release)|launch |go live |first draft |deadline |budget |leave out |exclude |include |add |we need ))|\s+(?=(?:with no\b|without\b|excluding\b(?! (?:VAT|GST|tax(?:es)?)\b)|except\b|(?:and )?(?:maybe|perhaps|possibly|ideally)\b|(?:and )?(?:(?<!project |total |approved |old )budget is|deadline is)\b))|\s+and\s+(?=(?:no |not |don[’\x27]t ))|,?\s+(?:but|however)\s+|,\s+(?=(?:we |i |they |(?:no|without|maybe|possibly|ideally|optional|budget|deadline|launch|due)\b))|\s+and\s+(?=(?:we |i |they |maybe |no |without |ideally |possibly )))/i,
        ),
      )
      .map((x) => x.trim())
      .filter(Boolean);
    const vagueReason =
      "This wording leaves room for different interpretations.";
    for (const s of chunks) {
      if (outdated.test(s)) continue;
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
      if (prior.test(s) && !action.test(s)) continue;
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
        (nonDelivery.test(s) && !finalDate.test(s)) ||
        (/\b(?:talk|discuss|meet|meeting|call|sync|catch up)\b/i.test(s) &&
          !/\b(?:launch|deliver|deadline|due|ship|live|release|finish)\b/i.test(
            s,
          ));
      const supply =
        /\b(?:supply|send|provide|share)\b/i.test(s) &&
        /\b(?:photos?|files?|copy|content|assets?|logo|text|images?)\b/i.test(
          s,
        );
      const interim =
        (supply || phase.test(s)) &&
        !finalDate.test(s) &&
        !/\b(?:after|from|of) (?:kick[- ]?off|approval|sign[- ]?off)\b/i.test(
          s,
        );
      const dates = meeting ? [] : hits(s, exactDate);
      if (interim && (dates.length || hits(s, looseDate).length)) {
        mark(
          "milestones",
          s,
          maybe || dates.length !== 1 || !calendarDate(dates[0]),
        );
      } else if (dates.length) {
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
          else {
            const modifier = s
              .slice(0, s.indexOf(d))
              .match(
                /(?:no later than|not later than|not before|before|after|by end of day on)\s+$/i,
              );
            add("deadline", (modifier?.[0] || "") + d);
          }
        }
      } else if (!meeting)
        for (const q of hits(s, looseDate))
          add(
            "deadline",
            q,
            "Unclear",
            "Confirm a calendar date before scheduling.",
          );
      const separateCost =
        otherCost.test(s) ||
        (/\b(?:deposit|retainer|hosting|per (?:hour|month|year|class|session|seat|user)|monthly|hourly rate)\b|\/(?:mo(?:nth)?|yr|hour)\b/i.test(
          s,
        ) &&
          !/\b(?:total|project|budget)\b/i.test(s));
      const amounts = separateCost ? [] : hits(s, money);
      if (amounts.length) {
        if (
          maybe ||
          amounts.length > 1 ||
          (/\d[kKmM]?\s*(?:-|–|to)\s*\d/.test(s) &&
            /budget|price|cost|spend|pay/i.test(s) &&
            !dates.length) ||
          (partialCost.test(s) && !/\b(?:project|total) budget\b/i.test(s))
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
                /(?:under|below|up to|(?:hard )?cap(?: of| is)?|budget ceiling(?: of)?|maximum(?: of)?|max|capped at|less than|no more than|within|at most|not more than)\s*[:=]?\s*$/i,
              );
          const end = pos + amounts[0].length;
          const qualifier = s
            .slice(end)
            .match(
              /^\s*(?:(?:incl(?:uding)?\.?|excl(?:uding)?\.?|plus|with|before|\+)\s*(?:tax(?:es)?|GST|VAT)|(?:tax(?:es)?|GST|VAT) (?:included|excluded)|all[- ]in|maximum|max|ceiling|cap)\b/i,
            );
          add(
            "budget",
            s.slice(
              prefix ? prefix.index : pos,
              end + (qualifier?.[0].length || 0),
            ),
          );
        }
      } else if (
        !separateCost &&
        !/\bif (?:the )?budget (?:allows|permits)\b/i.test(s) &&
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
      for (const q of hits(s, style)) {
        if (
          /^nice$/i.test(q) &&
          /\b(?:would be nice|nice[- ]to[- ]have)\b/i.test(s)
        )
          continue;
        add("style", q, "Unclear", vagueReason);
      }
      if (
        maybe &&
        !found.some((f) => f.status === "Unclear" && s.includes(f.quote))
      )
        flag("extra");
    }
    return found;
  }
  function analyze(text) {
    return build(sourceChecks(text));
  }
  function checkConflicts(found) {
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
  }
  function build(found, customQuestions = {}) {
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
    checkConflicts(found);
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
      const label =
        key === "scope" && isApp
          ? "Screens & views"
          : key === "scope" && isDesign
            ? "Outputs & revisions"
            : labels[key];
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
        if (key === "scope" && isDesign)
          q = "Which outputs and how many rounds of revisions are included?";
        if (key === "style")
          q =
            "What would " +
            terms +
            " look like in practice? Could you share a reference or a measurable target?";
        else if (terms)
          q = "Regarding " + terms + ", " + q[0].toLowerCase() + q.slice(1);
        ask.push({ key, label, value: customQuestions[key] || q });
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
  // Gemini interprets meaning. This layer has the last word on evidence and
  // builds drafts from the literal source, never a generated summary.
  function fromGemini(text, response) {
    if (
      !Array.isArray(response?.findings) ||
      !response.findings.length ||
      response.findings.length > 40
    )
      throw Error("evidence");
    // Check the evidence without generating a second, local draft.
    const local = sourceChecks(text);
    checkConflicts(local);
    const rows = [],
      followups = {};
    let discarded = Number(response.discarded) || 0;
    // "6 April" is not the same date as "16 April". Likewise $50 and $500.
    function containsPhrase(a, b) {
      a = a.toLowerCase();
      b = b.toLowerCase();
      for (let i = a.indexOf(b); i >= 0; i = a.indexOf(b, i + 1)) {
        if (/\d/.test(b[0]) && /\d/.test(a[i - 1])) continue;
        if (/\d/.test(b.at(-1)) && /\d/.test(a[i + b.length])) continue;
        return true;
      }
      return false;
    }
    const overlap = (a, b) => containsPhrase(a, b) || containsPhrase(b, a);
    function include(item) {
      const existing = rows.find(
        (r) => r.key === item.key && overlap(r.quote, item.quote),
      );
      if (!existing) rows.push(item);
      else if (item.status === "Unclear" && existing.status !== "Unclear")
        Object.assign(existing, item);
    }
    for (const item of response.findings) {
      let { key, quote, status, question } = item;
      if (
        !Object.hasOwn(labels, key) ||
        !["Confirmed", "Unclear"].includes(status) ||
        typeof quote !== "string" ||
        !quote.trim() ||
        quote.length > 500 ||
        !text.includes(quote)
      ) {
        discarded++;
        continue;
      }
      // URL preservation is a migration requirement even if labeled as a general obligation.
      if (
        key === "extra" &&
        /\b(?:keep|retain|preserve|maintain)\b[^.!?]{0,50}\b(?:URLs?|permalinks?|redirects?)\b/i.test(
          quote,
        )
      )
        key = "constraints";
      const matching = local.filter((r) => overlap(r.quote, quote));
      const excluded = matching.find(
        (r) => r.key === "exclusions" && containsPhrase(r.quote, quote),
      );
      const milestone = matching.find((r) => r.key === "milestones");
      if (key === "features" && !excluded) {
        // Gemini may quote a whole sentence including its separate exclusion.
        const main = quote
          .split(
            /(?:,\s*|\s+)(?=without\b|not (?!only|just|more than)|excluding\b|instead of\b)/i,
          )[0]
          .trim();
        if (
          main.length >= 4 &&
          main !== quote &&
          !negative.test(main) &&
          local.some((r) => r.key === "exclusions" && quote.includes(r.quote))
        )
          quote = main;
      }
      if (key !== "exclusions" && (excluded || negative.test(quote))) {
        if (excluded) include({ ...excluded });
        discarded++;
        continue;
      }
      if (key === "deadline" && milestone) {
        include({ ...milestone });
        continue;
      }
      if (key === "exclusions" && !negative.test(quote)) {
        discarded++;
        continue;
      }
      const direct = matching.find(
        (r) => r.key === key && r.status === "Confirmed",
      );
      const doubt = matching.find(
        (r) => r.key === key && r.status === "Unclear",
      );
      // A model may label a real event date or a deposit as the project total.
      // Only use exact numeric facts whose surrounding clause passed source checks.
      if (
        !direct &&
        !doubt &&
        ((key === "deadline" && hits(quote, exactDate).length) ||
          (key === "budget" && hits(quote, money).length))
      ) {
        discarded++;
        continue;
      }
      let reason = "";
      // Never promote a partial quote from a tentative statement.
      if (
        uncertain.test(quote) ||
        (doubt && !direct) ||
        (key === "style" && hits(quote, style).length)
      ) {
        status = "Unclear";
        if (doubt) quote = doubt.quote;
      }
      if (key === "deadline" || key === "budget") {
        // Only a validated final date / project amount may become a commitment.
        if (direct && status === "Confirmed") quote = direct.quote;
        else if (!direct) status = "Unclear";
      }
      if (status === "Unclear") {
        reason =
          doubt?.reason ||
          "Check this point with the client before including it.";
        if (
          item.status === "Unclear" &&
          typeof question === "string" &&
          question.endsWith("?") &&
          question.length <= 220 &&
          !/[<>\r\n]|https?:/i.test(question) &&
          !(
            /\d/.test(question) &&
            question.match(/\d+/g).some((d) => !text.includes(d))
          )
        ) {
          followups[key] ??= question;
        }
      }
      include({ key, quote, status, reason });
    }
    if (!rows.length) throw Error("evidence");
    // A model sometimes omits the positive half of "do X without Y".
    // Recover only a recognized, definite action adjacent to the exclusion.
    for (const r of local) {
      if (
        r.key !== "features" ||
        r.status !== "Confirmed" ||
        !/^(?:book |export to |work offline)/i.test(r.quote)
      )
        continue;
      const tail = text.slice(text.indexOf(r.quote) + r.quote.length);
      if (/^\s+without\b/i.test(tail)) include({ ...r });
    }
    // Recover objective omissions, retaining unresolved conflicts and explicit exclusions.
    for (const r of local) {
      if (
        ["deadline", "budget", "milestones", "exclusions", "style"].includes(
          r.key,
        ) ||
        (r.key === "scope" && hits(r.quote, count).length) ||
        (r.status === "Unclear" && r.key === "features")
      )
        include({ ...r });
    }
    const result = build(rows, followups);
    result.discarded = discarded;
    return result;
  }
  return { analyze, fromGemini, TBC };
})();
if (typeof module !== "undefined") module.exports = BriefReady;
