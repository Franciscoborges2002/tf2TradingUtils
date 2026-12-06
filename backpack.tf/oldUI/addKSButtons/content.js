/**
 * @TF2TradingUtils - addKSButtons
 * backpack.tf old UI — adds buttons to jump to the other killstreak tiers
 * of the same weapon.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/oldUI/addKSButtons
 */

import { KILLSTREAK_WEAPONS_SET } from "../../../utils/constants/killstreakWeapons.js";
import { KS_TIER_COLORS } from "../../../utils/constants/colors.js";
import { TF2_NAME_WORDS } from "../../../utils/constants/tf2ItemNames.js";
import { backpackStatsUrl } from "../../../utils/itemLinks.js";
import { parseSteamItemName } from "../../../utils/tf2ItemName.js";

// backpack.tf's classifieds query param for the killstreak tier filter.
const KS_TIER_PARAM = "killstreak_tier";

/** One button per killstreak tier; `tier` is TF2's own number (0 = no kit). */
const KS_BUTTONS = [
  { label: "No Kit", tier: 0, color: KS_TIER_COLORS.none },
  { label: "Normal KS", tier: 1, color: KS_TIER_COLORS.killstreak },
  { label: "Specialized KS", tier: 2, color: KS_TIER_COLORS.specialized },
  { label: "Professional KS", tier: 3, color: KS_TIER_COLORS.professional },
];

/**
 * @brief Reduces an item name to the bare weapon name KILLSTREAK_WEAPONS_SET is keyed by.
 * @param name Item name, e.g. "Professional Killstreak Festive Australium Rocket Launcher".
 * @return The bare weapon name, e.g. "Rocket Launcher".
 */
function toBaseWeaponName(name) {
  const festivePrefix = `${TF2_NAME_WORDS.FESTIVE} `;
  const { name: parsedName } = parseSteamItemName(name);
  return parsedName.startsWith(festivePrefix) ? parsedName.slice(festivePrefix.length) : parsedName;
}

/**
 * @brief Extracts the bare weapon name shown on a /stats or /classifieds page, for the KILLSTREAK_WEAPONS_SET check.
 * @param url The page URL.
 * @return The bare weapon name, or null when the page has none.
 */
function getBaseWeaponName(url) {
  if (url.pathname.includes("stats")) {
    const parts = url.pathname.split("/");
    const itemSeg = decodeURIComponent(parts[3] || "");
    return toBaseWeaponName(itemSeg);
  }
  if (url.pathname.includes("classifieds")) {
    const item = url.searchParams.get("item");
    return item ? toBaseWeaponName(item) : null;
  }
  return null;
}

/**
 * @brief Adds the killstreak-tier buttons to a weapon's /stats or /classifieds page.
 * @param locationURL The current page URL.
 * @return Nothing.
 */
export function createKSButtons(locationURL) {
  const url = new URL(locationURL);

  // "My Listings" (/classifieds?steamid=...) and "Archived Listings"
  // (/classifieds/archive) list many different items at once — a
  // killstreak-tier filter for a single item doesn't belong there.
  if (url.pathname.includes("classifieds")) {
    const isArchive = url.pathname.includes("/classifieds/archive");
    const isMyListings = url.searchParams.has("steamid");
    if (isArchive || isMyListings) return;
  }

  // Only weapons that have a Killstreak Kit get the buttons.
  const weaponName = getBaseWeaponName(url);
  if (!weaponName || !KILLSTREAK_WEAPONS_SET.has(weaponName)) return;

  if (url.pathname.includes("stats")) {
    createButtonsStats(url);
  } else if (url.pathname.includes("classifieds")) {
    createButtonsClassifieds(url);
  }
}

/**
 * @brief Adds the killstreak-tier buttons to a classic /stats page, each linking to the same item's stats at that tier.
 * @param url The page URL.
 * @return Nothing.
 */
function createButtonsStats(url) {
  const headerControls = document.getElementsByClassName("stats-header-controls");
  const parentHead = headerControls[0];
  const firstDiv = parentHead.querySelector("div"); // Quality div

  // ['', 'stats', Quality, Item, 'Tradable', 'Craftable'|'Non-Craftable', EffectId?]
  const parts = url.pathname.split("/").map(decodeURIComponent);
  const quality = parts[2];
  const item = parseSteamItemName(parts[3] || "", quality);
  const craftable = parts[5] !== TF2_NAME_WORDS.NON_CRAFTABLE;
  const effectId = parts[6];
  const currentTier = item.ksTier ?? 0;

  const divButtons = document.createElement("div");
  divButtons.classList.add("btn-group", "btn-group-sm", "stats-killstreak-list");

  KS_BUTTONS.forEach((button) => {
    const link = document.createElement("a");
    link.type = "button";
    link.textContent = button.label;
    link.classList.add("btn", "btn-variety");
    if (button.tier === currentTier) link.classList.add("active");
    link.style.color = button.color;
    link.href = backpackStatsUrl(item.name, quality, {
      craftable,
      effectId,
      ksTier: button.tier,
      australium: item.australium,
    });
    divButtons.appendChild(link);
  });

  if (firstDiv && firstDiv.nextSibling) {
    parentHead.insertBefore(divButtons, firstDiv.nextSibling);
    parentHead.insertBefore(document.createElement("br"), firstDiv.nextSibling);
  } else {
    parentHead.appendChild(divButtons);
  }
}

/**
 * @brief Adds the killstreak-tier buttons to a /classifieds search, each keeping every filter but the tier.
 * @param url The page URL.
 * @return Nothing.
 */
function createButtonsClassifieds(url) {
  const panelBody = document.querySelector(".panel.panel-main .panel-body");
  if (!panelBody) return;
  if (document.getElementById("ks-tier-nav")) return;

  const currentTier = url.searchParams.get(KS_TIER_PARAM) || "0";

  const navWrap = document.createElement("div");
  navWrap.id = "ks-tier-nav";
  navWrap.classList.add("btn-group", "btn-group-sm");
  navWrap.style.padding = "8px 0px";

  KS_BUTTONS.forEach((button, i) => {
    const link = document.createElement("a");
    link.className = "btn btn-default";
    link.textContent = button.label;
    link.style.color = button.color;

    // Keep all filters, set the tier, and go back to page 1 — the old page may not exist in the new results.
    const params = new URLSearchParams(url.search);
    params.set(KS_TIER_PARAM, String(button.tier));
    params.set("page", "1");
    link.href = url.pathname + "?" + params.toString();

    if (currentTier === String(button.tier)) link.classList.add("active");

    if (i === 0) link.style.borderRadius = "5px 0 0 5px";
    if (i === KS_BUTTONS.length - 1) link.style.borderRadius = "0 5px 5px 0";

    navWrap.appendChild(link);
  });

  const crumbs = panelBody.querySelector("#search-crumbs");
  if (crumbs) {
    crumbs.insertAdjacentElement("afterend", navWrap);
  } else {
    panelBody.prepend(navWrap);
  }
}
