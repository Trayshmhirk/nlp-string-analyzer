/**
 * Heuristic natural language parser.
 * Converts free-text queries into filter objects.
 */
function parseNaturalLanguage(query) {
  const raw = decodeURIComponent(query || "")
    .toLowerCase()
    .trim();
  if (!raw) throw new Error("Empty query");

  const filters = {};

  // "single word"
  if (raw.includes("single word")) {
    filters.word_count = 1;
  }

  // "palindrome" or "palindromic"
  if (raw.includes("palindrome")) {
    filters.is_palindrome = true;
  }

  // "longer than X characters"
  const longerMatch = raw.match(/longer than (\d+)\s*characters?/);
  if (longerMatch) {
    const n = parseInt(longerMatch[1], 10);
    filters.min_length = n + 1;
  }

  // "shorter than X characters"
  const shorterMatch = raw.match(/shorter than (\d+)\s*characters?/);
  if (shorterMatch) {
    const n = parseInt(shorterMatch[1], 10);
    filters.max_length = n - 1;
  }

  // "contain(s|ing) the letter X"
  const containingLetter = raw.match(
    /contain(?:ing|s)?(?: the )?letter\s*([a-z])/
  );
  if (containingLetter) {
    filters.contains_character = containingLetter[1];
  }

  // fallback: "containing z"
  const containingCharSimple = raw.match(/containing\s+([a-z])/);
  if (containingCharSimple && !filters.contains_character) {
    filters.contains_character = containingCharSimple[1];
  }

  // heuristic: "first vowel" => 'a'
  if (raw.includes("first vowel")) {
    filters.contains_character = filters.contains_character || "a";
  }

  if (Object.keys(filters).length === 0) {
    throw new Error("Unable to parse natural language query");
  }

  return {
    original_query: raw,
    parsed_filters: filters,
  };
}

module.exports = { parseNaturalLanguage };
