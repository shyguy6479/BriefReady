# BriefReady

[Open the demo](https://shyguy6479.github.io/BriefReady/) · Team TeachHack · HackTheFuture, Round 2

BriefReady turns one client message into an editable project brief. Its review separates explicit wording, unclear language and missing decisions. Select any quote to check it in the original. There is no sign-in, API key, installation or database.

## 60-second walkthrough

1. Paste **Build a modern website quickly.** and select **Analyze request**.
2. Select **Unclear**. Click “quickly” to find the source. No delivery date was inferred.
3. Open **Draft brief**. Change a field after obtaining a client answer, add a checklist item and check it. The original review stays unchanged.
4. Open **Questions**. Edit or remove answered questions. Copy the remaining questions, copy everything, or download the draft as plain text.
5. Select **New request** to clear the workspace. Compare the mobile app and brand identity examples.

## Run locally

Open index.html directly in a modern browser. All scripts, fonts and illustrations are bundled. For localhost, run the following in this folder and open http://127.0.0.1:8080/.

    python3 -m http.server 8080 --bind 127.0.0.1

Run the extractor regression suite with Node.js 20 or newer. No package installation is needed.

    node --test tests/analyzer.test.js

The optional end-to-end check needs playwright-core and Google Chrome. Run from the project root.

    npm install --no-save --package-lock=false playwright-core
    node tests/browser.cjs

To test a deployment, pass its full URL as the first argument to tests/browser.cjs. GitHub Pages serves the repository root on main. No build step is needed.

## How it works

- **analyzer.js** segments one English request, recognizes common web, app and design terms and detects hedging, exclusions, vague wording and conflicting values. It checks calendar dates and preserves currency qualifiers. Each finding has a category, status, literal quote and explanation. Missing items have no quote.
- Only confirmed quotes populate initial brief values and tasks. Other fields retain “To be confirmed”. Questions follow a fixed priority order beginning with scope, functionality, timing and budget. The order is a design heuristic.
- **app.js** handles evidence highlighting, editable fields, independent checklist and question state, copying, text export and reset. Text is escaped before insertion. Browser clipboard permissions may require manual paste or copy.
- **index.html**, **style.css** and **assets/** contain the responsive interface, original illustrations, bundled DM Sans and Newsreader fonts and Lucide icons. License files are in assets.

## Choices and limitations

The Round 1 proposal considered Streamlit, Gemini and Pydantic. This version uses deterministic JavaScript running on the device. That makes the deployment reproducible on static hosting and keeps pasted messages out of a model provider's systems. Codex assisted development of the implementation, interface, tests and documentation. No generative model processes client text at runtime.

Use one request of up to 6,000 characters. No analytics, application storage or request uploads are included. The host still receives ordinary page visits. Avoid confidential data. Copies, local files and browser-managed restoration are outside the app's control.

This is a draft aid. Unfamiliar vocabulary, mixed languages, multiple projects, indirect references, conditions or complex negations can be missed or misclassified. “Confirmed” indicates detected wording, not legal agreement. “Missing” means no clear answer was recognized. Dates are not checked against today's date. Review every field. Edits to fields, tasks and questions are independent. Reanalysis replaces the draft after confirmation. Closing the tab may lose changes.

## Research behind the design

[Méndez Fernández et al., NaPiRE](https://arxiv.org/abs/1611.10288) motivated separate treatment of missing decisions. [NASA's requirements checklist](https://www.nasa.gov/reference/appendix-c-how-to-write-a-good-requirement/) informed traceability and testable acceptance criteria. [Femmer et al.](https://www.sciencedirect.com/science/article/abs/pii/S0164121216000789) informed the use of language cues as prompts for human review. The synthetic regression suite checks implementation behavior. It does not measure accuracy on real client messages.

### Reproduce the formative check

Run `node tests/benchmark.cjs`. This compares seven category labels on each of 12 developer-written synthetic requests. The script reduces mixed categories to Unclear. It checks only the status of the category, not the quality or completeness of all phrases or follow-up questions. The initial run matched 80/84 field labels. We used the same examples to tune the extractor, so the retest is a regression check. The test set is small, synthetic and not independent.
