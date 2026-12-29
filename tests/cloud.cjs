// Exercise the browser's cloud workflow without a billable request.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1280, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.setDefaultTimeout(6000);
      const problems = [];
      page.on("pageerror", (e) => problems.push(e.message));
      let mode = "ok",
        posts = 0;
      const text =
        "Build a web app. Readers can reserve a study room. Maybe support group sessions.";
      await page.route("**/api/analyze", async (route) => {
        posts++;
        assert.equal(route.request().method(), "POST");
        assert.equal(route.request().postDataJSON().text.trim(), text);
        if (mode === "recoverConnection") {
          mode = "ok";
          return route.abort();
        }
        if (mode === "network") return route.abort();
        if (mode === "invalid")
          return route.fulfill({ status: 200, body: "not json" });
        if (mode === "empty")
          return route.fulfill({
            json: { model: "gemini-3.1-flash-lite", findings: [] },
          });
        if (mode === "pause" || mode === "timeout") {
          await new Promise((r) => setTimeout(r, 600));
        } else if (mode !== "ok") {
          return route.fulfill({
            status: mode === "quota" ? 429 : 503,
            json: { error: mode },
          });
        }
        await route.fulfill({
          json: {
            model: "gemini-3.1-flash-lite",
            findings: [
              {
                key: "deliverable",
                status: "Confirmed",
                quote: "web app",
                question: "",
              },
              {
                key: "features",
                status: "Confirmed",
                quote: "reserve a study room",
                question: "",
              },
              {
                key: "features",
                status: "Unclear",
                quote: "Maybe support group sessions",
                question: "Are group sessions needed at launch?",
              },
              {
                key: "budget",
                status: "Confirmed",
                quote: "£900",
                question: "",
              },
            ],
            discarded: 0,
          },
        });
      });
      await page.addInitScript(() => {
        const timer = window.setTimeout.bind(window);
        window.setTimeout = (fn, delay, ...args) =>
          timer(
            fn,
            window.shortTimer && delay === 33000 ? 100 : delay,
            ...args,
          );
      });
      await page.goto(process.argv[2] || "http://127.0.0.1:8765/", {
        timeout: 30000,
      });
      const click = (a) =>
        page
          .locator('[data-action="' + a + '"]')
          .first()
          .click();
      const fit = async () =>
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
        );
      await page.fill("#request", text);
      assert.equal(await page.locator("#local, #gemini").count(), 0);
      assert.match(await page.innerText("#analyze"), /Analyze with Gemini/);
      assert.match(await page.innerText("#disclosure"), /Google Gemini/);
      await fit();
      assert.ok(await page.isVisible("#cloudNote"));
      assert.ok(!(await page.isVisible("#hint")));
      assert.equal(posts, 0);
      await page.click("#analyze");
      await page.waitForSelector("#engine");
      await fit();
      assert.match(await page.innerText("#engine"), /Gemini/);
      await click("go-brief");
      await fit();
      const values = await page
        .locator("#entry textarea")
        .evaluateAll((xs) => xs.map((x) => x.value));
      assert.ok(values.includes("reserve a study room"));
      assert.ok(!values.some((x) => x.includes("£900")));
      await page.fill("#fields-0", "Preserve my edits");
      await click("go-ask");
      await fit();
      assert.ok(
        (
          await page
            .locator(".askrow textarea")
            .evaluateAll((xs) => xs.map((x) => x.value))
        ).includes("Are group sessions needed at launch?"),
      );
      assert.equal(posts, 1);
      await click("edit");
      await page.fill("#request", text + " ");
      mode = "pause";
      await page.click("#analyze");
      await page.click("#ok");
      await page.waitForSelector("#cancel");
      await fit();
      await page.click("#cancel");
      await page.waitForSelector("#analyze:enabled");
      assert.equal(await page.inputValue("#request"), text + " ");
      assert.ok(!(await page.isVisible("#engine")));
      await click("resume");
      await click("go-brief");
      assert.equal(await page.inputValue("#fields-0"), "Preserve my edits");
      for (const [failure, reason] of Object.entries({
        quota: /quota/,
        network: /reach/,
        invalid: /evidence/,
        empty: /evidence/,
        not_configured: /configured/,
        provider: /complete/,
        timeout: /too long/,
      })) {
        await click("new");
        await page.click("#ok");
        await page.fill("#request", text);
        mode = failure;
        await page.evaluate(
          (short) => (window.shortTimer = short),
          mode === "timeout",
        );
        const before = posts;
        await page.click("#analyze");
        await page.waitForSelector("#engine.fallback");
        assert.equal(posts, before + (failure === "network" ? 2 : 1));
        assert.equal(await page.isVisible("#modal[open]"), false);
        assert.match(await page.innerText("#engine"), /On-device analysis/);
        assert.match(await page.innerText("#engine"), reason);
        await fit();
        await click("edit");
        mode = "ok";
        await page.evaluate(() => (window.shortTimer = false));
        await page.click("#analyze");
        await page.click("#ok");
        await page.waitForSelector("#engine:not(.fallback)");
        assert.match(await page.innerText("#engine"), /Gemini/);
        assert.equal(posts, before + (failure === "network" ? 3 : 2));
      }
      await click("new");
      await page.click("#ok");
      await page.fill("#request", text);
      const beforeRetry = posts;
      mode = "recoverConnection";
      await page.click("#analyze");
      await page.waitForSelector("#engine:not(.fallback)");
      assert.equal(posts, beforeRetry + 2);
      assert.deepEqual(problems, []);
      console.log(width, "Gemini simulation passed");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
