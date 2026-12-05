/**
 * Checks utils/constants/itemAttributeTexts.js — run after adding or
 * changing a language:
 *
 *   node scripts/checkItemAttributeTexts.mjs
 *
 * For every language it verifies that:
 *  - it defines the same entries as the default language, each with a
 *    `pattern` (RegExp) and at least one `samples` line;
 *  - every sample matches its own pattern, and a pattern with a capture
 *    group captures a non-empty value from it;
 *  - no sample matches another entry's pattern (a too-broad pattern).
 * Exits with code 1 when anything fails.
 */

import { ITEM_ATTRIBUTE_TEXTS, DEFAULT_ITEM_TEXT_LANGUAGE } from "../utils/constants/itemAttributeTexts.js";

/**
 * @brief Counts a pattern's capture groups.
 * @param pattern The RegExp.
 * @return The number of capture groups.
 */
function countCaptureGroups(pattern) {
  return new RegExp(`${pattern.source}|`).exec("").length - 1;
}

/**
 * @brief Checks one language's texts against the default language's entries.
 * @param language The language id.
 * @param texts That language's texts.
 * @param expectedKeys The entry names every language must define.
 * @return {string[]} The problems found; empty when the language is fine.
 */
function checkLanguage(language, texts, expectedKeys) {
  const problems = [];
  const keys = Object.keys(texts);

  for (const key of expectedKeys.filter((k) => !keys.includes(k))) problems.push(`missing entry "${key}"`);
  for (const key of keys.filter((k) => !expectedKeys.includes(k))) problems.push(`unknown entry "${key}" (not in ${DEFAULT_ITEM_TEXT_LANGUAGE})`);

  for (const [key, entry] of Object.entries(texts)) {
    if (!(entry?.pattern instanceof RegExp)) {
      problems.push(`"${key}": pattern must be a RegExp`);
      continue;
    }
    if (!Array.isArray(entry.samples) || !entry.samples.length) {
      problems.push(`"${key}": needs at least one sample line`);
      continue;
    }

    const capturesValue = countCaptureGroups(entry.pattern) > 0;
    for (const sample of entry.samples) {
      const match = sample.match(entry.pattern);
      if (!match) problems.push(`"${key}": pattern doesn't match its sample ${JSON.stringify(sample)}`);
      else if (capturesValue && !match[1]?.trim()) problems.push(`"${key}": captured nothing from ${JSON.stringify(sample)}`);
    }

    for (const [otherKey, other] of Object.entries(texts)) {
      if (otherKey === key || !Array.isArray(other?.samples)) continue;
      for (const sample of other.samples.filter((s) => entry.pattern.test(s))) {
        problems.push(`"${key}": pattern also matches "${otherKey}" sample ${JSON.stringify(sample)} — too broad`);
      }
    }
  }
  return problems;
}

const defaultTexts = ITEM_ATTRIBUTE_TEXTS[DEFAULT_ITEM_TEXT_LANGUAGE];
if (!defaultTexts) {
  console.error(`Default language "${DEFAULT_ITEM_TEXT_LANGUAGE}" has no texts.`);
  process.exit(1);
}

const expectedKeys = Object.keys(defaultTexts);
let failed = false;
for (const [language, texts] of Object.entries(ITEM_ATTRIBUTE_TEXTS)) {
  const problems = checkLanguage(language, texts, expectedKeys);
  failed ||= problems.length > 0;
  console.log(problems.length ? `✗ ${language}\n${problems.map((p) => `    - ${p}`).join("\n")}` : `✓ ${language} (${expectedKeys.length} entries)`);
}
process.exit(failed ? 1 : 0);
