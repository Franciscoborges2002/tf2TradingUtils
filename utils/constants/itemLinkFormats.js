/**
 * Per-site URL format settings used by utils/itemLinks.js's builders.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

/** How a destination writes an Unusual's quality slot. */
export const UNUSUAL_STYLE = Object.freeze({
  QUALITY_WORD: "qualityWord",           // "Unusual Team Captain"
  EFFECT_ONLY: "effectOnly",             // "Burning Flames Team Captain"
  EFFECT_THEN_WORD: "effectThenWord",    // "Burning Flames Unusual Team Captain"
  WORD_THEN_EFFECT: "wordThenEffect",    // "Unusual Burning Flames Team Captain"
  OMITTED: "omitted",                    // "Team Captain"
});

/** stntrading.eu's home page — the link for items it has no page for (Collector's quality). */
export const STN_TRADING_HOME_URL = "https://stntrading.eu/";

/** TF2 class loadout.tf renders an item on when none is given. */
export const LOADOUT_TF_DEFAULT_NPC = "spy";

/** Loadout name sent in loadout.tf's JSON payload. */
export const LOADOUT_TF_PROFILE_NAME = "tf2tu";

/** liquid.tf's base62 digits: 0-9, then A-Z, then a-z. */
export const LIQUID_TF_BASE62_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
