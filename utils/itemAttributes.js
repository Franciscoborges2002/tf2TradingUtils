/**
 * Detects which attributes (spells, killstreak, name/description tag,
 * paint, strange parts, Festivized, uncraftable, not tradable/marketable) a
 * TF2 item has, from the item data Steam gives its own pages (inventory
 * JSON / trade page rgItem): `name`, `market_hash_name`, `descriptions`,
 * `fraudwarnings`, `tradable`, `marketable`.
 *
 * Language: only spells, paint, strange parts and the renamed warning are
 * read from translated text (utils/constants/itemAttributeTexts.js);
 * everything else works in any Steam language.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import { ITEM_ATTRIBUTE } from "./constants/itemAttributes.js";
import {
  ITEM_ATTRIBUTE_TEXTS,
  DEFAULT_ITEM_TEXT_LANGUAGE,
  STEAM_LANGUAGE_BY_HTML_LANG,
} from "./constants/itemAttributeTexts.js";
import { TF2_KILLSTREAK_TIERS } from "./constants/tf2ItemNames.js";
import { CRATE_NUMBER_RE } from "./tf2ItemSchema.js";
import { parseSteamItemName } from "./tf2ItemName.js";

// Steam shows a name tag's custom name and a description tag's text in ''double single quotes''.
const CUSTOM_TEXT_RE = /^''[\s\S]+''$/;

/**
 * @brief Reads the Steam language the page is shown in.
 * @return Steam's language id (e.g. "english"), from the page's `<html lang>` code; DEFAULT_ITEM_TEXT_LANGUAGE when it's missing or unknown.
 */
export function getSteamLanguage() {
  const htmlLang = document.documentElement.lang.trim().toLowerCase();
  const baseLang = htmlLang.split("-")[0];
  return STEAM_LANGUAGE_BY_HTML_LANG[htmlLang] ?? STEAM_LANGUAGE_BY_HTML_LANG[baseLang] ?? DEFAULT_ITEM_TEXT_LANGUAGE;
}

/**
 * @brief Gets the description texts to detect attributes with, for a Steam language.
 * @param language Steam's language id; defaults to the page's own.
 * @return That language's texts, or the default language's when it has none yet.
 */
export function getItemAttributeTexts(language = getSteamLanguage()) {
  return ITEM_ATTRIBUTE_TEXTS[language] ?? ITEM_ATTRIBUTE_TEXTS[DEFAULT_ITEM_TEXT_LANGUAGE];
}

/**
 * @brief Lists the attributes a TF2 item has, in no particular order.
 * @param item Steam's item data: `name`, `market_hash_name`, `descriptions` ([{value}]), `fraudwarnings` ([string]), `tradable`, `marketable`.
 * @param texts The Steam language's texts, from getItemAttributeTexts().
 * @return {Array<{key: string, detail: string, tier?: number}>} One entry per attribute found; `detail` describes it (e.g. the spell names), `tier` is the killstreak tier.
 */
export function findItemAttributes(item, texts) {
  if (!item || typeof item !== "object") return [];

  const lines = toTextLines((item.descriptions ?? []).map((line) => line?.value));
  const warnings = toTextLines(item.fraudwarnings ?? []);
  const nameParts = parseSteamItemName(String(item.market_hash_name ?? "").replace(CRATE_NUMBER_RE, ""));
  const attributes = [];

  const spells = matchAll(lines, texts.spell.pattern);
  if (spells.length) attributes.push({ key: ITEM_ATTRIBUTE.SPELL, detail: spells.join(", ") });

  if (nameParts.ksTier) {
    attributes.push({ key: ITEM_ATTRIBUTE.KILLSTREAK, detail: TF2_KILLSTREAK_TIERS[nameParts.ksTier], tier: nameParts.ksTier });
  }

  if (CUSTOM_TEXT_RE.test(String(item.name ?? "")) || warnings.some((line) => texts.renamed.pattern.test(line))) {
    attributes.push({ key: ITEM_ATTRIBUTE.NAME_TAG, detail: String(item.name ?? "") });
  }

  const customDescription = lines.find((line) => CUSTOM_TEXT_RE.test(line));
  if (customDescription) attributes.push({ key: ITEM_ATTRIBUTE.DESCRIPTION_TAG, detail: customDescription });

  const paints = matchAll(lines, texts.paint.pattern);
  if (paints.length) attributes.push({ key: ITEM_ATTRIBUTE.PAINT, detail: paints[0] });

  const parts = matchAll(lines, texts.strangePart.pattern);
  if (parts.length) attributes.push({ key: ITEM_ATTRIBUTE.STRANGE_PART, detail: parts.join(", ") });

  if (nameParts.festivized) attributes.push({ key: ITEM_ATTRIBUTE.FESTIVIZED, detail: "" });

  if (!nameParts.craftable || lines.some((line) => texts.uncraftable.pattern.test(line))) {
    attributes.push({ key: ITEM_ATTRIBUTE.UNCRAFTABLE, detail: "" });
  }

  // An untradable item can't be sold on the Market either, so only flag "not marketable" on a tradable item.
  if (isFlagOff(item.tradable)) attributes.push({ key: ITEM_ATTRIBUTE.UNTRADABLE, detail: "" });
  else if (isFlagOff(item.marketable)) attributes.push({ key: ITEM_ATTRIBUTE.UNMARKETABLE, detail: "" });

  return attributes;
}

/**
 * @brief Reports whether one of Steam's item flags (`tradable`, `marketable`) is explicitly off.
 * @param value The flag: Steam sends 0/1 in inventory JSON and false/true or "0"/"1" on other pages.
 * @return True only when the flag is set and off; a missing flag counts as unknown, not off.
 */
function isFlagOff(value) {
  return value === 0 || value === false || value === "0";
}

/**
 * @brief Keeps the non-empty text values of a list, trimmed.
 * @param values Raw values (strings, or anything else to drop).
 * @return The trimmed, non-empty strings.
 */
function toTextLines(values) {
  return values.filter((value) => typeof value === "string").map((value) => value.trim()).filter(Boolean);
}

/**
 * @brief Collects capture group 1 of every line matching a pattern.
 * @param lines Text lines.
 * @param pattern Pattern with one capture group.
 * @return The captured values, in line order.
 */
function matchAll(lines, pattern) {
  return lines.map((line) => line.match(pattern)?.[1]?.trim()).filter(Boolean);
}
