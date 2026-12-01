/**
 * Shared helpers for drawing an Unusual's particle effect behind its item
 * icon — used on the inventory page (steamcommunity.com/
 * unusualEffectBackground), the trade offers list and the new-offer page
 * (steamTradeOffer/unusualEffectBackground).
 *
 * Effect images come from itempedia.tf (only 94x94 exists): backpack.tf's
 * own CDN sends `Cross-Origin-Resource-Policy: same-origin`, which blocks
 * it as a background on steamcommunity.com (net::ERR_BLOCKED_BY_RESPONSE).
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import { UnusualIds } from "./UnusualIds.js";
import { getSettings } from "./settings.js";
import { TF2_UNUSUAL_COLOR_RGB } from "./constants/colors.js";
import { TF2_UNUSUAL_EFFECT_LINE_RE } from "./constants/tf2ItemNames.js";

const ITEMPEDIA_PARTICLE_URL_PREFIX = "https://itempedia.tf/assets/particles/";
const ITEMPEDIA_PARTICLE_URL_SUFFIX = "_94x94.png";

/** Marks an element whose effect background is already applied. */
const EFFECT_BG_DATASET_KEY = "tf2utilsEffectBg";

/** Records which effect/icon a reused tooltip icon was last painted for. */
const TOOLTIP_EFFECT_DATASET_KEY = "tf2utilsTooltipEffect";

// Steam's classic item tooltip: "<prefix>_item_descriptors" holds the
// description lines, "<prefix>_item_icon" the big icon (prefix e.g. "hover").
const TOOLTIP_DESCRIPTORS_ID_SUFFIX = "_item_descriptors";
const TOOLTIP_ICON_ID_SUFFIX = "_item_icon";
const TOOLTIP_DESCRIPTORS_SELECTOR = `[id$="${TOOLTIP_DESCRIPTORS_ID_SUFFIX}"], .item_desc_descriptors`;
const TOOLTIP_ICON_SELECTOR = `img[id$="${TOOLTIP_ICON_ID_SUFFIX}"], .item_desc_icon img`;
const TOOLTIP_NAME_ID_SUFFIX = "_item_name";
const TOOLTIP_NAME_SELECTOR = `[id$="${TOOLTIP_NAME_ID_SUFFIX}"], .hover_item_name`;
const TOOLTIP_SCAN_DEBOUNCE_MS = 50;

// The trade offer page's React tooltip: #hover > #trade_hover.react_trade_hover >
// #hover_content, with hashed class names — read by content instead of ids.
const REACT_TOOLTIP_SELECTOR = ".react_trade_hover";

// <img>s waiting on an IntersectionObserver before they can be measured.
const g_pendingVisibilityRetries = new WeakSet();

/**
 * @brief Looks up an Unusual effect's numeric id by its exact name.
 * @param effectName Effect name, e.g. "Burning Flames".
 * @return The effect id, e.g. 13, or null when the name isn't in the bundled UnusualIds data.
 */
export function getEffectIdByName(effectName) {
  if (typeof effectName !== "string" || !effectName.trim()) return null;
  return UnusualIds[effectName.trim()] ?? null;
}

/**
 * @brief Finds the effect name in an item's Steam description lines (inventory JSON / rgInventory shape).
 * @param descriptions The item's `descriptions` array of `{value}` lines, or undefined.
 * @return The effect name from its "★ Unusual Effect: <name>" line, or null when there is none.
 */
export function findEffectNameInDescriptions(descriptions) {
  if (!Array.isArray(descriptions)) return null;

  for (const line of descriptions) {
    const match = typeof line?.value === "string" ? line.value.match(TF2_UNUSUAL_EFFECT_LINE_RE) : null;
    if (match) return match[1].trim();
  }
  return null;
}

/**
 * @brief Reports whether an item tile has Valve's Unusual quality border color.
 * @param el The item tile element.
 * @return True when its border is #8650AC.
 */
export function hasUnusualBorder(el) {
  if (!(el instanceof Element)) return false;
  return el.style.borderColor === TF2_UNUSUAL_COLOR_RGB || getComputedStyle(el).borderTopColor === TF2_UNUSUAL_COLOR_RGB;
}

/**
 * @brief Reports whether an element already has its effect background.
 * @param el The element.
 * @return True once a background was applied to it.
 */
export function hasEffectBackground(el) {
  return el?.dataset?.[EFFECT_BG_DATASET_KEY] === "1";
}

/**
 * @brief Builds the itempedia.tf preview image URL for an effect.
 * @param effectId The effect's numeric id.
 * @return The image URL, e.g. https://itempedia.tf/assets/particles/13_94x94.png
 */
function buildEffectImageUrl(effectId) {
  return `${ITEMPEDIA_PARTICLE_URL_PREFIX}${effectId}${ITEMPEDIA_PARTICLE_URL_SUFFIX}`;
}

/**
 * @brief Reads the user's effect size setting (popup Settings, 1–1.8×).
 * @return {Promise<number>} How much bigger than the icon the effect renders.
 */
async function getEffectScale() {
  const settings = await getSettings();
  return settings.unusualEffectScale;
}

/**
 * @brief Sets an effect background sized and centered on the element's own box — unaffected by the element later moving, resizing or being hidden (e.g. an item dragged into a trade slot, a reused tooltip).
 * @param el The item element whose background gets the effect; its icon should be centered in it.
 * @param effectId The effect's numeric id.
 * @param options `fitHeight` (default false): size the (square) effect from the box's height only — for a box wider than its icon, like the tooltip's icon area. `isCurrent` (default always true): checked right before painting — false skips it (e.g. a reused tooltip moved on to another item meanwhile).
 * @return {Promise<void>} Nothing.
 * @throws {TypeError} When `el` isn't an element.
 */
export async function applyCenteredEffectBackground(el, effectId, { fitHeight = false, isCurrent = () => true } = {}) {
  if (!(el instanceof Element)) throw new TypeError("el must be an element");
  if (effectId == null) return;

  const sizePercent = (await getEffectScale()) * 100;
  if (!isCurrent()) return;
  el.style.backgroundImage = `url(${buildEffectImageUrl(effectId)})`;
  el.style.backgroundSize = fitHeight ? `auto ${sizePercent}%` : `${sizePercent}% ${sizePercent}%`;
  el.style.backgroundPosition = "center";
  el.style.backgroundRepeat = "no-repeat";
  el.dataset[EFFECT_BG_DATASET_KEY] = "1";
}

/**
 * @brief Sets an effect background on `wrapper`, measured from the <img>'s own rendered box (the img isn't always centered in its wrapper), once the img is loaded and visible.
 * @param wrapper The element whose background gets the effect.
 * @param img The item icon inside it.
 * @param effectId The effect's numeric id.
 * @param isCurrent Checked right before painting — false skips it (e.g. a reused tooltip whose icon was swapped to another item while this waited for the load); defaults to always true.
 * @return {Promise<void>} Nothing; a hidden img is retried once it becomes visible.
 * @throws {TypeError} When `wrapper` or `img` isn't an element.
 */
export async function applyMeasuredEffectBackground(wrapper, img, effectId, isCurrent = () => true) {
  if (!(wrapper instanceof Element) || !(img instanceof Element)) throw new TypeError("wrapper and img must be elements");
  if (effectId == null) return;

  const scale = await getEffectScale();
  const apply = () => {
    if (isCurrent()) paintMeasuredBackground(wrapper, img, effectId, scale, apply);
  };

  if (img.complete && img.naturalWidth > 0) {
    apply();
  } else {
    img.addEventListener("load", apply, { once: true });
  }
}

/**
 * @brief Paints the measured background now, or waits for the img to become visible when it has no layout box yet (e.g. on a hidden inventory page).
 * @param wrapper The element whose background gets the effect.
 * @param img The item icon inside it.
 * @param effectId The effect's numeric id.
 * @param scale How much bigger than the icon the effect renders.
 * @param retry What to run once a hidden img becomes visible (the caller's own checked apply).
 * @return Nothing.
 */
function paintMeasuredBackground(wrapper, img, effectId, scale, retry) {
  const wrapperRect = wrapper.getBoundingClientRect();
  const imgRect = img.getBoundingClientRect();
  if (imgRect.width === 0 || imgRect.height === 0) {
    retryWhenVisible(img, retry);
    return;
  }

  const width = imgRect.width * scale;
  const height = imgRect.height * scale;
  const centerX = imgRect.left + imgRect.width / 2;
  const centerY = imgRect.top + imgRect.height / 2;

  wrapper.style.backgroundImage = `url(${buildEffectImageUrl(effectId)})`;
  wrapper.style.backgroundSize = `${width}px ${height}px`;
  wrapper.style.backgroundPosition = `${centerX - width / 2 - wrapperRect.left}px ${centerY - height / 2 - wrapperRect.top}px`;
  wrapper.style.backgroundRepeat = "no-repeat";
  wrapper.dataset[EFFECT_BG_DATASET_KEY] = "1";
}

/**
 * @brief Removes an effect background set by this module.
 * @param el The element to clear.
 * @return Nothing.
 */
export function clearEffectBackground(el) {
  if (!(el instanceof Element)) return;
  el.style.backgroundImage = "";
  el.style.backgroundSize = "";
  el.style.backgroundPosition = "";
  el.style.backgroundRepeat = "";
  delete el.dataset[EFFECT_BG_DATASET_KEY];
}

/**
 * @brief Keeps Steam's classic item tooltip showing the hovered Unusual's effect behind its big icon (trade offers list and trade offer pages).
 * @return Nothing.
 */
export function watchItemTooltipEffects() {
  let scanTimer = null;
  const scan = () => {
    scanTimer = null;
    document.querySelectorAll(TOOLTIP_DESCRIPTORS_SELECTOR).forEach(updateTooltipEffect);
    document.querySelectorAll(REACT_TOOLTIP_SELECTOR).forEach(updateReactTooltipEffect);
  };

  new MutationObserver(() => {
    if (!scanTimer) scanTimer = setTimeout(scan, TOOLTIP_SCAN_DEBOUNCE_MS);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  scan();
}

/**
 * @brief Paints (or clears) one tooltip's icon background for whatever item it currently shows; the tooltip is reused for every hovered item.
 * @param descriptorsEl The tooltip's description-lines element.
 * @return Nothing.
 */
function updateTooltipEffect(descriptorsEl) {
  const img = findTooltipIcon(descriptorsEl);
  if (!img?.parentElement) return;

  // Only the item's own quality counts — a case can mention an effect in its description too.
  const effectId = isTooltipItemUnusual(descriptorsEl)
    ? getEffectIdByName(findEffectNameInLines(descriptorsEl))
    : null;
  paintTooltipIcon(img.parentElement, effectId);
}

/**
 * @brief Paints (or clears) the trade offer page's React tooltip icon background for whatever item it currently shows.
 * @param tooltipEl The ".react_trade_hover" tooltip.
 * @return Nothing.
 */
function updateReactTooltipEffect(tooltipEl) {
  const img = findLargestImage(tooltipEl);
  if (!img?.parentElement) return;

  const leaves = [...tooltipEl.querySelectorAll("*")].filter((el) => el.children.length === 0);
  const effectLine = leaves.find((el) => TF2_UNUSUAL_EFFECT_LINE_RE.test(el.textContent));
  // The item name is the one text shown in Unusual purple — absent for any other quality.
  const isUnusual = leaves.some((el) => el.textContent.trim() && getComputedStyle(el).color === TF2_UNUSUAL_COLOR_RGB);
  const effectId = isUnusual && effectLine
    ? getEffectIdByName(effectLine.textContent.match(TF2_UNUSUAL_EFFECT_LINE_RE)[1])
    : null;
  // Measured from the icon itself: here it sits at the left of a full-width box, so centering on the box is off.
  paintTooltipIcon(img.parentElement, effectId, img);
}

/**
 * @brief Finds the biggest image in a tooltip — the item icon, not the small game logo.
 * @param root The tooltip element.
 * @return {Element|null} The largest <img>, or null when there is none.
 */
function findLargestImage(root) {
  const area = (img) => (img.naturalWidth || img.width || 0) * (img.naturalHeight || img.height || 0);
  return [...root.querySelectorAll("img")].reduce((largest, img) => (!largest || area(img) > area(largest) ? img : largest), null);
}

/**
 * @brief Sets a reused tooltip icon's effect background for the item now shown, or clears it; repaints only when the effect or icon changes.
 * @param wrapper The element holding the tooltip's item icon.
 * @param effectId The effect id to show, or null for none.
 * @param measureImg The icon to measure the effect's position from, or null to center it on `wrapper` (classic tooltip: filled while still hidden, icon centered).
 * @return Nothing.
 */
function paintTooltipIcon(wrapper, effectId, measureImg = null) {
  const paintedFor = effectId == null ? "" : `${effectId}|${measureImg?.getAttribute?.("src") ?? ""}`;
  if (wrapper.dataset[TOOLTIP_EFFECT_DATASET_KEY] === paintedFor) return;
  wrapper.dataset[TOOLTIP_EFFECT_DATASET_KEY] = paintedFor;

  if (effectId == null) {
    clearEffectBackground(wrapper);
    return;
  }
  // The paint waits (settings, icon load) — by then the tooltip may show another item.
  const isCurrent = () => wrapper.dataset[TOOLTIP_EFFECT_DATASET_KEY] === paintedFor;
  const painted = measureImg
    ? applyMeasuredEffectBackground(wrapper, measureImg, effectId, isCurrent)
    : applyCenteredEffectBackground(wrapper, effectId, { fitHeight: true, isCurrent });
  painted.catch((err) => console.warn("[TF2TradingUtils] tooltip effect background failed:", err));
}

/**
 * @brief Finds the big item icon belonging to a tooltip's description lines.
 * @param descriptorsEl The tooltip's description-lines element.
 * @return {Element|null} The icon <img>, or null when the tooltip has none.
 */
function findTooltipIcon(descriptorsEl) {
  return findTooltipPart(descriptorsEl, TOOLTIP_ICON_ID_SUFFIX, TOOLTIP_ICON_SELECTOR);
}

/**
 * @brief Reports whether a tooltip's item is Unusual quality, from its name's color (Strange Unusuals included).
 * @param descriptorsEl The tooltip's description-lines element.
 * @return True when the item name is shown in Valve's Unusual purple.
 */
function isTooltipItemUnusual(descriptorsEl) {
  const nameEl = findTooltipPart(descriptorsEl, TOOLTIP_NAME_ID_SUFFIX, TOOLTIP_NAME_SELECTOR);
  return nameEl != null && getComputedStyle(nameEl).color === TF2_UNUSUAL_COLOR_RGB;
}

/**
 * @brief Finds another part of the same tooltip as its description lines — "<prefix><idSuffix>", else a match inside the tooltip's own container.
 * @param descriptorsEl The tooltip's description-lines element (e.g. "iteminfo1_item_descriptors").
 * @param idSuffix The part's id suffix, e.g. "_item_icon".
 * @param fallbackSelector Selector for the part inside the tooltip's container.
 * @return {Element|null} The part, or null when the tooltip has none.
 */
function findTooltipPart(descriptorsEl, idSuffix, fallbackSelector) {
  const id = descriptorsEl.id || "";
  const prefix = id.endsWith(TOOLTIP_DESCRIPTORS_ID_SUFFIX) ? id.slice(0, -TOOLTIP_DESCRIPTORS_ID_SUFFIX.length) : null;
  const byId = prefix ? document.getElementById(`${prefix}${idSuffix}`) : null;
  if (byId) return byId;

  // e.g. "iteminfo1_item_descriptors" lives inside "#iteminfo1", next to its icon and name.
  const container = (prefix ? document.getElementById(prefix) : null) ?? descriptorsEl.closest(".item_desc_content");
  return container?.querySelector(fallbackSelector) ?? null;
}

/**
 * @brief Finds the effect name among a tooltip's description lines (Steam's ".descriptor" elements, else its direct children).
 * @param descriptorsEl The tooltip's description-lines element.
 * @return The effect name from its "★ Unusual Effect: <name>" line, or null when there is none.
 */
function findEffectNameInLines(descriptorsEl) {
  const descriptorLines = descriptorsEl.querySelectorAll(".descriptor");
  const lines = descriptorLines.length ? descriptorLines : descriptorsEl.children;
  for (const line of lines) {
    const match = line.textContent.match(TF2_UNUSUAL_EFFECT_LINE_RE);
    if (match) return match[1].trim();
  }
  return null;
}

/**
 * @brief Runs `callback` once `img` scrolls/pages into view, at most one pending wait per img.
 * @param img The element to watch.
 * @param callback What to run once it's visible.
 * @return Nothing.
 */
function retryWhenVisible(img, callback) {
  if (g_pendingVisibilityRetries.has(img)) return;
  g_pendingVisibilityRetries.add(img);

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    g_pendingVisibilityRetries.delete(img);
    callback();
  });
  observer.observe(img);
}
