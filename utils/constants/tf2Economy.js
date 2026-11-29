/**
 * TF2 economy constants shared across steamTradeOffer scripts — quality/
 * killstreak ids and app/context ids. Currency data (keys/ref/rec/scrap/
 * weapons) lives in utils/tf2Currency.js instead, alongside the math
 * for converting/formatting it — see that file's own header doc.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import { TF2_NAME_WORDS } from "./tf2ItemNames.js";

export const TF2_APPID     = 440;
export const TF2_CONTEXTID = 2;

/** TF2's quality names, e.g. TF2_QUALITY.UNUSUAL -> "Unusual". */
export const TF2_QUALITY = Object.freeze({
  NORMAL: "Normal",
  GENUINE: "Genuine",
  VINTAGE: "Vintage",
  UNUSUAL: "Unusual",
  UNIQUE: "Unique",
  COMMUNITY: "Community",
  VALVE: "Valve",
  SELF_MADE: "Self-Made",
  CUSTOMIZED: "Customized",
  STRANGE: "Strange",
  COMPLETED: "Completed",
  HAUNTED: "Haunted",
  COLLECTORS: "Collector's",
  DECORATED_WEAPON: "Decorated Weapon",
});

/**
 * TF2's quality id per quality name to id
 */
export const TF2_QUALITY_IDS = {
  [TF2_QUALITY.NORMAL]: 0,
  [TF2_QUALITY.GENUINE]: 1,
  [TF2_QUALITY.VINTAGE]: 3,
  [TF2_QUALITY.UNUSUAL]: 5,
  [TF2_QUALITY.UNIQUE]: 6,
  [TF2_QUALITY.COMMUNITY]: 7,
  [TF2_QUALITY.VALVE]: 8,
  [TF2_QUALITY.SELF_MADE]: 9,
  [TF2_QUALITY.CUSTOMIZED]: 10,
  [TF2_QUALITY.STRANGE]: 11,
  [TF2_QUALITY.COMPLETED]: 12,
  [TF2_QUALITY.HAUNTED]: 13,
  [TF2_QUALITY.COLLECTORS]: 14,
  [TF2_QUALITY.DECORATED_WEAPON]: 15,
};

/**
 * War Paint wear tier name to its numeric tier, for pricedb.io/
 * marketplace.tf's sku ("w<N>") — confirmed against a real pricedb.io
 * URL: Field-Tested = 3. The other four follow TF2's own standard wear
 * order (Factory New best, Battle Scarred worst); not each individually
 * confirmed the way Field-Tested is.
 */
export const TF2_WEAR_TIERS = {
  "Factory New": 1,
  "Minimal Wear": 2,
  "Field-Tested": 3,
  "Well-Worn": 4,
  "Battle Scarred": 5,
};

/** Same names as TF2_QUALITY_IDS, as a plain array */
export const TF2_QUALITY_NAMES = Object.keys(TF2_QUALITY_IDS);

/** TF2_QUALITY_IDS inverted: quality id to quality name, e.g. 5 -> "Unusual". */
export const TF2_QUALITY_NAMES_BY_ID = Object.fromEntries(
  Object.entries(TF2_QUALITY_IDS).map(([name, id]) => [id, name])
);

/** TF2's two craftability states, as shown in item names/URLs across every site here. */
export const TF2_CRAFTABILITY = [TF2_NAME_WORDS.CRAFTABLE, TF2_NAME_WORDS.NON_CRAFTABLE];

/**
 * Killstreak sheen name to id
 */
export const TF2_KS_SHEEN_IDS = {
  "Team Shine": 1,
  "Deadly Daffodil": 2,
  "Manndarin": 3,
  "Mean Green": 4,
  "Agonizing Emerald": 5,
  "Villainous Violet": 6,
  "Hot Rod": 7,
};

/**
 * Killstreaker effect name to id
 */
export const TF2_KS_KILLSTREAKER_IDS = {
  "Fire Horns": 2002,
  "Cerebral Discharge": 2003,
  "Tornado": 2004,
  "Flames": 2005,
  "Singularity": 2006,
  "Incinerator": 2007,
  "Hypno-Beam": 2008,
};
