# MakeFud

[![CI](https://github.com/tahaenasraoui-debug/makefud-app/actions/workflows/ci.yml/badge.svg)](https://github.com/tahaenasraoui-debug/makefud-app/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Empty fridge? Type what you have. Get recipes sorted by prep time, calories, or ingredient count.

MakeFud is a zero-build, ultra-lean web application that turns whatever ingredients you have left in your pantry or fridge into healthy, realistic meals. It minimizes food waste and takes the stress out of cooking on a budget or with limited time.

---

## Preview

![MakeFud App Screenshot](screenshot.png)

---

## Features

- **Fridge-to-Plate Matching:** Enter whatever raw ingredients you have on hand (individually or as a comma-separated list) to find recipes that maximize what you already own.
- **Missing Ingredients Breakdown:** Normalized word-boundary ingredient matching with singularization shows exactly which extra items a recipe needs without false partial matches.
- **Zero-Cost Sorting:** Instant client-side sorting by preparation time, calories per serving, or total ingredient count.
- **Offline / Demo Mode:** Ships with built-in mock recipes so you can run and test the app immediately without an API key or internet connection.
- **Zero-Build Architecture:** Pure HTML, native CSS, and vanilla ES6+ (`index.html` and `app.js`). No `npm`, bundlers, compilers, or heavy frameworks.
- **Responsive & Accessible:** Dark and light theme support based on system settings, safe-area viewport handling, and full keyboard navigation.
- **Privacy First:** API keys are stored locally in your browser's `localStorage` and sent strictly to `api.spoonacular.com`.

---

## Quick Start

### 1. Run Locally

Because there is no build step, you can run the app directly:

```bash
# Clone the repository
git clone https://github.com/tahaenasraoui-debug/makefud-app.git
cd makefud-app

# Serve using Python (or any static HTTP server)
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open http://localhost:8000 in your browser. Demo mode is on by default, so no API key is needed.

### 2. Enable Live Recipes with a Spoonacular API Key

To query real recipes instead of the built-in demo dataset:

1. Create a free account at [spoonacular.com/food-api](https://spoonacular.com/food-api) and copy your API key from your Spoonacular dashboard.
2. In MakeFud, click the **Settings** gear button in the top-right corner.
3. Paste your key into **Spoonacular API key** and press **Enter** (or click **Save key**).
4. Toggle off **Use demo / mock data** and run a search.

Your key is saved only in your browser's `localStorage` as plain text and sent only to `api.spoonacular.com`. Do not save a personal key on shared or public computers.

### 3. Run Tests

Unit tests use Node's built-in test runner with zero dependencies:

```bash
node --test
```

---

## Contributing

Contributions, bug reports, and feature suggestions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for the full ground rules and good first issues. For larger changes or new features, please open an issue first to discuss the approach before writing code.

1. Fork the repository and create a branch from `main` (e.g., `git checkout -b fix/short-description` or `feat/short-description`).
2. Keep pull requests focused on a single change and follow the existing code style.
3. Run the local tests and verify the app in your browser (`index.html` or `python3 -m http.server`) before opening a PR:

   ```bash
   node --test
   ```

4. Open a Pull Request describing what changed and why (include a screenshot or GIF for UI changes, and link any related issue).

Keep the zero-build constraint (vanilla HTML, CSS, and ES6+ only — no bundlers or frameworks) and never commit Spoonacular API keys.

When reporting bugs, please include steps to reproduce, expected vs. actual behavior, whether you were in demo or live mode, and your browser/OS details.

## Disclaimer

Please also review [DISCLAIMER.md](DISCLAIMER.md) regarding dietary and nutrition information.

## License

MIT — see [LICENSE](LICENSE).
