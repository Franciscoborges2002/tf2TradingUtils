/**
 * TF2 currency data (keys/ref/rec/scrap/weapons) and the math for
 * converting, combining and formatting amounts of it.
 *
 * All math is in integer scrap (1 ref = 9 scrap, 1 rec = 3). Decimals
 * follow TF2's convention of ".11" per scrap (remainder × 11), so
 * 2 rec shows ".66", not ".67".
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js, or popup.js) — see
 * utils/constants/README.md.
 */

/**
 * Currency metadata keyed by the short key used in { keys, ref, rec, scrap }
 * amounts. scrapValue: worth in scrap (keys have none, priced separately).
 * classid: Steam economy classid (not the schema defindex), used where
 * the trade offers page shows no item names.
 */
export const TF2_CURRENCY = {
  keys: {
    name:       "Mann Co. Supply Crate Key",
    // Matches the name inside a full item display name — backpack.tf
    // oldUI/newUI itemLinks use this to spot a Key and link straight to
    // scrap.tf's keys market page instead (scrap.tf has no per-item page).
    nameRe:     /Mann Co\. Supply Crate Key/i,
    short:      "Keys",
    scrapValue: null,
    iconHash:   "fWFc82js0fmoRAP-qOIPu5THSWqfSmTELLqcUywGkijVjZULUrsm1j-9xgEAaR4uURrwvz0N252yVaDVWrRTno9m4ccG2GNqxlQoZrC2aG9hcVGUWflbX_drrVu5UGki5sAij6tOtQ",
    classid:    "101785959",
    instanceid: "11040578",
  },
  ref: {
    name:       "Refined Metal",
    short:      "Ref",
    scrapValue: 9,
    iconHash:   "fWFc82js0fmoRAP-qOIPu5THSWqfSmTELLqcUywGkijVjZULUrsm1j-9xgEbZQsUYhTkhzJWhsO1Mv6NGucF1Ygzt8ZQijJukFMiMrbhYDEwI1yRVKNfD6xorQ3qW3Jr6546DNPuou9IOVK4p4kWJaA",
    classid:    "2674",
    instanceid: "11040547",
  },
  rec: {
    name:       "Reclaimed Metal",
    short:      "Rec",
    scrapValue: 3,
    iconHash:   "fWFc82js0fmoRAP-qOIPu5THSWqfSmTELLqcUywGkijVjZULUrsm1j-9xgEbZQsUYhTkhzJWhsO0Mv6NGucF1YJlscMEgDdvxVYsMLPkMmFjI1OSUvMHDPBp9lu0CnVluZQxA9Gwp-hIOVK4sMMNWF4",
    classid:    "5564",
    instanceid: "11040547",
  },
  scrap: {
    name:       "Scrap Metal",
    short:      "Scrap",
    scrapValue: 1,
    iconHash:   "fWFc82js0fmoRAP-qOIPu5THSWqfSmTELLqcUywGkijVjZULUrsm1j-9xgEbZQsUYhTkhzJWhsPZAfOeD-VOn4phtsdQ32ZtxFYoN7PkYmVmIgeaUKNaX_Rjpwy8UHMz6pcxAIfnovUWJ1t9nYFqYw",
    classid:    "2675",
    instanceid: "11040547",
  },
};

/** Same data as TF2_CURRENCY, indexed by full Steam item name instead. */
export const TF2_CURRENCY_BY_NAME = Object.fromEntries(
  Object.values(TF2_CURRENCY).map((c) => [c.name, c])
);

/** Same data as TF2_CURRENCY, indexed by Steam economy classid — only the entries with a confirmed classid (see TF2_CURRENCY's own doc comment). */
export const TF2_CURRENCY_BY_CLASSID = Object.fromEntries(
  Object.values(TF2_CURRENCY).filter((c) => c.classid).map((c) => [c.classid, c])
);

/**
 * TF2 weapon names (all classes, each listed once), used by
 * isWeaponCurrency() to spot 0.5-scrap weapons. Best-effort list: new
 * weapons need adding by hand.
 */
export const WEAPONS = [
  // Scout
  "Scattergun", "Force-a-Nature", "Shortstop", "Soda Popper", "Baby Face's Blaster", "Back Scatter",
  "Pistol", "Lugermorph", "Winger", "Pretty Boy's Pocket Pistol", "Flying Guillotine",
  "Mad Milk", "Bonk! Atomic Punch", "Crit-a-Cola",
  "Bat", "Sandman", "Holy Mackerel", "Sun-on-a-Stick", "Fan O'War", "Atomizer", "Wrap Assassin",
  "Boston Basher", "Three-Rune Blade", "Candy Cane", "Batsaber", "Unarmed Combat",

  // Soldier
  "Rocket Launcher", "Direct Hit", "Black Box", "Rocket Jumper", "Liberty Launcher",
  "Cow Mangler 5000", "Original", "Beggar's Bazooka", "Air Strike",
  "Shotgun", "Buff Banner", "Gunboats", "Battalion's Backup", "Concheror", "Righteous Bison",
  "Reserve Shooter", "Mantreads", "Panic Attack",
  "Shovel", "Equalizer", "Pain Train", "Half-Zatoichi", "Market Gardener", "Disciplinary Action",
  "Escape Plan",

  // Pyro
  "Flame Thrower", "Backburner", "Degreaser", "Phlogistinator", "Rainblower", "Dragon's Fury",
  "Flare Gun", "Detonator", "Manmelter", "Scorch Shot", "Thermal Thruster", "Gas Passer",
  "Fire Axe", "Axtinguisher", "Homewrecker", "Powerjack", "Back Scratcher",
  "Sharpened Volcano Fragment", "Postal Pummeler", "Third Degree", "Lollichop",
  "Neon Annihilator", "Hot Hand", "Maul",

  // Demoman
  "Grenade Launcher", "Loch-n-Load", "Loose Cannon", "Iron Bomber", "Ali Baba's Wee Booties",
  "B.A.S.E Jumper",
  "Stickybomb Launcher", "Scottish Resistance", "Chargin' Targe", "Splendid Screen", "Tide Turner",
  "Quickiebomb Launcher",
  "Bottle", "Eyelander", "Scotsman's Skullcutter", "Ullapool Caber", "Claidheamh Mòr",
  "Persian Persuader", "Nessie's Nine Iron",

  // Heavy
  "Minigun", "Natascha", "Brass Beast", "Huo-Long Heater", "Tomislav",
  "Family Business",
  "Fists", "Killing Gloves of Boxing", "Gloves of Running Urgently", "Warrior's Spirit",
  "Fists of Steel", "Eviction Notice", "Apoco-Fists", "Holiday Punch",
  "Sandvich", "Dalokohs Bar", "Buffalo Steak Sandvich", "Second Banana",

  // Engineer
  "Frontier Justice", "Widowmaker", "Pomson 6000", "Rescue Ranger",
  "Wrangler",
  "Wrench", "Gunslinger", "Southern Hospitality", "Jag", "Eureka Effect",

  // Medic
  "Syringe Gun", "Blutsauger", "Crusader's Crossbow", "Overdose",
  "Medi Gun", "Kritzkrieg", "Quick-Fix", "Vaccinator",
  "Bonesaw", "Ubersaw", "Vita-Saw", "Amputator", "Solemn Vow",

  // Sniper
  "Sniper Rifle", "Bazaar Bargain", "Machina", "Hitman's Heatmaker", "Sydney Sleeper",
  "Fortified Compound",
  "SMG", "Cleaner's Carbine", "Jarate", "Darwin's Danger Shield", "Razorback", "Cozy Camper",
  "Kukri", "Tribalman's Shiv", "Bushwacka", "Shahanshah",

  // Spy
  "Revolver", "Ambassador", "L'Etranger", "Enforcer", "Diamondback", "Big Kill",
  "Knife", "Your Eternal Reward", "Conniver's Kunai", "Big Earner", "Spy-cicle", "Black Rose",
  "Sapper", "Red-Tape Recorder",
  "Invis Watch", "Cloak and Dagger", "Dead Ringer", "Enthusiast's Timepiece",
];

/**
 * Converts {ref, rec, scrap} denomination counts into one total scrap
 * integer. Keys aren't included — they have no fixed scrap value (see
 * TF2_CURRENCY.keys.scrapValue), priced separately by whoever calls this.
 * @param {{ref?: number, rec?: number, scrap?: number}} [counts]
 * @returns {number}
 */
export function toScrap({ ref = 0, rec = 0, scrap = 0 } = {}) {
  return ref * TF2_CURRENCY.ref.scrapValue + rec * TF2_CURRENCY.rec.scrapValue + scrap * TF2_CURRENCY.scrap.scrapValue;
}

/**
 * Converts a total scrap integer back into exact {ref, rec, scrap}
 * denomination counts — no fractional scrap, no decimal rounding at all.
 * @param {number} totalScrap
 * @returns {{ref: number, rec: number, scrap: number}}
 */
export function fromScrap(totalScrap) {
  const ref = Math.floor(totalScrap / 9);
  const remainder = totalScrap - ref * 9;
  const rec = Math.floor(remainder / 3);
  const scrap = remainder % 3;
  return { ref, rec, scrap };
}

/**
 * Formats a total scrap integer as TF2's own decimal-refined display —
 * see this file's own header doc for why this isn't just
 * `(totalScrap / 9).toFixed(2)`.
 * @param {number} totalScrap
 * @returns {string} e.g. "1.66"
 */
export function formatRefined(totalScrap) {
  const ref = Math.floor(totalScrap / 9);
  const remainder = totalScrap - ref * 9;
  const decimal = String(remainder * 11).padStart(2, "0");
  return `${ref}.${decimal}`;
}

/**
 * Parses a decimal-refined number (e.g. 1.66, or the text "1.66") into
 * a total scrap integer — the inverse of formatRefined(). Input that
 * doesn't land exactly on the TF2 currency grid (e.g. a mistyped
 * "1.67") snaps to the nearest real scrap value.
 * @param {number|string} refinedValue
 * @returns {number}
 */
export function parseRefined(refinedValue) {
  const value = Number(refinedValue);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * TF2_CURRENCY.ref.scrapValue);
}

/**
 * Multiplies a per-unit decimal-refined price by a quantity, staying in
 * integer scrap space throughout — e.g. for a "quantity × price/unit"
 * bulk total — so the result lands exactly on the TF2 currency grid
 * instead of drifting from repeated float multiplication on the
 * decimal price itself.
 * @param {number|string} pricePerUnitRefined
 * @param {number} quantity
 * @returns {number} total scrap
 */
export function multiplyRefined(pricePerUnitRefined, quantity) {
  const qty = Math.max(0, Math.trunc(Number(quantity) || 0));
  return parseRefined(pricePerUnitRefined) * qty;
}

/**
 * Weapons (craft-fodder items used as sub-scrap currency) are worth
 * exactly half a scrap — 2 weapons = 1 scrap — so they can't be
 * represented as a `scrapValue` the way keys/ref/rec/scrap are (that'd
 * make scrap itself no longer the smallest integer unit everything
 * above is built on). The four functions below instead work in
 * "half-scrap" units (1 ref = 18, 1 rec = 6, 1 scrap = 2, 1 weapon = 1),
 * built on top of toScrap()/fromScrap() above rather than duplicating
 * their math — every existing caller that doesn't care about weapons
 * keeps using the plain scrap-based functions untouched.
 */

/**
 * Converts {ref, rec, scrap, weapons} denomination counts into one
 * total half-scrap integer.
 * @param {{ref?: number, rec?: number, scrap?: number, weapons?: number}} [counts]
 * @returns {number}
 */
export function toHalfScrap({ ref = 0, rec = 0, scrap = 0, weapons = 0 } = {}) {
  return toScrap({ ref, rec, scrap }) * 2 + weapons;
}

/**
 * Converts a total half-scrap integer back into exact {ref, rec, scrap,
 * weapons} denomination counts — `weapons` is always 0 or 1, any full
 * pair already having been folded into an extra scrap.
 * @param {number} totalHalfScrap
 * @returns {{ref: number, rec: number, scrap: number, weapons: number}}
 */
export function fromHalfScrap(totalHalfScrap) {
  const weapons = totalHalfScrap % 2;
  return { ...fromScrap(Math.floor(totalHalfScrap / 2)), weapons };
}

/**
 * Formats a total half-scrap integer as TF2's own decimal-refined
 * display, weapons included — each weapon is worth exactly ".05" (half
 * of a scrap's ".11", rounded down, matching the community convention),
 * so e.g. 1 scrap + 1 weapon is "0.16", not "0.165".
 * @param {number} totalHalfScrap
 * @returns {string} e.g. "0.16"
 */
export function formatRefinedWithWeapons(totalHalfScrap) {
  const ref = Math.floor(totalHalfScrap / 18);
  const remainder = totalHalfScrap - ref * 18;
  const scrap = Math.floor(remainder / 2);
  const weapons = remainder % 2;
  const decimal = String(scrap * 11 + weapons * 5).padStart(2, "0");
  return `${ref}.${decimal}`;
}

// Not every weapon actually trades at exactly 0.5 scrap (promotional/
// rare ones are worth far more) — WEAPONS has no way to tell those
// apart from an ordinary one by name alone, so treating every match as
// worth 0.5 scrap is a deliberate "good enough for now" approximation,
// not a guarantee.
const WEAPON_CURRENCY_NAMES = new Set(WEAPONS);

/**
 * Whether an item name is a plain weapon worth 0.5 scrap. Exact name
 * only (any quality or Non-Craftable prefix means it isn't), but a
 * leading "The " is ignored.
 * @param {string} name
 * @returns {boolean}
 */
export function isWeaponCurrency(name) {
  const normalized = String(name || "").trim().replace(/^The\s+/, "");
  return WEAPON_CURRENCY_NAMES.has(normalized);
}
