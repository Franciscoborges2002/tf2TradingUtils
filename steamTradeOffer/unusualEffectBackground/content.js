/**
 * @TF2TradingUtils - unusualEffectBackground (trade offer page)
 * On a trade offer page (/tradeoffer/new/ and /tradeoffer/<id>/), draws
 * each Unusual item's own particle effect behind its icon — in both
 * inventories and in the trade slots — the same effect background
 * steamcommunity.com/unusualEffectBackground shows on the inventory page.
 *
 * The effect names come from ./pageBridge.js (world: "MAIN"), which reads
 * Steam's own item data; the image is drawn by
 * utils/unusualEffectBackground.js, centered on the item element so it
 * stays right when the element moves into a trade slot.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/unusualEffectBackground
 */

import {
  getEffectIdByName,
  hasEffectBackground,
  applyCenteredEffectBackground,
  watchItemTooltipEffects,
} from "../../utils/unusualEffectBackground.js";

const LOG_PREFIX = "[TF2TradingUtils] unusualEffectBackground (trade offer):";
const BRIDGE_TIMEOUT_MS = 3000;
const SCAN_DEBOUNCE_MS = 250;

let g_scanTimer = null;

// Effect names already reported as unknown, so a rescan doesn't repeat the warning.
const g_warnedEffectNames = new Set();

/**
 * @brief Applies effect backgrounds now and again whenever the page adds item elements (inventory pages, partner inventory, trade slots), and to the item tooltip's icon.
 * @return Nothing.
 */
export function addTradeOfferEffectBackground() {
  watchItemTooltipEffects();
  scheduleScan();
  new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
}

/**
 * @brief Runs one background pass after a short quiet period, coalescing bursts of DOM changes.
 * @return Nothing.
 */
function scheduleScan() {
  if (g_scanTimer) return;
  g_scanTimer = setTimeout(() => {
    g_scanTimer = null;
    applyItemBackgrounds().catch((err) => console.warn(`${LOG_PREFIX} background pass failed:`, err));
  }, SCAN_DEBOUNCE_MS);
}

/**
 * @brief Applies the effect background to every Unusual item element that doesn't have one yet.
 * @return {Promise<void>} Nothing.
 */
async function applyItemBackgrounds() {
  const effects = await requestItemEffects();

  for (const [elementId, effectName] of effects) {
    const el = document.getElementById(elementId);
    if (!el || hasEffectBackground(el)) continue;

    const effectId = getEffectIdByName(effectName);
    if (effectId == null) {
      warnUnknownEffect(effectName);
      continue;
    }

    applyCenteredEffectBackground(el, effectId)
      .catch((err) => console.warn(`${LOG_PREFIX} item background failed:`, err));
  }
}

/**
 * @brief Asks ./pageBridge.js for the effect of every Unusual item element in the page.
 * @return {Promise<Array<[string, string]>>} `[elementId, effectName]` pairs; empty when the bridge doesn't answer in time.
 */
function requestItemEffects() {
  return new Promise((resolve) => {
    const eventId = `tf2utils_item_effects_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const timeout = setTimeout(() => resolve([]), BRIDGE_TIMEOUT_MS);
    window.addEventListener(eventId, (e) => {
      clearTimeout(timeout);
      resolve(Array.isArray(e.detail?.effects) ? e.detail.effects : []);
    }, { once: true });
    window.dispatchEvent(new CustomEvent("tf2utils_get_item_effects", { detail: { eventId } }));
  });
}

/**
 * @brief Reports an effect name missing from the bundled UnusualIds data, once per name.
 * @param effectName The unknown effect name.
 * @return Nothing.
 */
function warnUnknownEffect(effectName) {
  if (g_warnedEffectNames.has(effectName)) return;
  g_warnedEffectNames.add(effectName);
  console.warn(`${LOG_PREFIX} effect name "${effectName}" not found in UnusualIds map.`);
}
