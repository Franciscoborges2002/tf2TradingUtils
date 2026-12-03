/**
 * @TF2TradingUtils - tradeOfferEffectBackground
 * On the trade offers list (/tradeoffers/ and /tradeoffers/sent/), draws
 * each Unusual item's own particle effect behind its icon — the same
 * effect background unusualEffectBackground shows on the inventory page.
 *
 * Item tiles here carry no effect text, only
 * `data-economy-item="classinfo/440/<classid>/<instanceid>"`, so the
 * effect is read from Steam's own item hover endpoint for that class (the
 * one the page itself uses for its tooltips) — only for tiles with the
 * Unusual quality border, once per class. The image is drawn by
 * utils/unusualEffectBackground.js.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamcommunity.com/tradeOfferEffectBackground
 */

import {
  getEffectIdByName,
  hasUnusualBorder,
  hasEffectBackground,
  applyCenteredEffectBackground,
  watchItemTooltipEffects,
} from "../../utils/unusualEffectBackground.js";
import { TF2_APPID } from "../../utils/constants/tf2Economy.js";
import { TF2_UNUSUAL_EFFECT_LINE_RE } from "../../utils/constants/tf2ItemNames.js";

const LOG_PREFIX = "[TF2TradingUtils] tradeOfferEffectBackground:";
const TRADE_ITEM_SELECTOR = `.tradeoffer_item_list .trade_item[data-economy-item^="classinfo/${TF2_APPID}/"]`;
const ITEM_HOVER_URL_PREFIX = "https://steamcommunity.com/economy/itemclasshover/";

// classinfo path ("classinfo/440/<classid>/<instanceid>") -> Promise of its effect name (or null).
const g_effectNameByClassInfo = new Map();

/**
 * @brief Applies the effect background to every Unusual item tile on the trade offers list, and to the item tooltip's icon.
 * @return {Promise<void>} Nothing.
 */
export async function addTradeOffersEffectBackground() {
  watchItemTooltipEffects();

  const tiles = [...document.querySelectorAll(TRADE_ITEM_SELECTOR)]
    .filter((tile) => !hasEffectBackground(tile) && hasUnusualBorder(tile));

  await Promise.all(tiles.map((tile) => applyTradeItemBackground(tile)
    .catch((err) => console.warn(`${LOG_PREFIX} item background failed:`, err))));
}

/**
 * @brief Applies the effect background to one trade offer item tile.
 * @param tile The ".trade_item" element.
 * @return {Promise<void>} Nothing.
 */
async function applyTradeItemBackground(tile) {
  const classInfoPath = tile.getAttribute("data-economy-item");
  const effectName = await getEffectNameForClass(classInfoPath);
  const effectId = getEffectIdByName(effectName);
  if (effectId == null) {
    console.warn(`${LOG_PREFIX} ${classInfoPath} has no known effect (found: "${effectName}").`);
    return;
  }

  await applyCenteredEffectBackground(tile, effectId);
}

/**
 * @brief Returns an item class's Unusual effect name, fetching Steam's hover data at most once per class.
 * @param classInfoPath The tile's "classinfo/440/<classid>/<instanceid>" path.
 * @return {Promise<string|null>} The effect name, or null when the class has none.
 */
function getEffectNameForClass(classInfoPath) {
  if (!g_effectNameByClassInfo.has(classInfoPath)) {
    g_effectNameByClassInfo.set(classInfoPath, fetchEffectNameForClass(classInfoPath));
  }
  return g_effectNameByClassInfo.get(classInfoPath);
}

/**
 * @brief Fetches Steam's item hover data for a class and reads its effect name.
 * @param classInfoPath The tile's "classinfo/440/<classid>/<instanceid>" path.
 * @return {Promise<string|null>} The effect name, or null when the class has none.
 * @throws {Error} When Steam answers with a non-OK status.
 */
async function fetchEffectNameForClass(classInfoPath) {
  const hoverPath = classInfoPath.replace(/^classinfo\//, "");
  const response = await fetch(`${ITEM_HOVER_URL_PREFIX}${hoverPath}?content_only=1&l=english`);
  if (!response.ok) throw new Error(`item hover request failed: HTTP ${response.status}`);
  return parseEffectNameFromHover(await response.text());
}

/**
 * @brief Reads the "★ Unusual Effect: <name>" line out of Steam's item hover response (HTML wrapping the item's JSON data).
 * @param hoverText The raw response text.
 * @return The effect name, or null when there is none.
 */
function parseEffectNameFromHover(hoverText) {
  const match = hoverText.match(TF2_UNUSUAL_EFFECT_LINE_RE);
  if (!match) return null;

  // The name sits inside a JSON string there — cut it at the closing quote/tag and decode \uXXXX escapes.
  const rawName = match[1].split(/["<]/)[0].trim();
  try {
    return JSON.parse(`"${rawName}"`);
  } catch {
    return rawName;
  }
}
