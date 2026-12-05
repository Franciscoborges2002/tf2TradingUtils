/**
 * General TF2 item-name text helpers — string processing that doesn't
 * belong in utils/itemLinks.js (URL builders) or utils/tf2ItemSchema.js
 * (defindex/crate-series data and lookups).
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import { TF2_QUALITY, TF2_QUALITY_NAMES } from "./constants/tf2Economy.js";
import {
  TF2_ALWAYS_UNUSUAL_ITEM_NAMES,
  TF2_KILLSTREAK_TIERS,
  TF2_KILLSTREAK_TIERS_LONGEST_FIRST,
  TF2_NAME_WORDS,
  TF2_STRANGE_PART_RE,
  TF2_UNUSUALIFIER_RE,
} from "./constants/tf2ItemNames.js";

// Quality words Steam shows as leading name text (Unique/Normal never are).
const NAMED_QUALITIES = TF2_QUALITY_NAMES.filter((q) => q !== TF2_QUALITY.UNIQUE && q !== TF2_QUALITY.NORMAL);

/**
 * @brief Returns a killstreak tier's name text with a trailing space, for baking into an item name.
 * @param ksTier Killstreak tier: 1, 2 or 3; anything else means none.
 * @return The prefix, e.g. "Professional Killstreak ", or "" for no tier.
 */
export function ksPrefixFor(ksTier) {
  const tierName = TF2_KILLSTREAK_TIERS[ksTier];
  return tierName ? `${tierName} ` : "";
}

/**
 * @brief Parses a Steam item name (market_hash_name style) into the bare schema name plus its Non-Craftable/quality/Festivized/killstreak/Australium qualifiers, stripping those prefixes in whatever order they appear.
 * @param displayName The item name without any "#N"/"Series #N" crate suffix, e.g. "Non-Craftable Strange Festivized Professional Killstreak Australium Rocket Launcher".
 * @param knownQuality The quality from another signal (e.g. the item's tags), or null to detect it from the name.
 * @return {{name: string, quality: string, craftable: boolean, festivized: boolean, ksTier: (number|null), australium: boolean}} The parsed name and qualifiers; quality falls back to "Unique".
 * @throws {TypeError} When `displayName` isn't a string.
 */
export function parseSteamItemName(displayName, knownQuality = null) {
  if (typeof displayName !== "string") throw new TypeError("displayName must be a string");

  const qualityCandidates = knownQuality ? [knownQuality] : NAMED_QUALITIES;
  const parsed = {
    name: displayName.trim(),
    quality: knownQuality || TF2_QUALITY.UNIQUE,
    craftable: true,
    festivized: false,
    ksTier: null,
    australium: false,
  };

  let stripped = true;
  while (stripped) {
    stripped = stripLeadingQualifier(parsed, qualityCandidates);
  }
  return parsed;
}

/**
 * @brief Strips one leading qualifier (Non-Craftable, quality word, Festivized, killstreak tier, Australium) off `parsed.name`, recording it on `parsed`.
 * @param parsed The in-progress parse result; mutated.
 * @param qualityCandidates Quality words that may lead the name.
 * @return True when a qualifier was stripped.
 */
function stripLeadingQualifier(parsed, qualityCandidates) {
  const { name } = parsed;

  const afterNonCraftable = stripLeadingWord(name, TF2_NAME_WORDS.NON_CRAFTABLE);
  if (afterNonCraftable != null) {
    Object.assign(parsed, { name: afterNonCraftable, craftable: false });
    return true;
  }

  const afterFestivized = stripLeadingWord(name, TF2_NAME_WORDS.FESTIVIZED);
  if (afterFestivized != null) {
    Object.assign(parsed, { name: afterFestivized, festivized: true });
    return true;
  }

  const afterAustralium = stripLeadingWord(name, TF2_NAME_WORDS.AUSTRALIUM);
  if (afterAustralium != null) {
    Object.assign(parsed, { name: afterAustralium, australium: true });
    return true;
  }

  const killstreak = parsed.ksTier == null
    ? TF2_KILLSTREAK_TIERS_LONGEST_FIRST.find(({ name: tierName }) => stripLeadingWord(name, tierName) != null)
    : null;
  if (killstreak) {
    Object.assign(parsed, { name: stripLeadingWord(name, killstreak.name), ksTier: killstreak.tier });
    return true;
  }

  if (TF2_STRANGE_PART_RE.test(name)) return false;
  const quality = qualityCandidates.find((q) => stripLeadingWord(name, q) != null);
  if (quality) {
    Object.assign(parsed, { name: stripLeadingWord(name, quality), quality });
    return true;
  }
  return false;
}

/**
 * @brief Applies a site's name-correction table: the first time the name contains an entry's wrong text, the whole name becomes that entry's real name; entries are checked in order.
 * @param name The name as the site shows it, e.g. "Vintage Bills Hat".
 * @param corrections `[wrong text, real name]` pairs, e.g. SCRAP_TF_NAME_CORRECTIONS.
 * @return The corrected name, e.g. "Vintage Bill's Hat"; unchanged when no entry matches.
 * @throws {TypeError} When `name` isn't a string or `corrections` isn't an array.
 */
export function applyNameCorrections(name, corrections) {
  if (typeof name !== "string") throw new TypeError("name must be a string");
  if (!Array.isArray(corrections)) throw new TypeError("corrections must be an array");

  return corrections.reduce((current, [wrongText, realName]) => (current.includes(wrongText) ? realName : current), name);
}

/**
 * @brief Reports whether a listing's item name is an Unusual whose effect the name alone can't tell — anything with "Unusual" in it except items that only exist as Unusual.
 * @param itemName The item name as a listing shows it.
 * @return True for e.g. "Unusual Team Captain"; false for "Haunted Metal Scrap", an Unusualifier or a non-Unusual item.
 */
export function isUnusualWithUnknownEffect(itemName) {
  return itemName.includes(TF2_QUALITY.UNUSUAL) && !isAlwaysUnusualItem(itemName);
}

/**
 * @brief Reports whether an item only exists as Unusual quality, so it has no "Unusual Effect" of its own.
 * @param itemName The item name, with or without qualifiers, e.g. "Unusual Horseless Headless Horsemann's Headtaker".
 * @return True for TF2_ALWAYS_UNUSUAL_ITEM_NAMES items and Unusualifiers; false otherwise or when `itemName` isn't a string.
 */
export function isAlwaysUnusualItem(itemName) {
  if (typeof itemName !== "string") return false;
  return TF2_UNUSUALIFIER_RE.test(itemName)
    || TF2_ALWAYS_UNUSUAL_ITEM_NAMES.some((alwaysUnusual) => itemName.includes(alwaysUnusual));
}

/**
 * @brief Removes a leading word (followed by a space) from a name.
 * @param name The name, e.g. "Festivized Rocket Launcher".
 * @param word The leading word, e.g. "Festivized".
 * @return The rest of the name, e.g. "Rocket Launcher", or null when `name` doesn't start with `word `.
 */
function stripLeadingWord(name, word) {
  return name.startsWith(`${word} `) ? name.slice(word.length + 1) : null;
}
