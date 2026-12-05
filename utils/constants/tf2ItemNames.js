/**
 * TF2 item-name words (killstreak tiers, Non-Craftable/Festivized/
 * Australium, ...) and the patterns that spot them in name text — one
 * copy for every script that parses or builds item names.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

/** Killstreak tier number to its name text, e.g. 3 -> "Professional Killstreak". */
export const TF2_KILLSTREAK_TIERS = Object.freeze({
  1: "Killstreak",
  2: "Specialized Killstreak",
  3: "Professional Killstreak",
});

/** Killstreak tiers as `{name, tier}`, longest name first — the order to match them as name prefixes. */
export const TF2_KILLSTREAK_TIERS_LONGEST_FIRST = Object.freeze(
  Object.entries(TF2_KILLSTREAK_TIERS)
    .map(([tier, name]) => Object.freeze({ name, tier: Number(tier) }))
    .sort((a, b) => b.name.length - a.name.length)
);

/** Words TF2 bakes into item names (or that sites use in their place). */
export const TF2_NAME_WORDS = Object.freeze({
  CRAFTABLE: "Craftable",
  NON_CRAFTABLE: "Non-Craftable",
  UNCRAFTABLE: "Uncraftable",
  FESTIVIZED: "Festivized",
  FESTIVE: "Festive",
  AUSTRALIUM: "Australium",
  THE: "The",
});

/** A leading "Non-Craftable ". */
export const TF2_NON_CRAFTABLE_PREFIX_RE = new RegExp(`^${TF2_NAME_WORDS.NON_CRAFTABLE}\\s+`, "i");

/** A leading "Unusual ". */
export const TF2_UNUSUAL_PREFIX_RE = /^Unusual\s+/i;

/** "Festivized " anywhere in a name. */
export const TF2_FESTIVIZED_TEXT_RE = new RegExp(`\\b${TF2_NAME_WORDS.FESTIVIZED}\\s+`, "i");

/** Any killstreak tier word anywhere in a name. */
export const TF2_KILLSTREAK_TEXT_RE = new RegExp(`\\b${TF2_KILLSTREAK_TIERS[1]}\\s`, "i");

/** "Australium " anywhere in a name. */
export const TF2_AUSTRALIUM_TEXT_RE = new RegExp(`\\b${TF2_NAME_WORDS.AUSTRALIUM}\\s`, "i");

/** A leading "The ". */
export const TF2_LEADING_THE_RE = new RegExp(`^${TF2_NAME_WORDS.THE}\\s+`, "i");

/** A taunt's leading "Taunt: ". */
export const TF2_TAUNT_PREFIX_RE = /^Taunt:\s*/i;

/** A Strange Part's leading "Strange Part:" — an item name, not a Strange-quality "Part: X". */
export const TF2_STRANGE_PART_RE = /^Strange Part:/i;

/** The word "key" — tells "Mann Co. Supply Crate Key" apart from the crate itself. */
export const TF2_KEY_WORD_RE = /\bkey\b/i;

/** An Unusual's "★ Unusual Effect: <name>" description line; group 1 is the effect name. */
export const TF2_UNUSUAL_EFFECT_LINE_RE = /Unusual Effect:\s*(.+)/i;

/** Items that only exist as Unusual quality, so their name identifies them without an effect. */
export const TF2_ALWAYS_UNUSUAL_ITEM_NAMES = Object.freeze([
  "Haunted Metal Scrap",
  "Horseless Headless Horsemann's Headtaker",
]);

/** An Unusualifier ("Unusual Taunt: <taunt> Unusualifier") — always Unusual, turns a taunt into an Unusual taunt, has no effect of its own. */
export const TF2_UNUSUALIFIER_RE = /\bUnusualifier\b/i;
