const express = require("express");
const router = express.Router();
const { analyzeString, sha256Hash } = require("../services/analyzer");
const store = require("../storage/memory-store");
const { parseNaturalLanguage } = require("../utils/nlp-parser");

// Helpers for validation
function isString(value) {
  // isValidString
  return typeof value === "string" && value.trim() !== "";
}

// POST /string - create / analyze string
router.post("/", (req, res) => {
  const { value } = req.body || {};

  // basic validation
  if (value === undefined) {
    return res.status(400).json({ error: '"value" field is required' });
  }
  if (!isString(value)) {
    return res.status(422).json({ error: '"value" must be a string' });
  }

  // check if string already exists
  if (store.hasByValue(value)) {
    return res.status(409).json({ error: "String already exists" });
  }

  const item = analyzeString(value);
  store.save(item);
  return res.status(201).json(item);
});

// GET /strings/filter-by-natural-language?query=...
router.get("/filter-by-natural-language", (req, res) => {
  const { query } = req.query;

  if (!query) {
    return res.status(400).json({ error: '"query" parameter is required' });
  }

  try {
    const parsed = parseNaturalLanguage(query);

    // build a filterable query from the parsed.parsed_filters
    let results = store.listAll();

    const filter = parsed.parsed_filters;

    if (filter.is_palindrome !== undefined) {
      const boolVal = filter.is_palindrome;
      results = results.filter(
        (item) => item.properties.is_palindrome === boolVal
      );
    }
    if (filter.word_count !== undefined) {
      const n = filter.word_count;
      results = results.filter((item) => item.properties.word_count === n);
    }
    if (filter.min_length !== undefined) {
      const n = filter.min_length;
      results = results.filter((item) => item.properties.length >= n);
    }
    if (filter.max_length !== undefined) {
      const n = filter.max_length;
      results = results.filter((item) => item.properties.length <= n);
    }
    if (filter.contains_character !== undefined) {
      const char = filter.contains_character;
      results = results.filter(
        (item) => (item.properties.character_frequency_map[char] || 0) > 0
      );
    }

    return res.status(200).json({
      data: results,
      count: results.length,
      interpreted_query: {
        original: parsed.original,
        parsed_filters: parsed.parsed_filters,
      },
    });
  } catch (error) {
    // parser throws when unable to parse
    console.error("NL parse error", error.message);
    return res.status(400).json({ error: error.message });
  }
});

// GET /strings/:string_value - Get specific string
router.get("/:string_value", (req, res) => {
  // Note: the path param will be URL-encoded if it contains spaces
  const rawValue = decodeURIComponent(req.params.string_value);

  const item = store.getByValue(rawValue);

  if (!item) {
    return res.status(404).json({ error: "String not found" });
  }

  return res.status(200).json(item);
});

// GET /strings - list all strings
router.get("/", (req, res) => {
  try {
    let results = store.listAll();

    const {
      is_palindrome,
      min_length,
      max_length,
      word_count,
      contains_character,
    } = req.query;

    // Parse and apply filters only if provided
    if (typeof is_palindrome !== "undefined") {
      // Accept "true"/"false"
      const val = String(is_palindrome).toLowerCase();

      if (val !== "true" && val !== "false") {
        return res
          .status(400)
          .json({ error: '"is_palindrome" must be "true" or "false"' });
      }

      const boolVal = val === "true";
      results = results.filter(
        (item) => item.properties.is_palindrome === boolVal
      );
    }

    if (typeof min_length !== "undefined") {
      const n = parseInt(min_length, 10);

      if (Number.isNaN(n)) {
        return res.status(400).json({ error: '"min_length" must be a number' });
      }

      results = results.filter((item) => item.properties.length >= n);
    }

    if (typeof max_length !== "undefined") {
      const n = parseInt(max_length, 10);

      if (Number.isNaN(n)) {
        return res.status(400).json({ error: '"max_length" must be a number' });
      }

      results = results.filter((item) => item.properties.length <= n);
    }

    if (typeof word_count !== "undefined") {
      const n = parseInt(word_count, 10);

      if (Number.isNaN(n)) {
        return res.status(400).json({ error: '"word_count" must be a number' });
      }

      results = results.filter((item) => item.properties.word_count === n);
    }

    if (typeof contains_character !== "undefined") {
      if (!isString(contains_character) || contains_character.length !== 1) {
        return res.status(400).json({
          error: '"contains_character" must be a single character',
        });
      }

      results = results.filter(
        (item) =>
          (item.properties.character_frequency_map[contains_character] || 0) > 0
      );
    }

    const filters_applied = {};

    for (const key of [
      "is_palindrome",
      "min_length",
      "max_length",
      "word_count",
      "contains_character",
    ]) {
      if (typeof req.query[key] !== "undefined") {
        filters_applied[key] = req.query[key];
      }
    }

    return res.status(200).json({
      data: results,
      count: results.length,
      filters_applied: filters_applied,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /strings/:string_value
router.delete("/:string_value", (req, res) => {
  const rawValue = decodeURIComponent(req.params.string_value);
  const deleted = store.deleteByValue(rawValue);

  if (!deleted) {
    return res.status(404).json({ error: "String not found" });
  }

  return res.status(204).send();
});

module.exports = router;
