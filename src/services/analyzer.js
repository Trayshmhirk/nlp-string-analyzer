const crypto = require("crypto");

// Generate SHA-256 hash
function sha256Hash(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

// String length
function lengthOf(value) {
  return value.length;
}

// Case-insensitive palindrome check
function isPalindrome(value) {
  const lower = value.toLowerCase(); // ✅ fixed casing
  const reversed = lower.split("").reverse().join(""); // ✅ fixed typo
  return lower === reversed;
}

// Count unique characters
function uniqueCharacters(value) {
  const set = new Set(value.split(""));
  return set.size;
}

// Count words (separated by whitespace)
function wordCount(value) {
  if (!value.trim()) return 0;
  return value.trim().split(/\s+/).length;
}

// Character frequency map
function characterFrequencyMap(value) {
  const map = {};
  for (const ch of value) {
    map[ch] = (map[ch] || 0) + 1; // ✅ fixed syntax
  }
  return map;
}

// Analyze string function
function analyzeString(value) {
  const sha = sha256Hash(value);
  const props = {
    length: lengthOf(value),
    is_palindrome: isPalindrome(value),
    unique_characters: uniqueCharacters(value),
    word_count: wordCount(value),
    sha256_hash: sha,
    character_frequency_map: characterFrequencyMap(value),
  };

  return {
    id: sha,
    value,
    properties: props,
    created_at: new Date().toISOString(),
  };
}

module.exports = { analyzeString, sha256Hash };
