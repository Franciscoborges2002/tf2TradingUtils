/**
 * Per-item naming quirks on specific sites, found by testing real URLs.
 * Keyed by the item's base schema name. Add entries as new ones are found.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 *
 * @typedef {object} ItemNameQuirk
 * @property {boolean} [steamMarketNeedsThePrefix] - Steam Market needs "The " — only without a killstreak (e.g. C.A.P.P.E.R)
 * @property {boolean} [steamMarketOmitsNonCraftablePrefix] - Steam Market drops "Non-Craftable " (reward/unlock crates)
 * @property {string} [manncoStoreName] - mannco.store's own short name (e.g. "Capper" for "C.A.P.P.E.R")
 * @property {boolean} [manncoStoreNeedsThePrefix] - same "The" rule as Steam Market, for mannco.store
 * @property {string} [backpackName] - backpack.tf's exact casing (e.g. "Force-a-Nature")
 * @property {boolean} [skinportNeedsThePrefix] - skinport.com needs "the-" only when no quality word leads (e.g. Quäckenbirdt)
 */

/** @type {Record<string, ItemNameQuirk>} */
export const ITEM_NAME_QUIRKS = {
  "C.A.P.P.E.R": {
    steamMarketNeedsThePrefix: true,
    manncoStoreName: "Capper",
    manncoStoreNeedsThePrefix: true,
  },
  "Dead Head": {
    manncoStoreNeedsThePrefix: true,
    steamMarketNeedsThePrefix: true,
  },
  "Quäckenbirdt": {
    manncoStoreNeedsThePrefix: true,
    skinportNeedsThePrefix: true,
  },
  "Festivizer": {
    manncoStoreNeedsThePrefix: true,
    skinportNeedsThePrefix: true,
  },
  "Conscientious Objector": {
    skinportNeedsThePrefix: true,
  },
  "AWPer Hand": {
    skinportNeedsThePrefix: true,
  },
  "Sharp Dresser": {
    skinportNeedsThePrefix: true,
  },
  "Nostromo Napalmer": {
    skinportNeedsThePrefix: true,
  },
  "Maul": {
    skinportNeedsThePrefix: true,
  },
  "Ham Shank": {
    skinportNeedsThePrefix: true,
  },
  "Frying Pan": {
    skinportNeedsThePrefix: true,
  },
  // Keyed by stntrading.eu's own (wrongly-capitalized) casing — see
  // backpackName above.
  "Force-A-Nature": {
    backpackName: "Force-a-Nature",
  },
  "Unlocked Cosmetic Crate Multi-Class": {
    steamMarketOmitsNonCraftablePrefix: true,
  },
};
