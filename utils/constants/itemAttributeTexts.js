/**
 * Steam item description text that differs per Steam language — the only
 * part of item attribute detection (utils/itemAttributes.js) that does.
 * Killstreak tier, Festivized and uncraftable come from the item's
 * market_hash_name, which Steam always gives in English, and name/
 * description tags from Steam's own ''quotes'' — those need nothing here.
 *
 * Keyed by Steam's own language id (e.g. "english", "portuguese",
 * "brazilian", "spanish", "german"); the page's language comes from its
 * `<html lang>` code, mapped through STEAM_LANGUAGE_BY_HTML_LANG.
 *
 * To add a language:
 *  1. copy the `english` block, rename the key to Steam's language id
 *     (the value for that language in STEAM_LANGUAGE_BY_HTML_LANG);
 *  2. translate each `pattern` (keep the capture group where there is
 *     one) and replace each `samples` entry with a real line copied from
 *     a Steam inventory in that language;
 *  3. run `node scripts/checkItemAttributeTexts.mjs` — it checks every
 *     language has every entry and each pattern matches its own samples.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

/** Language used when the page's own language has no block here. */
export const DEFAULT_ITEM_TEXT_LANGUAGE = "english";

/**
 * Steam's `<html lang>` code (lowercased) → Steam's language id, per
 * Steamworks' supported-languages table. A full code (e.g. "pt-br") is
 * looked up before its base ("pt").
 */
export const STEAM_LANGUAGE_BY_HTML_LANG = Object.freeze({
  "en": "english",
  "pt": "portuguese",
  "pt-br": "brazilian",
  "es": "spanish",
  "es-419": "latam",
  "de": "german",
  "fr": "french",
  "it": "italian",
  "ru": "russian",
  "pl": "polish",
  "uk": "ukrainian",
  "cs": "czech",
  "da": "danish",
  "nl": "dutch",
  "fi": "finnish",
  "el": "greek",
  "hu": "hungarian",
  "no": "norwegian",
  "ro": "romanian",
  "sv": "swedish",
  "tr": "turkish",
  "bg": "bulgarian",
  "th": "thai",
  "vi": "vietnamese",
  "id": "indonesian",
  "ja": "japanese",
  "ko": "koreana",
  "zh-cn": "schinese",
  "zh-tw": "tchinese",
});

export const ITEM_ATTRIBUTE_TEXTS = Object.freeze({
  english: Object.freeze({
    // fraudwarnings line on a renamed item (backs up the ''quoted'' name check).
    renamed: {
      pattern: /^This item has been renamed\./i,
      samples: ["This item has been renamed. Original name: \"Team Captain\""],
    },
    // Halloween spell line; group 1 = the spell name.
    spell: {
      pattern: /^Halloween:\s*(.+?)\s*\(spell only active during event\)$/i,
      samples: [
        "Halloween: Exorcism (spell only active during event)",
        "Halloween: Team Spirit Footprints (spell only active during event)",
      ],
    },
    // Paint line; group 1 = the paint name.
    paint: {
      pattern: /^Paint Color:\s*(.+)$/i,
      samples: ["Paint Color: Pink as Hell"],
    },
    // Strange part counter line; group 1 = the part name.
    strangePart: {
      pattern: /^\((.+):\s*\d+\)$/,
      samples: ["(Kills During Victory Time: 3)", "(Robots Destroyed: 128)"],
    },
    // Uncraftable line (backs up the "Non-Craftable" market name check).
    uncraftable: {
      pattern: /^\(\s*Not Usable in Crafting\s*\)$/i,
      samples: ["( Not Usable in Crafting )"],
    },
  }),
});
