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
        if (route.request().method() === "GET")
          return route.fulfill({
            json: { configured: true, protected: false },
          });
        posts++;
        assert.equal(route.request().method(), "POST");
        assert.deepEqual(route.request().postDataJSON(), { text });
        if (mode === "quota")
          return route.fulfill({ status: 429, json: { error: "quota" } });
        if (mode === "pause") {
          await new Promise((r) => setTimeout(r, 600));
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
      await page.click("#gemini");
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
      await click("edit");
      await page.click("#local");
      await page.click("#analyze");
      await page.click("#ok");
      await page.waitForSelector("#engine");
      assert.match(await page.innerText("#engine"), /On-device/);
      await click("go-brief");
      await page.fill("#fields-0", "My manual draft");
      await click("edit");
      mode = "quota";
      await page.click("#gemini");
      await page.click("#analyze");
      await page.click("#ok");
      await page.waitForSelector("#modal[open]");
      await page.getByText("Gemini unavailable", { exact: true }).waitFor();
      await page.keyboard.press("Escape");
      await click("resume");
      await click("go-brief");
      assert.equal(await page.inputValue("#fields-0"), "My manual draft");
      await click("edit");
      mode = "pause";
      await page.click("#gemini");
      await page.click("#analyze");
      await page.click("#ok");
      await page.click("#cancel");
      await page.waitForSelector("#analyze");
      assert.equal(await page.inputValue("#request"), text);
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
