/*
@TF2TradingUtils
Description:
Adds a bp.tf stats link (next.backpack.tf's own tooltip has no Stats
link at all, unlike Classifieds), plus mannco.store and stntrading.eu
links, to the item hover tooltip on next.backpack.tf, mirroring
backpack.tf/oldUI/itemLinks for the newUI. next.backpack.tf already
fills that tooltip with its own Classifieds/Inventory/Aggs/Item DB/
Item/History/Wiki links — none of those are duplicated here.

Mann Co. Supply Crate Keys also get links to scrap.tf/keys,
quicksell.store/keys and cobra.tf/keys — none of the three have a
per-item page, but their keys market pages are worth linking to
directly.

Link:
https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/newUI/itemLinks
*/

import { SITE_BRAND_COLORS } from "../../../utils/constants/colors.js";
import { TF2_QUALITY, TF2_QUALITY_NAMES_BY_ID } from "../../../utils/constants/tf2Economy.js";
import { TF2_AUSTRALIUM_TEXT_RE, TF2_FESTIVIZED_TEXT_RE } from "../../../utils/constants/tf2ItemNames.js";
import {
  backpackStatsUrl,
  mannCoStoreUrl,
  stnTradingUrl,
  skinportUrl,
  crateTfUrl,
  loadoutTfUrl,
  scrapTfKeysUrl,
  quicksellStoreKeysUrl,
  cobraTfKeysUrl,
  resolveItemLinks,
} from "../../../utils/itemLinks.js";
import { resolveCrateAttributes, CRATE_NUMBER_RE } from "../../../utils/tf2ItemSchema.js";
import { parseSteamItemName } from "../../../utils/tf2ItemName.js";
import { getEffectsData } from "../../../utils/unusualEffects.js";

const LINK_ACCENTS = {
  "bp.tf stats": SITE_BRAND_COLORS.backpackTf,
  "mannco.store": SITE_BRAND_COLORS.manncoStore,
  "stntrading.eu": SITE_BRAND_COLORS.stnTrading,
  "scrap.tf": SITE_BRAND_COLORS.scrapTf,
  "skinport.com": SITE_BRAND_COLORS.skinport,
  "crate.tf": SITE_BRAND_COLORS.crateTf,
  "quicksell.store": SITE_BRAND_COLORS.quicksell,
  "cobra.tf": SITE_BRAND_COLORS.cobraTf,
  "loadout.tf": SITE_BRAND_COLORS.loadoutTf,
};

const EXTRA_LINKS_CLASS = "tf2utils-newui-extra-links";
const STYLES_ID = "tf2utils-newui-extra-links-styles";

// Margin so our row doesn't crowd the native links row above it/whatever
// follows below it; smaller buttons than the site's own btn-item-tooltip
// default so a 4-6 link row doesn't dominate the tooltip.
function injectLinkStyles() {
  if (document.getElementById(STYLES_ID)) return;

  const style = document.createElement("style");
  style.id = STYLES_ID;
  style.textContent = `
    .${EXTRA_LINKS_CLASS} {
      margin-top: 8px;
      margin-bottom: 8px;
    }
    .${EXTRA_LINKS_CLASS} .btn-item-tooltip {
      font-size: 0.75rem;
      padding: 2px 8px;
    }
  `;
  document.head.appendChild(style);
}

// Tippy.js (the tooltip library next.backpack.tf uses) hands out
// "tippy-N" ids sitewide — to every tooltip on the site, not just item
// ones — so unlike backpack.tf oldUI's "popoverN" ids, the id alone
// doesn't identify an item tooltip. Confirmed instead by requiring a
// nested .item-tooltip element (see processTooltip).
const TIPPY_ID_RE = /^tippy-\d+$/;

function isTippyPopper(el) {
  return TIPPY_ID_RE.test(el.id);
}

function collectTooltips(root) {
  return [...root.querySelectorAll('[id^="tippy-"]')].filter(isTippyPopper);
}

// next.backpack.tf's tooltip has its own attributes row (Tradable/
// Craftable/Origin/...) — the real signal for both trade-hold and
// craftability, read directly instead of guessing from title text.
function getTooltipAttributeValue(tooltip, attributeTitle) {
  const attributes = tooltip.querySelectorAll(
    ".item-tooltip__content__attributes__container .attribute"
  );
  for (const attribute of attributes) {
    const title = attribute.querySelector(".attribute__title")?.textContent.trim();
    if (title === attributeTitle) {
      return attribute.querySelector(".attribute__value")?.textContent.trim() ?? null;
    }
  }
  return null;
}

function isTooltipNonTradable(tooltip) {
  return getTooltipAttributeValue(tooltip, "Tradable") === "No";
}

function isTooltipNonCraftable(tooltip) {
  return getTooltipAttributeValue(tooltip, "Craftable") === "No";
}

/**
 * Watches for next.backpack.tf's item hover tooltips and injects the
 * extra links row into each one. Scans whatever's already in the DOM on
 * load (same reasoning as backpack.tf oldUI/itemLinks — no guarantee
 * every tooltip gets created only after this script attaches), then
 * keeps watching for any added later.
 */
export function addItemLinksNewUI() {
  collectTooltips(document).forEach(processTooltip);

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (isTippyPopper(node)) processTooltip(node);
        collectTooltips(node).forEach(processTooltip);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

async function processTooltip(popper) {
  // The reserved-flag check guards a real race: the ambiguity check
  // below is async, and without it, a second processTooltip() call for
  // this same popper before the first one's await resolves could pass
  // the "not yet injected" check above and inject the row twice.
  if (popper.querySelector(`.${EXTRA_LINKS_CLASS}`) || popper.dataset.tf2utilsProcessing) return;
  popper.dataset.tf2utilsProcessing = "1";

  try {
    await processTooltipInner(popper);
  } finally {
    delete popper.dataset.tf2utilsProcessing;
  }
}

async function processTooltipInner(popper) {
  const tooltip = popper.querySelector(".item-tooltip");
  if (!tooltip) return; // tippy tooltips aren't all item tooltips

  const titleEl = tooltip.querySelector(".item-tooltip__header__title");
  const linksContainers = tooltip.querySelectorAll(".item-tooltip__content__links");
  if (!titleEl || !linksContainers.length) return;

  const itemName = titleEl.textContent.trim();
  if (!itemName) return;

  // Non-Tradable items (gifted/trade-locked, etc.) can't be sold on any website
  if (isTooltipNonTradable(tooltip)) return;

  const links = await buildLinks(itemName, tooltip);
  if (!links.length) return;

  injectLinkStyles();

  const row = document.createElement("div");
  row.className = `item-tooltip__content__links ${EXTRA_LINKS_CLASS}`;
  links.forEach((link) => row.appendChild(makeLinkBtn(link)));
  linksContainers[linksContainers.length - 1].insertAdjacentElement("afterend", row);
}

/**
 * @brief Parses a next.backpack.tf item tooltip into the bare schema name plus every ItemLinkOptions attribute — from its Classifieds link's query params when present (bare name, quality, killstreak tier, effect), else from the title text.
 * @param itemName The tooltip title, e.g. "Aurora Skies Frag Proof Fragger".
 * @param tooltip The ".item-tooltip" element.
 * @return {Promise<{name: string, quality: string, craftable: boolean, ksTier: (number|null), australium: boolean, festivized: boolean, effectId: (string|null), effectName: (string|null), crateNumber: (string|number|null), isAmbiguousSeries: boolean}>} The parsed attributes.
 */
async function parseItemAttributes(itemName, tooltip) {
  const fullDisplayName = itemName.replace(CRATE_NUMBER_RE, "");
  const fromText = parseSteamItemName(fullDisplayName);

  const classifiedsLink = tooltip.querySelector('a[href*="/classifieds?"]');
  const params = classifiedsLink ? new URL(classifiedsLink.href).searchParams : new URLSearchParams();

  const name = params.get("itemName") || fromText.name;
  const quality = TF2_QUALITY_NAMES_BY_ID[params.get("quality")] ?? fromText.quality;
  const ksTier = params.has("killstreakTier") ? (Number(params.get("killstreakTier")) || null) : fromText.ksTier;
  const effect = await findEffectByParticleId(quality === TF2_QUALITY.UNUSUAL ? params.get("particle") : null);
  const { crateNumber, isAmbiguousSeries } = await resolveCrateAttributes(itemName, name);

  return {
    name,
    quality,
    craftable: !isTooltipNonCraftable(tooltip),
    ksTier,
    australium: TF2_AUSTRALIUM_TEXT_RE.test(fullDisplayName),
    festivized: TF2_FESTIVIZED_TEXT_RE.test(fullDisplayName),
    effectId: effect?.id ?? null,
    effectName: effect?.name ?? null,
    crateNumber,
    isAmbiguousSeries,
  };
}

/**
 * @brief Looks up an Unusual effect by its particle id in the bundled effect data.
 * @param particleId The effect's particle id (e.g. "369"), or null.
 * @return {Promise<{id: string, name: (string|null)}|null>} The effect — name null when the id isn't in the bundled data — or null when there's no particle id.
 */
async function findEffectByParticleId(particleId) {
  const id = Number(particleId);
  if (!particleId || !Number.isFinite(id)) return null;

  const effectData = await getEffectsData();
  return { id: effectData[id]?.id ?? String(id), name: effectData[id]?.name ?? null };
}

/**
 * @brief Builds every extra reference link for the tooltip's item from its parsed attributes.
 * @param itemName The tooltip title.
 * @param tooltip The ".item-tooltip" element.
 * @return {Promise<Array<{label: string, href: string}>>} The links that resolved to a URL.
 */
async function buildLinks(itemName, tooltip) {
  const attrs = await parseItemAttributes(itemName, tooltip);
  const options = { ...attrs, next: true };
  const { name, quality } = attrs;

  return resolveItemLinks([
    { label: "bp.tf stats", href: backpackStatsUrl(name, quality, options) },
    { label: "mannco.store", href: mannCoStoreUrl(name, quality, options) },
    { label: "stntrading.eu", href: stnTradingUrl(name, quality, options) },
    { label: "skinport.com", href: skinportUrl(name, quality, options) },
    { label: "crate.tf", href: crateTfUrl(name, quality, options) },
    { label: "loadout.tf", href: loadoutTfUrl(name, quality, options) },
    { label: "scrap.tf", href: scrapTfKeysUrl(name, quality, options) },
    { label: "quicksell.store", href: quicksellStoreKeysUrl(name, quality, options) },
    { label: "cobra.tf", href: cobraTfKeysUrl(name, quality, options) },
  ]);
}

function makeLinkBtn({ label, href }) {
  const a = document.createElement("a");
  a.className = "btn btn-outline-brand btn-item-tooltip";
  a.href = href;
  a.target = "_blank";
  a.rel = "noreferrer";
  a.textContent = label;
  a.style.borderLeft = `3px solid ${LINK_ACCENTS[label] || "#999"}`;
  return a;
}
