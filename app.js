(function () {
  "use strict";

  const HTML_ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  const IRREGULAR_SINGULARS = {
    leaves: "leaf",
    loaves: "loaf",
    halves: "half",
    knives: "knife",
    wolves: "wolf",
    calves: "calf",
    geese: "goose",
    teeth: "tooth",
    feet: "foot",
    mice: "mouse",
    chilies: "chili",
    chillies: "chilli",
  };

  const KEEP_TRAILING_S = new Set([
    "asparagus",
    "bass",
    "citrus",
    "couscous",
    "hibiscus",
    "hummus",
    "lemongrass",
    "molasses",
    "swiss",
    "watercress",
  ]);

  const IES_KEEP_E = new Set([
    "bowties",
    "brownies",
    "calories",
    "cookies",
    "smoothies",
    "veggies",
  ]);

  /**
   * Escape HTML special characters for safe attribute and text interpolation.
   */
  function esc(s) {
    if (s == null) return "";
    return String(s).replace(/[&<>"']/g, c => HTML_ESCAPES[c]);
  }

  /**
   * Validate that a URL uses an http:// or https:// scheme and has a valid host.
   * Returns the trimmed URL string if safe, or "" otherwise.
   */
  function safeUrl(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return "";
    if (!/^https?:\/\//i.test(trimmed)) return "";
    try {
      const parsed = new URL(trimmed);
      if ((parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.hostname) {
        return trimmed;
      }
      return "";
    } catch {
      return "";
    }
  }

  /**
   * Fold accents, lowercase, and split an ingredient string into word tokens.
   */
  function normalizeTokens(text) {
    if (text == null) return [];
    const cleaned = String(text)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/['’]/g, "");
    return cleaned.split(/[^a-z0-9]+/).filter(Boolean);
  }

  /**
   * Safely singularize a single lowercase word token.
   */
  function singWord(word) {
    const w = String(word || "").toLowerCase().trim();
    if (!w) return "";
    if (KEEP_TRAILING_S.has(w)) return w;
    if (Object.prototype.hasOwnProperty.call(IRREGULAR_SINGULARS, w)) {
      return IRREGULAR_SINGULARS[w];
    }
    if (IES_KEEP_E.has(w) || (w.length === 4 && w.endsWith("ies"))) {
      return w.slice(0, -1);
    }
    if (w.length <= 3) return w;
    if (/[^aeiou]ies$/.test(w)) return w.slice(0, -3) + "y";
    if (/(ss|sh|ch|x|z)es$/.test(w)) return w.slice(0, -2);
    if (/[^aeiou]oes$/.test(w)) return w.slice(0, -2);
    if (w.endsWith("s") && !/(ss|us)$/.test(w)) return w.slice(0, -1);
    return w;
  }

  /**
   * Normalize and singularize each word in an ingredient string.
   */
  function sing(text) {
    return normalizeTokens(text).map(singWord).join(" ");
  }

  function tokenizeSingular(text) {
    return normalizeTokens(text).map(singWord).filter(Boolean);
  }

  function containsTokenSequence(haystack, needle) {
    if (!needle.length || needle.length > haystack.length) return false;
    for (let i = 0; i <= haystack.length - needle.length; i++) {
      let match = true;
      for (let j = 0; j < needle.length; j++) {
        if (haystack[i + j] !== needle[j]) {
          match = false;
          break;
        }
      }
      if (match) return true;
    }
    return false;
  }

  /**
   * Check whether a user tag matches a recipe ingredient using normalized
   * word-boundary token matching with safe singularization.
   */
  function has(tag, ing) {
    const a = tokenizeSingular(tag);
    const b = tokenizeSingular(ing);
    if (!a.length || !b.length) return false;
    return containsTokenSequence(b, a) || containsTokenSequence(a, b);
  }

  /**
   * Split a comma-separated ingredient list into unique, normalized tag names.
   */
  function parseTags(raw) {
    if (raw == null) return [];
    const seen = new Set();
    const out = [];
    for (const part of String(raw).split(",")) {
      const tag = part.trim().replace(/\s+/g, " ").toLowerCase();
      if (tag && !seen.has(tag)) {
        seen.add(tag);
        out.push(tag);
      }
    }
    return out;
  }

  /**
   * Normalize a Spoonacular recipe payload into the internal card representation.
   */
  function normalizeApi(r) {
    const cal = r.nutrition?.nutrients?.find(n => n.name === "Calories")?.amount;
    const ings = [...new Set((r.extendedIngredients || []).map(i => (i.name || "").toLowerCase()).filter(Boolean))];
    return {
      id: r.id,
      title: r.title,
      image: r.image,
      time: r.readyInMinutes,
      cal: cal == null ? null : Math.round(cal),
      ings,
      url: safeUrl(r.sourceUrl) || safeUrl(r.spoonacularSourceUrl) || "",
    };
  }

  /**
   * Return a sorted copy of recipes by time, calories, or ingredient count.
   */
  function sortRecipes(recipes, sortKey, dir) {
    const d = dir === "desc" ? -1 : 1;
    const val = r => sortKey === "time" ? r.time : sortKey === "cal" ? r.cal : (r.ings ? r.ings.length : 0);
    return [...recipes].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      return (x - y) * d;
    });
  }

  const api = {
    esc,
    safeUrl,
    normalizeTokens,
    sing,
    has,
    parseTags,
    normalizeApi,
    sortRecipes,
  };

  if (typeof window !== "undefined") {
    window.MakeFud = api;
  }
  if (typeof exports === "object" && exports !== null) {
    exports.esc = esc;
    exports.safeUrl = safeUrl;
    exports.normalizeTokens = normalizeTokens;
    exports.sing = sing;
    exports.has = has;
    exports.parseTags = parseTags;
    exports.normalizeApi = normalizeApi;
    exports.sortRecipes = sortRecipes;
  } else if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }
})();
