/**
 * @TF2TradingUtils - scrapItemsTableLinks
 * Enhances the Scrap.tf itembanking list table (#itembanking-list) by appending
 * quick links for each item to external trading sites.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/scrap.tf/scrapItemsTableLinks
 */

import { backpackStatsUrl, stnTradingUrl, merchantTfUrl, gladiatorTfUrl } from "../../utils/itemLinks.js";
import { resolveCrateAttributes, CRATE_NUMBER_RE } from "../../utils/tf2ItemSchema.js";
import { applyNameCorrections, parseSteamItemName } from "../../utils/tf2ItemName.js";
import { TF2_QUALITY } from "../../utils/constants/tf2Economy.js";
import { TF2_ALWAYS_UNUSUAL_ITEM_NAMES, TF2_LEADING_THE_RE } from "../../utils/constants/tf2ItemNames.js";
import {
  SCRAP_TF_NAME_CORRECTIONS,
  SCRAP_TF_COLLECTORS_RE,
  SCRAP_TF_SECONDARY_SUFFIX_RE,
  SCRAP_TF_NON_CRAFTABLE_NAME_PARTS,
} from "../../utils/constants/scrapTfNames.js";
import { getSettings } from "../../utils/settings.js";

// The item bank table's item-name column (0-based).
const ITEM_NAME_COLUMN = 1;

/**
 * @brief Appends BP/STN/Merchant/Gladiator links under every item name in scrap.tf's item bank table.
 * @return {Promise<void>} Nothing.
 */
export async function scrapItemsTableLinks() {
  const table = document.getElementById("itembanking-list");
  if (!table) return; // the buy page has no item bank table

  const settings = await getSettings();
  const itemRows = [...table.rows].slice(1); // row 0 is the header

  for (const row of itemRows) {
    const cell = row.cells[ITEM_NAME_COLUMN];
    if (!cell) continue;

    const itemName = cell.innerHTML;
    const links = await buildLinks(itemName, settings);
    cell.innerHTML = `${itemName} <br/> ${links.map(({ label, href }) => `<a href="${href}" target="_blank">${label}</a>`).join(" | ")}`;
  }
}

/**
 * @brief Builds the BP/STN/Merchant/Gladiator links for one item bank row.
 * @param itemName The row's item name as scrap.tf shows it.
 * @param settings The extension settings (reads bpTfVersion).
 * @return {Promise<Array<{label: string, href: string}>>} The links that have a URL.
 */
async function buildLinks(itemName, settings) {
  const attrs = await parseItemAttributes(itemName);
  const options = { ...attrs, next: settings.bpTfVersion === "next" };
  const { name, quality } = attrs;

  return [
    { label: "BP", href: backpackStatsUrl(name, quality, options) },
    { label: "STN", href: stnTradingUrl(name, quality, options) },
    { label: "Merchant", href: merchantTfUrl(name, quality, options) },
    { label: "Gladiator", href: gladiatorTfUrl(name, quality, options) },
  ].filter((link) => link.href);
}

/**
 * @brief Parses a scrap.tf item bank name into the bare schema name plus its ItemLinkOptions attributes, after restoring the real TF2 name.
 * @param itemName The row's item name, e.g. "Vintage Bills Hat" or "Mann Co. Supply Crate #34".
 * @return {Promise<{name: string, quality: string, craftable: boolean, festivized: boolean, ksTier: (number|null), australium: boolean, crateNumber: (string|number|null), isAmbiguousSeries: boolean}>} The parsed attributes.
 */
async function parseItemAttributes(itemName) {
  const realName = applyNameCorrections(itemName.trim(), SCRAP_TF_NAME_CORRECTIONS)
    .replace(SCRAP_TF_COLLECTORS_RE, TF2_QUALITY.COLLECTORS)
    .replace(SCRAP_TF_SECONDARY_SUFFIX_RE, "");

  const parsed = parseSteamItemName(realName.replace(CRATE_NUMBER_RE, "").replace(TF2_LEADING_THE_RE, ""));
  const name = parsed.name.replace(TF2_LEADING_THE_RE, "");
  const isAlwaysUnusual = TF2_ALWAYS_UNUSUAL_ITEM_NAMES.includes(name);
  const isBankedNonCraftable = SCRAP_TF_NON_CRAFTABLE_NAME_PARTS.some((part) => name.includes(part));
  const { crateNumber, isAmbiguousSeries } = await resolveCrateAttributes(realName, name);

  return {
    ...parsed,
    name,
    quality: isAlwaysUnusual ? TF2_QUALITY.UNUSUAL : parsed.quality,
    craftable: parsed.craftable && !isBankedNonCraftable,
    crateNumber,
    isAmbiguousSeries,
  };
}
