/**
 * @TF2TradingUtils - itemLinks
 * Adds bp.tf stats, loadout.tf, mannco.store, skinport.com,
 * marketplace.tf, crate.tf, gladiator.tf, pricedb.io, liquid.tf, Steam
 * Market and Wiki links to the stntrading.eu item page.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/stntrading.eu/itemLinks
 */

import {
  backpackStatsUrl,
  mannCoStoreUrl,
  marketplaceTfUrl,
  gladiatorTfUrl,
  pricedbUrl,
  liquidTfUrl,
  steamMarketUrl,
  skinportUrl,
  crateTfUrl,
  loadoutTfUrl,
  wikiUrl,
  resolveItemLinks,
} from "../../utils/itemLinks.js";
import { resolveCrateAttributes, CRATE_NUMBER_RE } from "../../utils/tf2ItemSchema.js";
import { getEffectsData } from "../../utils/unusualEffects.js";
import { SITE_BRAND_COLORS } from "../../utils/constants/colors.js";
import { TF2_QUALITY } from "../../utils/constants/tf2Economy.js";
import { TF2_LEADING_THE_RE } from "../../utils/constants/tf2ItemNames.js";
import { parseSteamItemName } from "../../utils/tf2ItemName.js";
import { getSettings } from "../../utils/settings.js";

// A distinct accent color per destination site, so the row reads as a
// set of different places rather than one undifferentiated button mass.
const LINK_ACCENTS = {
  "bp.tf stats": SITE_BRAND_COLORS.backpackTf,
  "mannco.store": SITE_BRAND_COLORS.manncoStore,
  "skinport.com": SITE_BRAND_COLORS.skinport,
  "marketplace.tf": SITE_BRAND_COLORS.marketplaceTf,
  "crate.tf": SITE_BRAND_COLORS.crateTf,
  "gladiator.tf": SITE_BRAND_COLORS.gladiatorTf,
  "pricedb.io": SITE_BRAND_COLORS.pricedb,
  "liquid.tf": SITE_BRAND_COLORS.liquidTf,
  "loadout.tf": SITE_BRAND_COLORS.loadoutTf,
  "Steam Market": SITE_BRAND_COLORS.steam,
  "Wiki": SITE_BRAND_COLORS.wiki,
};

/**
 * @brief Adds the reference-links row for the item shown on an stntrading.eu item page.
 * @return {Promise<void>} Nothing.
 */
export async function addItemLinks() {
  // A mistyped/unknown item renders an ".error-box" page with no <h1>.
  if (document.querySelector(".error-box")) return;

  const itemName = document.querySelector("h1").innerHTML;
  const placeAddLink = document.getElementsByClassName("card-body")[1];
  if (!placeAddLink) return;

  const links = await buildLinks(itemName);

  injectLinkStyles();

  const row = document.createElement("div");
  row.className = "tf2utils-links-row";
  placeAddLink.appendChild(row);

  for (const { label, href } of links) {
    const a = document.createElement("a");
    a.textContent = label;
    a.href = href;
    a.target = "_blank";
    a.classList.add("btn", "btn-secondary", "tf2utils-link-btn");
    a.style.setProperty("--tf2utils-accent", LINK_ACCENTS[label] || "#999");
    row.appendChild(a);
  }
}

/**
 * @brief Builds every reference link for the item from its parsed attributes.
 * @param itemName The page's item name, as shown in its <h1>.
 * @return {Promise<Array<{label: string, href: string}>>} The links that resolved to a URL.
 */
async function buildLinks(itemName) {
  const settings = await getSettings();
  const attrs = await parseItemAttributes(itemName);
  const options = { ...attrs, next: settings.bpTfVersion === "next" };
  const { name, quality } = attrs;

  return resolveItemLinks([
    { label: "bp.tf stats", href: backpackStatsUrl(name, quality, options) },
    { label: "loadout.tf", href: loadoutTfUrl(name, quality, options) },
    { label: "mannco.store", href: mannCoStoreUrl(name, quality, options) },
    { label: "skinport.com", href: skinportUrl(name, quality, options) },
    { label: "marketplace.tf", href: marketplaceTfUrl(name, quality, options) },
    { label: "crate.tf", href: crateTfUrl(name, quality, options) },
    { label: "gladiator.tf", href: gladiatorTfUrl(name, quality, options) },
    { label: "pricedb.io", href: pricedbUrl(name, quality, options) },
    { label: "liquid.tf", href: liquidTfUrl(name, quality, options) },
    { label: "Steam Market", href: steamMarketUrl(name, quality, options) },
    { label: "Wiki", href: settings.showWikiLink ? wikiUrl(name, quality, options) : null },
  ]);
}

/**
 * @brief Injects the links row's stylesheet once per page.
 * @return Nothing.
 */
function injectLinkStyles() {
  const STYLES_ID = "tf2utils-item-links-styles";
  if (document.getElementById(STYLES_ID)) return;

  const style = document.createElement("style");
  style.id = STYLES_ID;
  style.textContent = `
    .tf2utils-links-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
      margin-bottom: 8px;
    }
    .tf2utils-link-btn {
      border-left: 3px solid var(--tf2utils-accent, #999);
      transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
    }
    .tf2utils-link-btn:hover {
      transform: translateY(-1px);
      filter: brightness(1.2);
      box-shadow: 0 3px 10px rgba(0,0,0,0.35);
    }
  `;
  document.head.appendChild(style);
}

/**
 * @brief Finds the Unusual effect an stntrading.eu item name carries — the longest effect name the name starts with, else the longest one it contains.
 * @param name Item name with "Unusual " already stripped, e.g. "Burning Flames Team Captain".
 * @return {Promise<{name: string, id: string}|null>} The matched effect, or null when none matches.
 */
async function findUnusualEffect(name) {
  const effectData = await getEffectsData();
  const lowerName = name.toLowerCase();
  const byLongestName = Object.values(effectData).sort((a, b) => b.name.length - a.name.length);

  return byLongestName.find((effect) => lowerName.startsWith(`${effect.name.toLowerCase()} `))
    ?? byLongestName.find((effect) => lowerName.includes(effect.name.toLowerCase()))
    ?? null;
}

/**
 * @brief Removes an effect name (once, case-insensitively) from an item name.
 * @param name Item name, e.g. "Burning Flames Team Captain".
 * @param effectName Effect name to remove, e.g. "Burning Flames".
 * @return The name without the effect, e.g. "Team Captain".
 */
function stripEffectName(name, effectName) {
  const index = name.toLowerCase().indexOf(effectName.toLowerCase());
  if (index === -1) return name;
  return (name.slice(0, index) + name.slice(index + effectName.length)).replace(/^[-,\s]+/, "").replace(/\s{2,}/g, " ").trim();
}

/**
 * @brief Parses an stntrading.eu item name into the bare schema name plus every ItemLinkOptions attribute.
 * @param itemNameRaw The page's item name, e.g. "Unusual Burning Flames Team Captain" or "Mann Co. Supply Munition Series #91".
 * @return {Promise<{name: string, quality: string, craftable: boolean, ksTier: (number|null), australium: boolean, festivized: boolean, effectId: (string|null), effectName: (string|null), crateNumber: (string|number|null), isAmbiguousSeries: boolean}>} The parsed attributes.
 */
async function parseItemAttributes(itemNameRaw) {
  const rawText = String(itemNameRaw ?? "").trim();
  const parsed = parseSteamItemName(rawText.replace(CRATE_NUMBER_RE, "").replace(TF2_LEADING_THE_RE, ""));

  // stntrading.eu writes the effect right after "Unusual", and "The " can follow the quality word.
  let name = parsed.name.replace(TF2_LEADING_THE_RE, "");
  const effect = parsed.quality === TF2_QUALITY.UNUSUAL ? await findUnusualEffect(name) : null;
  if (effect) name = stripEffectName(name, effect.name);

  const { crateNumber, isAmbiguousSeries } = await resolveCrateAttributes(rawText, name);

  return {
    ...parsed,
    name,
    effectId: effect?.id ?? null,
    effectName: effect?.name ?? null,
    crateNumber,
    isAmbiguousSeries,
  };
}
