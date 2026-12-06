/**
 * Shared helpers for steamcommunity.com's inventory page: which game's
 * tab is active (each Steam account has one inventory page listing
 * every game they own items for — TF2, CS2, etc. — switchable via
 * tabs), and whether it's the logged-in user's own inventory or someone
 * else's — so scripts that only make sense in one of those contexts
 * don't misfire in the other.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import { TF2_APPID, TF2_CONTEXTID } from "./constants/tf2Economy.js";

/** Finds the TF2 inventory grid container, regardless of the owner's steamid64. */
export function findTf2InventoryContainer() {
  return document.querySelector(`[id^="inventory_"][id$="_${TF2_APPID}_${TF2_CONTEXTID}"]`);
}

/**
 * Whether the TF2 tab is the one currently active on a Steam inventory
 * page. Steam sets the URL hash to the active appid when switching
 * tabs (e.g. "#440" for TF2, "#730" for CS2) — but there's no hash yet
 * on first load, and whichever game happens to render by default there
 * isn't necessarily TF2, so that case falls back to checking the TF2
 * container's own visibility instead.
 */
export function isTf2InventoryActive() {
  if (location.hash) return location.hash === `#${TF2_APPID}`;
  const container = findTf2InventoryContainer();
  return !!container && container.style.display !== "none";
}

/**
 * Whether this is the logged-in user's own inventory, not someone
 * else's — relevant for anything that only makes sense on your own
 * items (e.g. a "list for sale" link). Signaled by
 * .inventory_links .inventory_rightnav actually having content: a
 * "Trade Offers" shortcut button (to the viewer's own trade offers
 * inbox) plus a "More..." dropdown (trade/inventory/gift history,
 * privacy settings — all account-management links that only make sense
 * for your own inventory). On someone else's inventory page, that same
 * container renders empty instead.
 */
export function isOwnInventory() {
  return !!document.querySelector(".inventory_links .inventory_rightnav .new_trade_offer_btn");
}

/**
 * Finds the item detail panel currently shown for a selected item, plus
 * its <h1> title — shared by any script that reacts to which item is
 * selected (itemLinks, copyClipboard). #iteminfo0/#iteminfo1 are two
 * alternating panels Steam swaps between; whichever one actually has an
 * <h1> right now is the one in use.
 */
export function pickContainer() {
  const c0 = document.querySelector("#iteminfo0");
  const c1 = document.querySelector("#iteminfo1");

  const h0 = c0?.querySelector("h1");
  if (h0) return { container: c0, title: h0 };

  const h1 = c1?.querySelector("h1");
  if (h1) return { container: c1, title: h1 };

  return null;
}

/**
 * The item's full market name (quality, killstreak, Australium, ...),
 * from the "View in Community Market" link, which a name tag never
 * changes (unlike the h1). Null for items with no Market listing;
 * ignores itemLinks' own "Market" button.
 */
export function getMarketListingName(container) {
  const marketLink = [...container.querySelectorAll(`a[href*="/market/listings/${TF2_APPID}/"]`)]
    .find((a) => !a.classList.contains("custom-link-btn"));
  if (!marketLink) return null;

  const match = (marketLink.getAttribute("href") || "").match(
    new RegExp(`/market/listings/${TF2_APPID}/(.+)$`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * A renamed item's original bare name, from the "This item has been
 * renamed. Original name: "X"" notice (no quality/killstreak/Australium).
 * Fallback only: try getMarketListingName() first.
 */
export function getRenamedOriginalName(container) {
  const match = container.textContent.match(/This item has been renamed\.\s*Original name:\s*"([^"]+)"/);
  return match ? match[1] : null;
}

/**
 * Wraps the item's <h1> title in a flex row (creating it once, reusing
 * it on a later call for the same title instead of nesting another
 * wrapper around it) so anything meant to sit right beside the item
 * name (e.g. copyClipboard's copy icon) can, while itemLinks' own
 * sell-button/links row/error message still anchor off the row as a
 * whole ("afterend") regardless of which script wrapped it first. The
 * title's own text/children are left untouched, so anything reading
 * title.textContent elsewhere is unaffected.
 */
export function getOrCreateTitleRow(title) {
  const parent = title.parentElement;
  if (parent?.classList.contains("custom-title-row")) return parent;

  const row = document.createElement("div");
  row.className = "custom-title-row";
  row.style.cssText = "display:flex;align-items:center;gap:8px;";
  title.insertAdjacentElement("beforebegin", row);
  row.appendChild(title);
  return row;
}

/**
 * Finds the item's description block in its info panel: the lines with
 * Steam's `--white-space: pre-line` inline property (class names are
 * hashed, so they can't be used). Null when the item has no description.
 * @param {Element} root - the item's info panel (see pickContainer())
 */
export function findDescriptionContainer(root) {
  const lines = [...root.querySelectorAll("div")].filter(
    (el) => el.style.getPropertyValue("--white-space") === "pre-line"
  );
  if (!lines.length) return null;

  const parent = lines[0].parentElement;
  // Every line should share one parent — Steam renders them as a flat
  // list of siblings. If they don't, this heuristic matched something
  // unrelated, so bail rather than act on the wrong element.
  if (!parent || !lines.every((el) => el.parentElement === parent)) return null;

  return parent;
}

/**
 * The item's Unusual effect name, read from its description panel's
 * "★ Unusual Effect: <name>" line (confirmed real text/color — gold,
 * rgb(255, 215, 0) — on a live Steam inventory page). Null for
 * non-Unusual items, or any item with no description block at all.
 * @param {Element} root - the item's info panel (see pickContainer())
 */
export function getUnusualEffectName(root) {
  const descBlock = findDescriptionContainer(root);
  if (!descBlock) return null;

  const line = [...descBlock.children].find((el) => /Unusual Effect:/i.test(el.textContent));
  if (!line) return null;

  return line.textContent.replace(/^.*Unusual Effect:\s*/i, "").trim() || null;
}

const INVENTORY_BRIDGE_TIMEOUT_MS = 3000;

/**
 * @brief Asks steamcommunity.com/inventoryFetchBridge (page's own JS world) for every TF2 item it has seen in the page's inventory requests so far.
 * @return {Promise<Map<string, object>>} assetid -> Steam's item description object; empty when the bridge doesn't answer in time.
 */
export function requestInventoryItemMap() {
  return new Promise((resolve) => {
    const eventId = `tf2utils_invmap_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const timeout = setTimeout(() => resolve(new Map()), INVENTORY_BRIDGE_TIMEOUT_MS);
    window.addEventListener(eventId, (e) => {
      clearTimeout(timeout);
      resolve(e.detail?.map ?? new Map());
    }, { once: true });
    window.dispatchEvent(new CustomEvent("tf2utils_inv_get_map", { detail: { eventId } }));
  });
}
