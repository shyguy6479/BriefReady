# BriefReady

[Open the demo](https://shyguy6479.github.io/BriefReady/) · [Vercel app](https://briefready-teachhack.vercel.app/) · Team TeachHack · HackTheFuture, Round 2

BriefReady turns one client message into an editable project brief. Its review separates explicit wording, unclear language and missing decisions. Select any quote to check it in the original. Each new web analysis starts with Gemini. If Gemini fails, BriefReady automatically completes the review on your device. The public demo needs no sign-in or personal API key.

## 60-second walkthrough

1. Paste **Build a modern website quickly.** and select **Analyze with Gemini**.
2. Select **Unclear**. Click “quickly” to find the source. No delivery date was inferred.
3. Open **Draft brief**. Change a field after obtaining a client answer, add a checklist item and check it. The original review stays unchanged.
4. Open **Questions**. Edit or remove answered questions. Copy the remaining questions, copy everything, or download the draft as plain text.
5. Select **New request** to clear the workspace. Compare the mobile app and brand identity examples.

## Gemini analysis

Typing and loading examples stay local. Submitting via **Analyze with Gemini** or the keyboard shortcut sends the message to the server. The server calls the [Google Gemini API](https://ai.google.dev/gemini-api/docs/structured-output) with a JSON schema. The default model is Gemini 3.1 Flash-Lite. Pydantic checks the response shape, labels and length bounds. The API drops unsupported quotes, and the browser checks every surviving quote again. Local checks handle conflicting values, price caps, dates, milestones and exclusions. Every draft value starts as source wording or an explicit unresolved field. Generated follow-up questions remain editable.

The review identifies the engine used. A timeout, quota limit, server error, network failure or unusable response triggers an automatic on-device review with a reason. Every new analysis tries Gemini again. To retry the same message after fallback, choose **Edit** and analyze again. Confirming reanalysis replaces previous edits. **Cancel** stops waiting and preserves the draft without triggering fallback. Stopping a request does not undo transmission or guarantee cancellation at Google.

### Response time and recovery

The demo runs its Vercel function in Mumbai, close to the test client. The API reads Gemini’s structured response as a stream. It waits for the completion marker, validates the entire JSON document and checks the quotes before sending one result to the browser. It keeps the same model, 6,000-character input, 6,144-token output limit and required question field. It never displays partial findings. Each worker can reuse its provider connection pool on servers with ASGI lifespan support. GitHub Pages opens a connection to the backend in advance and can reuse CORS approval for ten minutes. Neither operation sends the client message.

On a stalled stream, dropped connection or temporary provider failure, the server can make one more attempt with the same input. For messages up to 1,500 characters the server allows six seconds between reads on the first attempt and eleven seconds on retry. Messages over 1,500 characters get nine and fifteen seconds. The full operation has a 29-second server deadline. Quota errors, authorization errors, explicit retry restrictions, blocked outputs and validation failures do not trigger a provider retry. A persistent failure still results in an on-device review. The browser can retry a connection failure once before it receives a response, within the same 33-second overall deadline. A retry may incur an additional provider charge.

Inspect the POST response’s `Server-Timing` header for elapsed server time and provider attempt count. It contains no client text. Tests exercise dropped streams, long messages, quota limits, interrupted connections, browser cancellation and the server deadline.

## Run locally

Open index.html directly for on-device analysis only. For the full app, install Python 3.11+ and run these commands in this folder.

    python3 -m venv .venv
    .venv/bin/python -m pip install -r requirements.txt
    .venv/bin/python serve.py

Use http://127.0.0.1:8765/. Place a dedicated [Google AI Studio key](https://aistudio.google.com/apikey) in a private .env file as `GEMINI_API_KEY=your_key` or export it in the server environment. The local server rereads the file. Keep it out of version control. Avoid serving this folder with a generic static file server, which may expose .env. The local app exposes only public assets and the /api/analyze route.

## Deploy

Import the repository on Vercel using the Other preset. The build copies a public allowlist. Python in api/analyze.py runs as a function. Set GEMINI_API_KEY as a sensitive production variable and redeploy. GEMINI_MODEL optionally overrides the model. BRIEF_ACCESS_CODE optionally gates access to the proxy. Use a dedicated key, set provider quotas and configure platform rate limits before public traffic. The app's limit of 12 attempts per minute per warm process does not cap total spend across instances. Never add a service key to browser JavaScript, a static config, a URL or a git commit.

GitHub Pages serves the frontend only. This project's Pages origin calls the Vercel backend. If you fork, update the host and endpoint in app.js and the allowed Pages origin in api/analyze.py, or run both on the same Vercel origin. GET /api/analyze reports configuration, without testing the provider. POST accepts a JSON object with one string field named text.

## Tests

Run the following with Node.js 20+ and the Python environment above.

    node --test tests/*.test.js
    node tests/benchmark.cjs
    node tests/precision.cjs
    node tests/scenarios.cjs
    .venv/bin/python -m unittest discover -s tests

The 20 targeted checks cover non-final dates, item prices, explicit exclusions, context and offline features. The on-device baseline at ff222cd passed 5/20 and the tuned rules passed 20/20 on those same cases. They are developer-written examples, not an independent accuracy estimate. The hybrid unit tests use simulated model outputs. The scenario tests replay recorded Gemini responses to fictional requests. The Python tests mock the provider and check response validation, limits, status codes and file isolation.

The optional end-to-end check needs playwright-core and Google Chrome. Run from the project root.

    npm install --no-save --package-lock=false playwright-core
    node tests/browser.cjs
    node tests/cloud.cjs http://127.0.0.1:8765/

Pass a deployment URL to either browser test to check the deployed frontend. Both intercept the API in web tests. The cloud suite simulates success, cancellation, automatic fallback and recovery. The workflow suite tests offline files or a simulated provider outage. GitHub Pages serves the repository root on main. No build step is needed.

## How it works

- **analyzer.js** segments one English request, recognizes common web, app and design terms and detects hedging, exclusions, vague wording and conflicting values. It checks calendar dates and preserves currency qualifiers. Each finding has a category, status, literal quote and explanation. Missing items have no quote.
- Only confirmed quotes populate initial brief values and tasks. Other fields retain “To be confirmed”. Questions follow a fixed priority order beginning with scope, functionality, timing and budget. The order is a design heuristic.
- **app.js** handles evidence highlighting, editable fields, independent checklist and question state, copying, text export and reset. Text is escaped before insertion. Browser clipboard permissions may require manual paste or copy.
- **index.html**, **style.css** and **assets/** contain the responsive interface, original illustrations, bundled DM Sans and Newsreader fonts and Lucide icons. License files are in assets.

## Choices and limitations

The web interface uses HTML, CSS and JavaScript, with Python, FastAPI and Pydantic for Gemini. OpenAI Codex assisted development of the implementation, interface, tests and documentation.

Use one request of up to 6,000 characters. Submitting in the web app sends the message through the backend to Google. Fallback cannot undo that transmission. Open the offline HTML file directly to keep text on your device. BriefReady has no request database or analytics. Hosting and Google may process or retain information under their respective terms. Remove sensitive information and obtain any necessary client permission first. Clipboard copies and downloads can persist beyond the tab.

This is a draft aid. Unfamiliar vocabulary, mixed languages, multiple projects, indirect references, conditions or complex negations can be missed or misclassified. “Confirmed” indicates detected wording, not legal agreement. “Missing” means no clear answer was recognized. Dates are not checked against today's date. Review every field. Edits to fields, tasks and questions are independent. Reanalysis replaces the draft after confirmation. Closing the tab may lose changes.

## Research behind the design

[Méndez Fernández et al., NaPiRE](https://arxiv.org/abs/1611.10288) motivated separate treatment of missing decisions. [NASA's requirements checklist](https://www.nasa.gov/reference/appendix-c-how-to-write-a-good-requirement/) informed traceability and testable acceptance criteria. [Femmer et al.](https://www.sciencedirect.com/science/article/abs/pii/S0164121216000789) informed the use of language cues as prompts for human review. The synthetic regression suite checks implementation behavior. It does not measure accuracy on real client messages.

### Reproduce the formative check

Run `node tests/benchmark.cjs`. This compares seven category labels on each of 12 developer-written synthetic requests. The script reduces mixed categories to Unclear. It checks only the status of the category, not the quality or completeness of all phrases or follow-up questions. The initial run matched 80/84 field labels. We used the same examples to tune the extractor, so the retest is a regression check. The test set is small, synthetic and not independent.


### Gemini scenario evaluation

We wrote 14 fictional requests modeled on client messages, including a clinic, a Shopify migration, an event site, a bilingual bakery request and a design handoff. We sent each through the same Python Gemini function used by the web app and checked the resulting fields, unresolved evidence and task list. The text and expected terms are in [requests.json](tests/requests.json). The [saved responses](tests/gemini-samples.json) are the validated model findings before browser checks.

| Scenario set | Checks passed |
| --- | ---: |
| Original 10 messages, original responses and original analyzer at 2d1e902 | 42/52 |
| Original 10 messages, original responses and updated analyzer | 52/52 |
| Original 10 messages, new responses with updated prompt and analyzer | 52/52 |
| Four more messages with updated prompt and analyzer | 24/24 |

The changes separate required work from optional features and exclusions, preserve budget limits and tax wording, and distinguish a final handoff from reviews, event dates and requests for quotes. The original responses also pass after the browser fixes alone. These checks show an improvement to the combined product. They cannot isolate a benefit from the prompt itself.

Each check compares specified terms in one field or the checklist. A question mark marks unresolved evidence and an exclamation mark forbids listed terms in confirmed work. The checks do not score the wording of every question or identify every possible omission. These are developer-written regression examples used during tuning. Results do not estimate accuracy on unseen projects. Five timed-out calls during the second run were retried for the evaluation. Scores cover completed responses only. In normal use the app falls back automatically on timeout.

Run `node tests/scenarios.cjs` to replay both sets without an API key. To reproduce the baseline from this repository's Git history, run the following. The old implementation is expected to fail ten checks.

    git show 2d1e902:analyzer.js > /tmp/briefready-original.cjs
    node tests/scenarios.cjs /tmp/briefready-original.cjs
