/**
 * Draws a row of small attribute icons (utils/constants/itemAttributes.js)
 * in the bottom-left corner of a Steam item tile — used on the inventory
 * page and the trade offer page.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import {
  ITEM_ATTRIBUTE,
  ITEM_ATTRIBUTE_DISPLAY,
  KILLSTREAK_TIER_ICON_COLORS,
  MAX_ITEM_ATTRIBUTE_ICONS,
} from "./constants/itemAttributes.js";
import { loadIconSvg } from "./icons.js";

const STYLES_ID = "tf2utils-attr-icons-styles";
const ROW_CLASS = "tf2utils-attr-icons";
const ICON_CLASS = "tf2utils-attr-icon";

/** Marks a tile whose attributes were already checked (with or without icons). */
const DONE_DATASET_KEY = "tf2utilsAttrIcons";

/**
 * @brief Reports whether a tile's attributes were already checked.
 * @param tile The item tile.
 * @return True once renderItemAttributeIcons() ran on it.
 */
export function hasAttributeIcons(tile) {
  return tile?.dataset?.[DONE_DATASET_KEY] === "1";
}

/**
 * @brief Shows an item's attributes as icons in the tile's bottom-left corner (most important first, the rest as "+N"), and marks the tile as done.
 * @param tile The item tile element.
 * @param attributes The item's attributes, from findItemAttributes().
 * @return {Promise<void>} Nothing; a tile with no attributes only gets marked.
 * @throws {TypeError} When `tile` isn't an element.
 */
export async function renderItemAttributeIcons(tile, attributes) {
  if (!(tile instanceof Element)) throw new TypeError("tile must be an element");
  tile.dataset[DONE_DATASET_KEY] = "1";

  const shown = ITEM_ATTRIBUTE_DISPLAY
    .map((display) => ({ display, attribute: attributes.find((a) => a.key === display.key) }))
    .filter(({ attribute }) => attribute);
  if (!shown.length) return;

  injectStyles();
  const icons = await Promise.all(shown.slice(0, MAX_ITEM_ATTRIBUTE_ICONS).map(buildIcon));

  const row = document.createElement("div");
  row.className = ROW_CLASS;
  row.append(...icons);
  if (shown.length > MAX_ITEM_ATTRIBUTE_ICONS) row.append(buildOverflowBadge(shown.slice(MAX_ITEM_ATTRIBUTE_ICONS)));

  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  tile.querySelector(`.${ROW_CLASS}`)?.remove();
  tile.append(row);
}

/**
 * @brief Builds one attribute icon.
 * @param entry `{display, attribute}`: the attribute's display settings and what was found.
 * @return {Promise<HTMLElement>} The icon element.
 */
async function buildIcon({ display, attribute }) {
  const icon = document.createElement("span");
  icon.className = ICON_CLASS;
  icon.title = describeAttribute({ display, attribute });
  icon.style.color = display.key === ITEM_ATTRIBUTE.KILLSTREAK
    ? KILLSTREAK_TIER_ICON_COLORS[attribute.tier] ?? display.color
    : display.color;
  icon.innerHTML = await loadIconSvg(display.icon);
  return icon;
}

/**
 * @brief Builds the "+N" badge for attributes that didn't fit; its tooltip lists them.
 * @param hidden The `{display, attribute}` entries that didn't fit.
 * @return {HTMLElement} The badge element.
 */
function buildOverflowBadge(hidden) {
  const badge = document.createElement("span");
  badge.className = ICON_CLASS;
  badge.textContent = `+${hidden.length}`;
  badge.title = hidden.map(describeAttribute).join("\n");
  return badge;
}

/**
 * @brief Describes one attribute for its tooltip, e.g. "Halloween spell: Exorcism".
 * @param entry `{display, attribute}`.
 * @return The description.
 */
function describeAttribute({ display, attribute }) {
  return attribute.detail ? `${display.label}: ${attribute.detail}` : display.label;
}

/**
 * @brief Injects the icon row's stylesheet once per page.
 * @return Nothing.
 */
function injectStyles() {
  if (document.getElementById(STYLES_ID)) return;

  const style = document.createElement("style");
  style.id = STYLES_ID;
  style.textContent = `
    .${ROW_CLASS} {
      position: absolute;
      left: 2px;
      bottom: 2px;
      display: flex;
      gap: 1px;
      z-index: 2;
      pointer-events: none;
    }
    .${ICON_CLASS} {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 14px;
      height: 14px;
      padding: 1px;
      border-radius: 3px;
      background: rgba(0, 0, 0, 0.6);
      color: #ffffff;
      font: 700 9px/1 sans-serif;
      pointer-events: auto;
      cursor: help;
    }
    .${ICON_CLASS} svg {
      width: 12px;
      height: 12px;
    }
  `;
  document.head.appendChild(style);
}
