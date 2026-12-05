/**
 * @TF2TradingUtils - itemAttributeIcons
 * On the Steam inventory page, shows small icons on each TF2 item tile for
 * what the item has — Halloween spells, killstreak, name tag, description
 * tag, paint, strange parts, Festivized, uncraftable — so they're visible
 * without opening every item.
 *
 * Item data comes from steamcommunity.com/inventoryFetchBridge (the page's
 * own inventory requests); detection is utils/itemAttributes.js, drawing
 * utils/itemAttributeIcons.js.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamcommunity.com/itemAttributeIcons
 */

import { requestInventoryItemMap } from "../../utils/steamInventory.js";
import { findItemAttributes, getItemAttributeTexts } from "../../utils/itemAttributes.js";
import { hasAttributeIcons, renderItemAttributeIcons } from "../../utils/itemAttributeIcons.js";
import { TF2_APPID, TF2_CONTEXTID } from "../../utils/constants/tf2Economy.js";

const LOG_PREFIX = "[TF2TradingUtils] itemAttributeIcons:";
const TILE_SELECTOR = `.itemHolder .item[id^="${TF2_APPID}_${TF2_CONTEXTID}_"]`;
const TILE_ID_PREFIX = `${TF2_APPID}_${TF2_CONTEXTID}_`;
const SCAN_DEBOUNCE_MS = 250;

let g_scanTimer = null;

/**
 * @brief Adds attribute icons to every TF2 inventory tile now, and again as more tiles and inventory data load.
 * @return Nothing.
 */
export function addItemAttributeIcons() {
  scheduleScan();
  new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
  // inventoryFetchBridge announces new item data the moment it arrives.
  window.addEventListener("tf2utils_inv_updated", scheduleScan);
}

/**
 * @brief Runs one icon pass after a short quiet period, bursting merging of DOM changes.
 * @return Nothing.
 */
function scheduleScan() {
  if (g_scanTimer) return;
  g_scanTimer = setTimeout(() => {
    g_scanTimer = null;
    applyTileIcons().catch((err) => console.warn(`${LOG_PREFIX} icon pass failed:`, err));
  }, SCAN_DEBOUNCE_MS);
}

/**
 * @brief Adds icons to every TF2 tile not done yet whose item data is already known.
 * @return {Promise<void>} Nothing; tiles whose data hasn't loaded yet are picked up on a later pass.
 */
async function applyTileIcons() {
  const tiles = [...document.querySelectorAll(TILE_SELECTOR)].filter((tile) => !hasAttributeIcons(tile));
  if (!tiles.length) return;

  const itemMap = await requestInventoryItemMap();
  const texts = getItemAttributeTexts();

  for (const tile of tiles) {
    const item = itemMap.get(tile.id.slice(TILE_ID_PREFIX.length));
    if (!item) continue;
    renderItemAttributeIcons(tile, findItemAttributes(item, texts))
      .catch((err) => console.warn(`${LOG_PREFIX} tile ${tile.id} failed:`, err));
  }
}
