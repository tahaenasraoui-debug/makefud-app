import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

import defaultApi, {
  esc,
  safeUrl,
  normalizeTokens,
  sing,
  has,
  parseTags,
  normalizeApi,
  sortRecipes,
} from "../app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appPath = path.resolve(__dirname, "..", "app.js");

describe("module exports (ESM, CommonJS, and browser window)", () => {
  it("exports helpers via ESM named and default imports", () => {
    assert.equal(typeof has, "function");
    assert.equal(typeof defaultApi.has, "function");
    assert.equal(defaultApi.has, has);
  });

  it("exports helpers via CommonJS require", () => {
    const require = createRequire(import.meta.url);
    const cjs = require("../app.js");
    assert.equal(typeof cjs.has, "function");
    assert.equal(typeof cjs.safeUrl, "function");
    assert.equal(typeof cjs.parseTags, "function");
    assert.equal(typeof cjs.esc, "function");
  });

  it("attaches MakeFud to window in a zero-build browser script context", () => {
    const code = fs.readFileSync(appPath, "utf8");
    const sandbox = { window: {}, URL };
    vm.runInNewContext(code, sandbox);
    assert.ok(sandbox.window.MakeFud);
    assert.equal(sandbox.window.MakeFud.has("apples", "apple"), true);
    assert.equal(sandbox.window.MakeFud.has("egg", "eggplant"), false);
  });
});

describe("sing() normalization and singularization", () => {
  it("singularizes common plurals safely", () => {
    assert.equal(sing("apples"), "apple");
    assert.equal(sing("eggs"), "egg");
    assert.equal(sing("egg"), "egg");
    assert.equal(sing("tomatoes"), "tomato");
    assert.equal(sing("potatoes"), "potato");
    assert.equal(sing("berries"), "berry");
    assert.equal(sing("cherries"), "cherry");
    assert.equal(sing("cookies"), "cookie");
    assert.equal(sing("pies"), "pie");
    assert.equal(sing("radishes"), "radish");
    assert.equal(sing("peaches"), "peach");
    assert.equal(sing("cheeses"), "cheese");
    assert.equal(sing("sauces"), "sauce");
    assert.equal(sing("leaves"), "leaf");
    assert.equal(sing("olives"), "olive");
    assert.equal(sing("cloves"), "clove");
    assert.equal(sing("chilies"), "chili");
  });

  it("preserves non-plural words ending in s", () => {
    assert.equal(sing("asparagus"), "asparagus");
    assert.equal(sing("couscous"), "couscous");
    assert.equal(sing("hummus"), "hummus");
    assert.equal(sing("citrus"), "citrus");
    assert.equal(sing("watercress"), "watercress");
    assert.equal(sing("lemongrass"), "lemongrass");
    assert.equal(sing("molasses"), "molasses");
  });

  it("normalizes case, accents, punctuation, and empty values", () => {
    assert.equal(sing("  Bell Peppers "), "bell pepper");
    assert.equal(sing("Jalapeño Peppers"), "jalapeno pepper");
    assert.equal(sing("Sun-dried Tomatoes"), "sun dried tomato");
    assert.equal(sing(""), "");
    assert.equal(sing(null), "");
    assert.deepEqual(normalizeTokens("Baker's Chocolate"), ["bakers", "chocolate"]);
  });
});

describe("has() ingredient matching", () => {
  it("does not match partial substrings across word boundaries", () => {
    assert.equal(has("egg", "eggplant"), false);
    assert.equal(has("eggplant", "egg"), false);
    assert.equal(has("eggs", "eggplants"), false);
    assert.equal(has("apple", "pineapple"), false);
    assert.equal(has("apples", "pineapple"), false);
    assert.equal(has("pea", "chickpea"), false);
    assert.equal(has("pepper", "pepperoni"), false);
    assert.equal(has("grape", "grapefruit"), false);
    assert.equal(has("ham", "champignon"), false);
    assert.equal(has("rice", "licorice"), false);
  });

  it("matches singular and plural forms accurately", () => {
    assert.equal(has("egg", "egg"), true);
    assert.equal(has("eggs", "egg"), true);
    assert.equal(has("egg", "eggs"), true);
    assert.equal(has("apples", "apple"), true);
    assert.equal(has("apple", "apples"), true);
    assert.equal(has("chickpea", "chickpeas"), true);
    assert.equal(has("tomatoes", "tomato"), true);
    assert.equal(has("berry", "berries"), true);
    assert.equal(has("leaf", "bay leaves"), true);
  });

  it("matches whole-word token sequences in multi-word ingredients", () => {
    assert.equal(has("tomato", "cherry tomatoes"), true);
    assert.equal(has("bell pepper", "red bell peppers"), true);
    assert.equal(has("olive oil", "extra virgin olive oil"), true);
    assert.equal(has("olive oil", "oil"), true);
    assert.equal(has("pepper", "bell pepper"), true);
    assert.equal(has("green onion", "red onion"), false);
  });

  it("returns false for empty or invalid inputs", () => {
    assert.equal(has("", "egg"), false);
    assert.equal(has("egg", ""), false);
    assert.equal(has("   ", "egg"), false);
    assert.equal(has(null, "egg"), false);
    assert.equal(has("egg", undefined), false);
  });
});

describe("parseTags() comma-list tag parsing", () => {
  it("splits comma-separated ingredient lists into normalized unique tags", () => {
    assert.deepEqual(parseTags("egg, tomato, rice"), ["egg", "tomato", "rice"]);
    assert.deepEqual(
      parseTags("  Egg ,  Bell   Pepper , TOMATO, egg , "),
      ["egg", "bell pepper", "tomato"],
    );
  });

  it("handles single tags and empty inputs", () => {
    assert.deepEqual(parseTags("garlic"), ["garlic"]);
    assert.deepEqual(parseTags(""), []);
    assert.deepEqual(parseTags(" , , "), []);
    assert.deepEqual(parseTags(null), []);
  });
});

describe("safeUrl() URL scheme validation", () => {
  it("allows valid http and https URLs", () => {
    assert.equal(safeUrl("https://example.com/recipe"), "https://example.com/recipe");
    assert.equal(safeUrl("http://example.com/recipe?id=1"), "http://example.com/recipe?id=1");
    assert.equal(safeUrl("  HTTPS://Example.com/path  "), "HTTPS://Example.com/path");
  });

  it("rejects dangerous, relative, or malformed URLs", () => {
    assert.equal(safeUrl("javascript:alert(1)"), "");
    assert.equal(safeUrl("JAVASCRIPT:alert(1)"), "");
    assert.equal(safeUrl("data:text/html,<script>alert(1)</script>"), "");
    assert.equal(safeUrl("vbscript:msgbox(1)"), "");
    assert.equal(safeUrl("ftp://example.com/file"), "");
    assert.equal(safeUrl("file:///etc/passwd"), "");
    assert.equal(safeUrl("//evil.com/path"), "");
    assert.equal(safeUrl("/relative/path"), "");
    assert.equal(safeUrl("https://"), "");
    assert.equal(safeUrl("https://example.com/\nfoo"), "");
    assert.equal(safeUrl(""), "");
    assert.equal(safeUrl(null), "");
    assert.equal(safeUrl(123), "");
  });
});

describe("esc(), normalizeApi(), and sortRecipes()", () => {
  it("escapes HTML special characters", () => {
    assert.equal(
      esc('<a href="x" title=\'y\'>&</a>'),
      "&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
    );
    assert.equal(esc(null), "");
  });

  it("sanitizes unsafe URLs when normalizing API payloads", () => {
    const safe = normalizeApi({
      id: 1,
      title: "Pasta",
      readyInMinutes: 20,
      nutrition: { nutrients: [{ name: "Calories", amount: 420.6 }] },
      extendedIngredients: [{ name: "Garlic" }, { name: "garlic" }],
      sourceUrl: "javascript:alert(1)",
      spoonacularSourceUrl: "https://spoonacular.com/recipes/pasta-1",
    });
    assert.equal(safe.cal, 421);
    assert.deepEqual(safe.ings, ["garlic"]);
    assert.equal(safe.url, "https://spoonacular.com/recipes/pasta-1");
  });

  it("sorts recipes while keeping null values last", () => {
    const items = [
      { id: 1, time: 30, cal: 400, ings: ["a", "b", "c"] },
      { id: 2, time: null, cal: 200, ings: ["a"] },
      { id: 3, time: 10, cal: 500, ings: ["a", "b"] },
    ];
    assert.deepEqual(
      sortRecipes(items, "time", "asc").map(r => r.id),
      [3, 1, 2],
    );
    assert.deepEqual(
      sortRecipes(items, "time", "desc").map(r => r.id),
      [1, 3, 2],
    );
    assert.deepEqual(
      sortRecipes(items, "ings", "asc").map(r => r.id),
      [2, 3, 1],
    );
  });
});
