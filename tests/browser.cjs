const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const url =
  process.argv[2] || pathToFileURL(process.cwd() + "/index.html").href;
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1280, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 850 } });
      page.setDefaultTimeout(6000);
      const errors = [],
        traffic = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.addInitScript(() => {
        // Keep this test isolated from the user's real clipboard.
        window.testClipboard = "";
        Object.defineProperty(navigator, "clipboard", {
          value: {
            writeText: async (text) => {
              window.testClipboard = text;
            },
            readText: async () => window.testClipboard,
          },
        });
      });
      await page.goto(url, { timeout: 30000 });
      await page.evaluate(() => document.fonts.ready);
      // Let the browser finish its initial favicon and font requests.
      await page.waitForLoadState("networkidle");
      page.on("request", (request) => traffic.push(request.url()));
      const click = (a) =>
        page
          .locator('[data-action="' + a + '"]')
          .first()
          .click();
      async function verify() {
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "Horizontal overflow at " + width,
        );
        assert.deepEqual(errors, []);
        assert.deepEqual(traffic, []);
      }
      await verify();
      await page.click("#analyze");
      assert.ok(await page.isVisible("#request"));
      await click("sample-0");
      await page.click("#analyze");
      await verify();
      await click("filter-Unclear");
      await page.locator(".quote").filter({ hasText: "quickly" }).click();
      assert.equal(await page.innerText("mark.selected"), "quickly");
      await click("go-brief");
      await verify();
      await page.fill("#fields-0", "One site for the bakery");
      await click("add-task");
      await page.locator(".checkrow textarea").last().fill("Check links");
      await page.locator(".checkrow input").last().check();
      await click("go-ask");
      await verify();
      await page.fill("#ask-0", "Which pages do you need?");
      await click("remove-1");
      await click("add-ask");
      await page.locator(".askrow textarea").last().fill("Is Tuesday good?");
      await click("copy-ask");
      assert.match(
        await page.evaluate(() => window.testClipboard),
        /^1. Which pages do you need\?/,
      );
      await click("copy-all");
      const all = await page.evaluate(() => window.testClipboard);
      for (const text of [
        "One site for the bakery",
        "[x] Check links",
        "Is Tuesday good?",
        "To be confirmed",
      ])
        assert.ok(all.includes(text));
      const dl = page.waitForEvent("download");
      await click("download");
      const stream = await (await dl).createReadStream();
      let file = "";
      stream.setEncoding("utf8");
      for await (const chunk of stream) file += chunk;
      assert.equal(file, all);
      await click("go-brief");
      assert.equal(
        await page.inputValue("#fields-0"),
        "One site for the bakery",
      );
      await click("edit");
      await click("resume");
      await click("new");
      await page.click("#ok");
      assert.equal(await page.inputValue("#request"), "");
      await page.evaluate(
        () =>
          (window.testClipboard =
            "<img src=x onerror=alert(1)> Build a website ASAP."),
      );
      await page.click("#paste");
      await page.click("#analyze");
      assert.equal(await page.locator("#original img").count(), 0);
      await verify();
      await click("new");
      await page.click("#ok");
      await click("sample-2");
      await page.click("#analyze");
      await click("go-ask");
      assert.equal(await page.locator(".askrow").count(), 0);
      await verify();
      console.log(width + "px passed, no application requests after load");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
