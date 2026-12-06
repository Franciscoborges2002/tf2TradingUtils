/**
 * @TF2TradingUtils - unusualEffectBackground
 * Sets an Unusual's icon background to its particle effect, in the
 * inventory item info panel and on the grid tiles.
 *
 * The effect name comes from the "★ Unusual Effect: <name>" line and is
 * mapped to its id via utils/UnusualIds.js. Images come from
 * itempedia.tf (only 94x94 exists): backpack.tf's CDN blocks
 * cross-origin loads.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamcommunity.com/unusualEffectBackground
 */

import { isTf2InventoryActive } from "../../utils/steamInventory.js";
import { UnusualIds } from "../../utils/UnusualIds.js";
import { getSettings } from "../../utils/settings.js";
import { TF2_QUALITY } from "../../utils/constants/tf2Economy.js";
import { isAlwaysUnusualItem } from "../../utils/tf2ItemName.js";

// ─────────────────────────────────────────────────────────────
// Grid tiles have no effect text, only an id ("440_2_<assetid>") and a
// border color — Unusual tiles are found by the #8650AC border. Each
// tile's effect name comes from inventoryFetchBridge's item map, asked
// again on every scan since it grows as the user scrolls.
// ─────────────────────────────────────────────────────────────
const GRID_UNUSUAL_BORDER_COLOR = "rgb(134, 80, 172)"; // Valve's #8650AC Unusual quality color

function requestInventoryMap() {
  return new Promise((resolve) => {
    const eventId = `tf2utils_invmap_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const timeout = setTimeout(() => resolve(new Map()), 3000);
    window.addEventListener(eventId, (e) => { clearTimeout(timeout); resolve(e.detail?.map ?? new Map()); }, { once: true });
    window.dispatchEvent(new CustomEvent("tf2utils_inv_get_map", { detail: { eventId } }));
  });
}

/** The "★ Unusual Effect: <name>" line out of a description object's own `descriptions` array. */
function effectNameFromDescription(desc) {
  for (const line of desc.descriptions ?? []) {
    const match = typeof line.value === "string" ? line.value.match(/Unusual Effect:\s*(.+)/i) : null;
    if (match) return match[1].trim();
  }
  return null;
}

async function applyGridCellBackgrounds() {
  const allTiles = [...document.querySelectorAll('.itemHolder .item[id^="440_2_"]')];
  const tiles = allTiles.filter((el) => !el.dataset.tf2utilsEffectBg && el.style.borderColor === GRID_UNUSUAL_BORDER_COLOR);
  if (!tiles.length) return;

  const itemMap = await requestInventoryMap();

  for (const tile of tiles) {
    const assetid = tile.id.match(/^440_2_(\d+)$/)?.[1];
    if (!assetid) {
      console.warn(`[TF2TradingUtils] unusualEffectBackground: tile id "${tile.id}" didn't match the expected 440_2_<assetid> shape.`);
      continue;
    }

    // Not yet in the map just means its inventory page hasn't loaded
    // yet — not an error, it'll be picked up on a later scan.
    const desc = itemMap.get(assetid);
    if (!desc) continue;

    // Always-Unusual items (e.g. the Headtaker) have no effect to show.
    if (isAlwaysUnusualItem(desc.market_hash_name)) continue;

    const effectName = effectNameFromDescription(desc);
    if (!effectName) {
      console.warn(`[TF2TradingUtils] unusualEffectBackground: assetid ${assetid} (${desc.market_hash_name ?? desc.name}) has no "Unusual Effect: X" description line.`, desc);
      continue;
    }

    const effectId = UnusualIds[effectName];
    if (effectId == null) {
      console.warn(`[TF2TradingUtils] unusualEffectBackground: effect name "${effectName}" (assetid ${assetid}) not found in UnusualIds map.`);
      continue;
    }

    const img = tile.querySelector("img");
    if (!img) {
      console.warn(`[TF2TradingUtils] unusualEffectBackground: tile for assetid ${assetid} has no <img> to anchor the background to.`);
      continue;
    }

    applyEffectBackground(tile, img, effectId)
      .catch((err) => console.warn("[TF2TradingUtils] unusualEffectBackground: grid cell background failed:", err));
  }
}

// inventoryFetchBridge (world: "MAIN") dispatches this the moment it
// merges NEW data into its map — including for prerendered, still
// display:none pages the user hasn't navigated to yet. Re-scanning
// right away (rather than waiting for whatever unrelated DOM mutation
// happens to trigger the page-wide re-scan next) means an invisible
// tile gets its IntersectionObserver attached as soon as it's
// resolvable, so it's already watching by the time the user pages to
// it — instead of only catching up retroactively on some later,
// unrelated mutation.
window.addEventListener("tf2utils_inv_updated", () => {
  applyGridCellBackgrounds().catch((err) => console.warn("[TF2TradingUtils] unusualEffectBackground: grid cell pass failed:", err));
});

function pickContainer() {
  const c0 = document.querySelector("#iteminfo0");
  const c1 = document.querySelector("#iteminfo1");

  const h0 = c0?.querySelector("h1");
  if (h0) return { container: c0, title: h0 };

  const h1 = c1?.querySelector("h1");
  if (h1) return { container: c1, title: h1 };

  return null;
}

/**
 * The item's "Tags:" line — same signal itemLinks/content.js uses for
 * quality, reused here just to confirm "Unusual" rather than guessing
 * off the title text (which never includes the effect anyway).
 */
function hasUnusualTag(container) {
  const tagsEl = [...container.querySelectorAll("span")]
    .find((el) => el.textContent.trim().startsWith("Tags:"));
  if (!tagsEl) return false;

  return tagsEl.textContent
    .replace(/^Tags:\s*/, "")
    .split(",")
    .map((t) => t.trim())
    .includes(TF2_QUALITY.UNUSUAL);
}

/**
 * The "★ Unusual Effect: <name>" line's effect name, or null. Only
 * checks single-line divs (`--white-space: pre-line`), since a wrapper's
 * text would include every line after it.
 */
function getEffectName(container) {
  for (const el of container.querySelectorAll("div")) {
    if (el.style.getPropertyValue("--white-space") !== "pre-line") continue;
    const match = el.textContent.trim().match(/Unusual Effect:\s*(.+)/i);
    if (match) return match[1].trim();
  }
  return null;
}

/** The item's own icon <img> (matched by alt text) plus its direct parent — the wrapper the effect background gets set on. */
function getIconElements(container, itemName) {
  const img = [...container.querySelectorAll("img")].find((el) => el.alt === itemName);
  if (!img?.parentElement) return null;
  return { img, wrapper: img.parentElement };
}

function particleUrl(effectId) {
  return `https://itempedia.tf/assets/particles/${effectId}_94x94.png`;
}

// How much bigger than the item icon's own box the effect renders —
// centered on the icon, so it spills out past the icon's edges on
// every side instead of being clipped tightly to it. User-configurable
// (popup Settings, "Unusual effect background size", 1–1.8×).
async function getEffectScale() {
  const settings = await getSettings();
  return settings.unusualEffectScale;
}

// Grid tiles on an inventory "page" other than the currently displayed
// one sit under a display:none ancestor — their <img> can be fully
// loaded (img.complete/naturalWidth both true) while still measuring a
// 0x0 box, since display:none elements get no layout box at all. A
// plain image load event doesn't help there, and Steam swaps pages by
// toggling that display:none/:block on already-rendered containers
// (no nodes added/removed), so the MutationObserver driving re-scans
// elsewhere in this file never fires for it either. Tracks which
// <img>s already have a pending IntersectionObserver so a tile that
// gets re-scanned before becoming visible doesn't pile up duplicates.
const pendingVisibilityRetries = new WeakSet();

/**
 * Sets the effect image as the wrapper's background, sized to the
 * <img>'s measured box (the img isn't centered in its wrapper) and
 * scaled by the effect-scale setting. Waits for the img to load, since
 * it measures 0x0 before that, and only marks the wrapper done once
 * painted, so tiles on hidden pages get retried.
 */
async function applyEffectBackground(wrapper, img, effectId) {
  const scale = await getEffectScale();

  const apply = () => {
    const wrapperRect = wrapper.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();
    if (imgRect.width === 0 || imgRect.height === 0) {
      if (!pendingVisibilityRetries.has(img)) {
        pendingVisibilityRetries.add(img);
        const observer = new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          pendingVisibilityRetries.delete(img);
          apply();
        });
        observer.observe(img);
      }
      return;
    }

    const width = imgRect.width * scale;
    const height = imgRect.height * scale;
    const centerX = imgRect.left + imgRect.width / 2;
    const centerY = imgRect.top + imgRect.height / 2;

    wrapper.style.backgroundImage = `url(${particleUrl(effectId)})`;
    wrapper.style.backgroundSize = `${width}px ${height}px`;
    wrapper.style.backgroundPosition = `${centerX - width / 2 - wrapperRect.left}px ${centerY - height / 2 - wrapperRect.top}px`;
    wrapper.style.backgroundRepeat = "no-repeat";
    wrapper.dataset.tf2utilsEffectBg = "1";
  };

  if (img.complete && img.naturalWidth > 0) {
    apply();
  } else {
    img.addEventListener("load", apply, { once: true });
  }
}

/**
 * Main export — call once per page load, then again on every DOM
 * mutation of the panel (Steam re-renders it per item/price update,
 * same as itemLinks/itemDescriptionToggle). Always re-locates and
 * re-applies rather than tracking a "already done" marker — Steam can
 * replace the icon wrapper node on a later re-render, silently
 * dropping an inline style set on the old one, and re-running this is
 * cheap and idempotent either way.
 */
export function addUnusualEffectBackground() {
  if (!isTf2InventoryActive()) return false;

  applyGridCellBackgrounds().catch((err) => console.warn("[TF2TradingUtils] unusualEffectBackground: grid cell pass failed:", err));

  const picked = pickContainer();
  if (!picked) return false;

  const { container, title } = picked;
  const itemName = title.textContent.trim();
  if (!itemName) return false;
  if (!hasUnusualTag(container)) return false;
  if (isAlwaysUnusualItem(itemName)) return false;

  const effectName = getEffectName(container);
  if (!effectName) {
    console.warn(`[TF2TradingUtils] unusualEffectBackground: "${itemName}" is Unusual but no "Unusual Effect: X" description line was found.`);
    return false;
  }

  const effectId = UnusualIds[effectName];
  if (effectId == null) {
    console.warn(`[TF2TradingUtils] unusualEffectBackground: effect name "${effectName}" not found in UnusualIds map.`);
    return false;
  }

  const iconEls = getIconElements(container, itemName);
  if (!iconEls) {
    console.warn(`[TF2TradingUtils] unusualEffectBackground: no <img alt="${itemName}"> found to anchor the background to.`);
    return false;
  }

  applyEffectBackground(iconEls.wrapper, iconEls.img, effectId)
    .catch((err) => console.warn("[TF2TradingUtils] unusualEffectBackground: failed to apply background:", err));
  return true;
}
