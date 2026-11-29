/*
@TF2TradingUtils
Description:
Adds mannco.store and stntrading.eu links to the item hover popover on
backpack.tf's classic UI, reusing utils/itemLinks.js the same way
scrap.tf and stntrading.eu's own itemLinks scripts do. Classic
backpack.tf already fills that popover with its own Bp Stats/
Classifieds/Search/Wiki links plus Steam Market and marketplace.tf
(#popover-price-links / #popover-search-links / #popover-additional-links)
— those two are skipped here since they're already covered.

Mann Co. Supply Crate Keys also get links to scrap.tf/keys,
quicksell.store/keys and cobra.tf/keys — none of the three have a
per-item page, but their keys market pages are worth linking to
directly.

Link:
https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/oldUI/itemLinks
*/

import { SITE_BRAND_COLORS } from "../../../utils/constants/colors.js";
import { TF2_QUALITY, TF2_QUALITY_NAMES_BY_ID } from "../../../utils/constants/tf2Economy.js";
import { TF2_AUSTRALIUM_TEXT_RE, TF2_FESTIVIZED_TEXT_RE } from "../../../utils/constants/tf2ItemNames.js";
import {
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
import { resolveCrateAttributes, CRATE_NUMBER_RE, IS_CRATE_CASE_RE } from "../../../utils/tf2ItemSchema.js";
import { parseSteamItemName } from "../../../utils/tf2ItemName.js";
import { getEffectsData } from "../../../utils/unusualEffects.js";

const LINK_ACCENTS = {
  "mannco.store": SITE_BRAND_COLORS.manncoStore,
  "stntrading.eu": SITE_BRAND_COLORS.stnTrading,
  "scrap.tf": SITE_BRAND_COLORS.scrapTf,
  "skinport.com": SITE_BRAND_COLORS.skinport,
  "crate.tf": SITE_BRAND_COLORS.crateTf,
  "quicksell.store": SITE_BRAND_COLORS.quicksell,
  "cobra.tf": SITE_BRAND_COLORS.cobraTf,
  "loadout.tf": SITE_BRAND_COLORS.loadoutTf,
};

/**
 * @brief Reads a crate's series number from the current backpack.tf stats page URL, whose popover title doesn't repeat it.
 * @param fullDisplayName The popover title without any crate suffix.
 * @return The series number when this is that crate's own stats page (e.g. /stats/Unique/Salvaged%20Mann%20Co.%20Supply%20Crate/Tradable/Craftable/30), else null.
 */
function getCrateNumberFromStatsUrl(fullDisplayName) {
  if (!IS_CRATE_CASE_RE.test(fullDisplayName)) return null;
  const match = location.pathname.match(/^\/stats\/[^/]+\/([^/]+)\/[^/]+\/[^/]+\/(\d+)\/?$/);
  if (!match) return null;
  const [, nameSegment, numberSegment] = match;
  return decodeURIComponent(nameSegment) === fullDisplayName ? numberSegment : null;
}

const EXTRA_LINKS_ID = "popover-extra-links";

// The popover container's own id is "popover" + digits only (e.g.
// popover981475) — narrower than a plain `[id^="popover"]` match, which
// would also catch the popover's own inner elements (#popover-price-links,
// #popover-search-links, #popover-additional-links, #popover-item-tag-button)
// since those all start with "popover" too.
const POPOVER_ID_RE = /^popover\d+$/;

function isPopoverEl(el) {
  return POPOVER_ID_RE.test(el.id);
}

function collectPopovers(root) {
  return [...root.querySelectorAll('[id^="popover"]')].filter(isPopoverEl);
}

/**
 * Watches for backpack.tf's item hover popovers and injects the extra
 * links row into each one.
 *
 * Their sequential-looking ids (popover981475, popover981476, ...) mean
 * they're generated for every item up front, not lazily on first
 * hover — the whole batch already exists in the DOM (display:none)
 * by the time this script's dynamic import resolves, which is why
 * only watching for *new* nodes never found anything to process. So
 * this scans what's already there first, then keeps observing for any
 * added later (pagination, infinite scroll, etc.).
 */
export function addItemLinks() {
  collectPopovers(document).forEach(processPopover);

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (isPopoverEl(node)) processPopover(node);
        collectPopovers(node).forEach(processPopover);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

async function processPopover(popover) {
  // The reserved-flag check guards a real race: the ambiguity check
  // below is async, and without it, a second processPopover() call for
  // this same popover (unlikely here — see addItemLinks()'s own doc —
  // but possible) could pass the "not yet injected" check above before
  // the first call's await resolves, injecting the row twice.
  if (popover.querySelector(`#${EXTRA_LINKS_ID}`) || popover.dataset.tf2utilsProcessing) return;
  popover.dataset.tf2utilsProcessing = "1";

  try {
    await processPopoverInner(popover);
  } finally {
    delete popover.dataset.tf2utilsProcessing;
  }
}

async function processPopoverInner(popover) {
  const content = popover.querySelector(".popover-content");
  const titleEl = popover.querySelector(".popover-title");
  if (!content || !titleEl) return;

  // Confirms this is actually an item popover (as opposed to some
  // unrelated tooltip that happens to share the id shape).
  if (!content.querySelector("dl.item-popover")) return;

  const itemName = titleEl.textContent.trim();
  if (!itemName) return;

  const fullDisplayName = itemName.replace(CRATE_NUMBER_RE, "");

  // Non-Tradable items (gifted/trade-locked, etc.) can't be sold on any website
  if (/Non-Tradable/i.test(fullDisplayName)) return;

  const links = await buildLinks(itemName, content);
  if (!links.length) return;

  const dd = document.createElement("dd");
  dd.className = "popover-btns";
  dd.id = EXTRA_LINKS_ID;
  links.forEach((link) => dd.appendChild(makeLinkBtn(link)));
  content.appendChild(dd);
}

/**
 * @brief Parses a classic backpack.tf item popover into the bare schema name plus every ItemLinkOptions attribute — from its Classifieds search link's query params when present (bare name, quality, craftability, killstreak tier, effect), else from the title text.
 * @param itemName The popover title, e.g. "Crystal Crown Flamehawk".
 * @param content The popover's ".popover-content" element.
 * @return {Promise<{name: string, quality: string, craftable: boolean, ksTier: (number|null), australium: boolean, festivized: boolean, effectId: (string|null), effectName: (string|null), crateNumber: (string|number|null), isAmbiguousSeries: boolean}>} The parsed attributes.
 */
async function parseItemAttributes(itemName, content) {
  const fullDisplayName = itemName.replace(CRATE_NUMBER_RE, "");
  const fromText = parseSteamItemName(fullDisplayName);

  const searchLink = content.querySelector('#popover-search-links a[href*="/classifieds?"]');
  const params = searchLink ? new URL(searchLink.href).searchParams : new URLSearchParams();

  const name = params.get("item") || fromText.name;
  const quality = TF2_QUALITY_NAMES_BY_ID[params.get("quality")] ?? fromText.quality;
  const craftable = params.has("craftable") ? params.get("craftable") !== "-1" : fromText.craftable;
  const ksTier = params.has("killstreak_tier") ? (Number(params.get("killstreak_tier")) || null) : fromText.ksTier;
  const effect = await findEffectByParticleId(quality === TF2_QUALITY.UNUSUAL ? params.get("particle") : null);
  const crate = await resolveCrateAttributes(itemName, name);
  const crateNumberFromUrl = getCrateNumberFromStatsUrl(fullDisplayName);

  return {
    name,
    quality,
    craftable,
    ksTier,
    australium: TF2_AUSTRALIUM_TEXT_RE.test(fullDisplayName),
    festivized: TF2_FESTIVIZED_TEXT_RE.test(fullDisplayName),
    effectId: effect?.id ?? null,
    effectName: effect?.name ?? null,
    crateNumber: crate.crateNumber ?? crateNumberFromUrl,
    isAmbiguousSeries: crate.isAmbiguousSeries,
  };
}

/**
 * @brief Looks up an Unusual effect by its particle id in the bundled effect data.
 * @param particleId The effect's particle id (e.g. "365"), or null.
 * @return {Promise<{id: string, name: (string|null)}|null>} The effect — name null when the id isn't in the bundled data — or null when there's no particle id.
 */
async function findEffectByParticleId(particleId) {
  const id = Number(particleId);
  if (!particleId || !Number.isFinite(id)) return null;

  const effectData = await getEffectsData();
  return { id: effectData[id]?.id ?? String(id), name: effectData[id]?.name ?? null };
}

/**
 * @brief Builds every extra reference link for the popover's item from its parsed attributes.
 * @param itemName The popover title.
 * @param content The popover's ".popover-content" element.
 * @return {Promise<Array<{label: string, href: string}>>} The links that resolved to a URL.
 */
async function buildLinks(itemName, content) {
  const attrs = await parseItemAttributes(itemName, content);
  const { name, quality } = attrs;

  return resolveItemLinks([
    { label: "mannco.store", href: mannCoStoreUrl(name, quality, attrs) },
    { label: "stntrading.eu", href: stnTradingUrl(name, quality, attrs) },
    { label: "skinport.com", href: skinportUrl(name, quality, attrs) },
    { label: "crate.tf", href: crateTfUrl(name, quality, attrs) },
    { label: "loadout.tf", href: loadoutTfUrl(name, quality, attrs) },
    { label: "scrap.tf", href: scrapTfKeysUrl(name, quality, attrs) },
    { label: "quicksell.store", href: quicksellStoreKeysUrl(name, quality, attrs) },
    { label: "cobra.tf", href: cobraTfKeysUrl(name, quality, attrs) },
  ]);
}

function makeLinkBtn({ label, href }) {
  const a = document.createElement("a");
  a.className = "btn btn-default btn-xs";
  a.href = href;
  a.target = "_blank";
  a.rel = "noreferrer";
  a.textContent = label;
  a.style.borderLeft = `3px solid ${LINK_ACCENTS[label] || "#999"}`;
  return a;
}
