/**
 * Shared builders for external TF2 item-info URLs. Every item builder
 * takes `(name, quality, options)`: `name` is the bare schema name, and
 * `options` is the item's parsed ItemLinkOptions. Builders return null
 * (or resolve to null) when there's no usable link.
 *
 * Only usable from files loaded as ES modules — see utils/constants/README.md.
 *
 * @typedef {object} ItemLinkOptions
 * @property {boolean} [craftable=true] - false for a Non-Craftable item
 * @property {string} [marketName] - Steam's exact market listing name, when the page knows it
 * @property {string|number} [effectId] - Unusual effect (particle) id
 * @property {string} [effectName] - Unusual effect name; implies quality "Unusual" when `quality` is omitted
 * @property {number} [ksTier] - killstreak tier: 1 Killstreak, 2 Specialized, 3 Professional
 * @property {boolean} [festivized=false]
 * @property {boolean} [australium=false]
 * @property {string|number} [crateNumber] - crate/case series number
 * @property {boolean} [isAmbiguousSeries] - the crate's name spans several series (isAmbiguousCrateName())
 * @property {number} [ksSheen] - killstreak sheen id (TF2_KS_SHEEN_IDS)
 * @property {number} [ksKillstreaker] - killstreaker effect id (TF2_KS_KILLSTREAKER_IDS)
 * @property {string} [skin] - War Paint texture name
 * @property {string} [condition] - War Paint wear tier
 * @property {number} [paintkitId] - War Paint paintkit id
 * @property {boolean} [next=false] - use next.backpack.tf instead of backpack.tf
 * @property {string} [npc="spy"] - TF2 class loadout.tf renders the item on
 */

import { TF2_APPID, TF2_QUALITY, TF2_QUALITY_IDS, TF2_WEAR_TIERS } from "./constants/tf2Economy.js";
import { ITEM_NAME_QUIRKS } from "./constants/itemNameQuirks.js";
import { resolveDefindex, CRATE_NUMBER_RE, IS_CRATE_CASE_RE } from "./tf2ItemSchema.js";
import { ksPrefixFor } from "./tf2ItemName.js";
import { TF2_CURRENCY } from "./tf2Currency.js";
import {
  TF2_NAME_WORDS,
  TF2_NON_CRAFTABLE_PREFIX_RE,
  TF2_UNUSUAL_PREFIX_RE,
  TF2_FESTIVIZED_TEXT_RE,
  TF2_KILLSTREAK_TEXT_RE,
  TF2_AUSTRALIUM_TEXT_RE,
  TF2_TAUNT_PREFIX_RE,
  TF2_LEADING_THE_RE,
  TF2_KEY_WORD_RE,
} from "./constants/tf2ItemNames.js";
import {
  UNUSUAL_STYLE,
  LOADOUT_TF_DEFAULT_NPC,
  LOADOUT_TF_PROFILE_NAME,
  LIQUID_TF_BASE62_ALPHABET,
  STN_TRADING_HOME_URL,
} from "./constants/itemLinkFormats.js";

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * @brief Splits a builder's raw input into the bare base name plus the qualifiers resolved from the options and any text baked into `name`.
 * @param name Item name; a leading "Non-Craftable "/"Unusual "/effect name and a trailing "#N"/"Series #N" are stripped.
 * @param quality Quality name, or null/undefined.
 * @param options The caller's ItemLinkOptions.
 * @return {{baseName: string, quality: (string|undefined), craftable: boolean, crateNumber: (string|number|undefined), crateSuffix: string, effectName: (string|undefined)}|null} The normalized item, or null when `name` is empty or not a string.
 * @throws {TypeError} When `quality` isn't a string/null/undefined, or `options` isn't an object.
 */
function normalizeItemInput(name, quality, options) {
  if (quality != null && typeof quality !== "string") {
    throw new TypeError(`quality must be a string, got: ${typeof quality}`);
  }
  if (options === null || typeof options !== "object") {
    throw new TypeError(`options must be an object, got: ${options === null ? "null" : typeof options}`);
  }
  if (typeof name !== "string") return null;

  let baseName = name.trim();
  if (!baseName) return null;

  const crateMatch = baseName.match(CRATE_NUMBER_RE);
  const crateSuffix = crateMatch ? baseName.slice(crateMatch.index) : "";
  if (crateMatch) baseName = baseName.slice(0, crateMatch.index).trim();

  const isNonCraftableText = TF2_NON_CRAFTABLE_PREFIX_RE.test(baseName);
  if (isNonCraftableText) baseName = baseName.replace(TF2_NON_CRAFTABLE_PREFIX_RE, "");

  const effectName = typeof options.effectName === "string" && options.effectName.trim()
    ? options.effectName.trim()
    : undefined;

  let resolvedQuality = quality ?? undefined;
  if ((resolvedQuality == null || resolvedQuality === TF2_QUALITY.UNUSUAL) && TF2_UNUSUAL_PREFIX_RE.test(baseName)) {
    baseName = baseName.replace(TF2_UNUSUAL_PREFIX_RE, "");
    resolvedQuality = TF2_QUALITY.UNUSUAL;
  }
  if (resolvedQuality == null && effectName) resolvedQuality = TF2_QUALITY.UNUSUAL;

  const isUnusual = resolvedQuality === TF2_QUALITY.UNUSUAL;
  if (isUnusual && effectName && baseName.toLowerCase().startsWith(`${effectName.toLowerCase()} `)) {
    baseName = baseName.slice(effectName.length).trim();
  }

  return {
    baseName,
    quality: resolvedQuality,
    craftable: options.craftable !== false && !isNonCraftableText,
    crateNumber: options.crateNumber ?? (crateMatch ? crateMatch[1] : undefined),
    crateSuffix,
    effectName: isUnusual ? effectName : undefined,
  };
}

/**
 * @brief Builds the text for a name's quality slot, following one destination's Unusual style.
 * @param baseName The normalized base name; a quality word already in it isn't repeated.
 * @param quality Quality name, or undefined.
 * @param effectName Unusual effect name, or undefined.
 * @param unusualStyle One of UNUSUAL_STYLE's values.
 * @return The quality-slot text, or "" when nothing belongs there.
 * @throws {RangeError} When `unusualStyle` isn't one of UNUSUAL_STYLE's values.
 */
function composeQualityText(baseName, quality, effectName, unusualStyle) {
  if (!quality || quality === TF2_QUALITY.UNIQUE) return "";
  if (quality !== TF2_QUALITY.UNUSUAL) {
    return baseName.startsWith(`${quality} `) ? "" : quality;
  }

  switch (unusualStyle) {
    case UNUSUAL_STYLE.QUALITY_WORD:
      return TF2_QUALITY.UNUSUAL;
    case UNUSUAL_STYLE.EFFECT_ONLY:
      return effectName ?? "";
    case UNUSUAL_STYLE.EFFECT_THEN_WORD:
      return effectName ? `${effectName} ${TF2_QUALITY.UNUSUAL}` : TF2_QUALITY.UNUSUAL;
    case UNUSUAL_STYLE.WORD_THEN_EFFECT:
      return effectName ? `${TF2_QUALITY.UNUSUAL} ${effectName}` : TF2_QUALITY.UNUSUAL;
    case UNUSUAL_STYLE.OMITTED:
      return "";
    default:
      throw new RangeError(`unknown Unusual style: ${unusualStyle}`);
  }
}

/**
 * @brief Lists the Festivized/killstreak-tier/Australium words that go between the quality slot and the base name, skipping any already in the name.
 * @param baseName The normalized base name.
 * @param options The caller's ItemLinkOptions (reads festivized, ksTier, australium).
 * @param include Which of the three words the destination uses; each defaults to true.
 * @return The words to insert, in Steam's order; empty when none apply.
 */
function composeModifierWords(baseName, options, { festivized = true, killstreak = true, australium = true } = {}) {
  const words = [];
  if (festivized && options.festivized && !TF2_FESTIVIZED_TEXT_RE.test(baseName)) words.push(TF2_NAME_WORDS.FESTIVIZED);

  const ksText = ksPrefixFor(options.ksTier).trim();
  if (killstreak && ksText && !TF2_KILLSTREAK_TEXT_RE.test(baseName)) words.push(ksText);

  if (australium && options.australium && !TF2_AUSTRALIUM_TEXT_RE.test(baseName)) words.push(TF2_NAME_WORDS.AUSTRALIUM);
  return words;
}

/**
 * @brief Reports whether an item has a killstreak tier, from its options or its name text.
 * @param baseName The normalized base name.
 * @param options The caller's ItemLinkOptions (reads ksTier).
 * @return True when the item has any killstreak tier.
 */
function hasKillstreakTier(baseName, options) {
  return Boolean(ksPrefixFor(options.ksTier)) || TF2_KILLSTREAK_TEXT_RE.test(baseName);
}

/**
 * @brief Joins non-empty name parts with single spaces.
 * @param parts Name parts; empty strings are skipped.
 * @return The joined name.
 */
function joinNameParts(parts) {
  return parts.filter(Boolean).join(" ");
}

/**
 * @brief Prepends "The " to a name unless it already starts with it.
 * @param name The name to prefix.
 * @return The name with exactly one leading "The ".
 */
function addThePrefix(name) {
  return TF2_LEADING_THE_RE.test(name) ? name : `${TF2_NAME_WORDS.THE} ${name}`;
}

/**
 * @brief Decides whether a site that normally drops a crate's series number keeps it for this item.
 * @param crateNumber The resolved crate number, or undefined.
 * @param options The caller's ItemLinkOptions (reads isAmbiguousSeries, crateNumber).
 * @return True when the series number belongs in the URL.
 */
function shouldKeepSeriesNumber(crateNumber, options) {
  if (crateNumber == null) return false;
  if (typeof options.isAmbiguousSeries === "boolean") return options.isAmbiguousSeries;
  return options.crateNumber != null;
}

/**
 * @brief Reports whether an item name is a crate or case (keys excluded).
 * @param baseName The normalized base name.
 * @return True for a crate/case name, e.g. "Mann Co. Supply Crate"; false for "Mann Co. Supply Crate Key".
 */
function isCrateOrCase(baseName) {
  return IS_CRATE_CASE_RE.test(baseName) && !TF2_KEY_WORD_RE.test(baseName);
}

/**
 * @brief Percent-encodes one classic backpack.tf path segment, "(" and ")" included.
 * @param value The raw segment text.
 * @return The encoded segment.
 */
function encodeBpTfSegment(value) {
  return encodeURIComponent(value).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"));
}

/**
 * @brief Applies ITEM_NAME_QUIRKS' backpack.tf casing fix, keeping a "Festive " prefix in front.
 * @param baseName The normalized base name.
 * @return The name as backpack.tf spells it.
 */
function applyBackpackNameQuirk(baseName) {
  const festivePrefix = baseName.startsWith(`${TF2_NAME_WORDS.FESTIVE} `) ? `${TF2_NAME_WORDS.FESTIVE} ` : "";
  const bareName = baseName.slice(festivePrefix.length);
  return festivePrefix + (ITEM_NAME_QUIRKS[bareName]?.backpackName ?? bareName);
}

/**
 * @brief Slugifies text: lowercase, every run of non-alphanumerics to one "-", edges trimmed.
 * @param text The text to slugify.
 * @return The slug.
 */
function slugifyAlphanumeric(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * @brief Encodes a non-negative integer in liquid.tf's base62 alphabet.
 * @param value Non-negative integer to encode.
 * @return The base62 digits, most significant first, no padding.
 * @throws {RangeError} When `value` isn't a non-negative integer.
 */
function encodeLiquidTfBase62(value) {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`liquid.tf base62 needs a non-negative integer, got: ${value}`);
  }
  if (value === 0) return LIQUID_TF_BASE62_ALPHABET[0];

  let digits = "";
  for (let remaining = value; remaining > 0; remaining = Math.floor(remaining / LIQUID_TF_BASE62_ALPHABET.length)) {
    digits = LIQUID_TF_BASE62_ALPHABET[remaining % LIQUID_TF_BASE62_ALPHABET.length] + digits;
  }
  return digits;
}

/**
 * @brief Builds the TF2 sku parts — [defindex, qualityId, ...modifiers] — shared by marketplace.tf and pricedb.io.
 * @param defindex The item's resolved defindex.
 * @param quality Quality name, or undefined for Unique.
 * @param attrs Sku attributes: craftable, ksTier, australium, festivized, effectId, crateNumber, skin, condition, paintkitId.
 * @return The sku parts, e.g. [30091, 5, "u13"].
 */
function buildTf2Sku(defindex, quality, { craftable, ksTier, australium, festivized, effectId, crateNumber, skin, condition, paintkitId }) {
  const qualityId = skin
    ? TF2_QUALITY_IDS[TF2_QUALITY.DECORATED_WEAPON]
    : (TF2_QUALITY_IDS[quality] ?? TF2_QUALITY_IDS[TF2_QUALITY.UNIQUE]);
  const sku = [defindex, qualityId];

  if (!craftable) sku.push("uncraftable");
  if (australium) sku.push("australium");
  if (ksTier) sku.push(`kt-${ksTier}`);
  if (festivized) sku.push("festive");
  if (effectId != null) sku.push(`u${effectId}`);
  if (crateNumber != null) sku.push(`c${crateNumber}`);
  if (condition && TF2_WEAR_TIERS[condition]) sku.push(`w${TF2_WEAR_TIERS[condition]}`);
  if (paintkitId != null) sku.push(`pk${paintkitId}`);

  return sku;
}

/**
 * @brief Normalizes an item and resolves its sku parts.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options The caller's ItemLinkOptions.
 * @return {Promise<Array<string|number>|null>} The sku parts, or null when the name is empty or not in the schema.
 */
async function resolveTf2Sku(name, quality, options) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const defindex = await resolveDefindex(input.baseName, input.crateNumber);
  if (defindex == null) return null;

  return buildTf2Sku(defindex, input.quality, {
    craftable: input.craftable,
    ksTier: options.ksTier,
    australium: Boolean(options.australium),
    festivized: Boolean(options.festivized),
    effectId: options.effectId ?? undefined,
    crateNumber: input.crateNumber,
    skin: options.skin,
    condition: options.condition,
    paintkitId: options.paintkitId ?? undefined,
  });
}

// ---------------------------------------------------------------------------
// Item builders — all `(name, quality, options)`
// ---------------------------------------------------------------------------

/**
 * @brief Builds the Steam Community Market listing URL for an item.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options ItemLinkOptions — reads marketName (used as-is when given), craftable, festivized, ksTier, australium.
 * @return The listing URL, or null when `name` is empty.
 * @example steamMarketUrl("Mann Co. Supply Munition", "Unique", { marketName: "Mann Co. Supply Munition #103" })
 *   -> https://steamcommunity.com/market/listings/440/Mann%20Co.%20Supply%20Munition%20%23103
 * @example steamMarketUrl("Team Captain", "Unusual", { effectName: "Burning Flames" })
 *   -> https://steamcommunity.com/market/listings/440/Unusual%20Team%20Captain
 * @example steamMarketUrl("Rocket Launcher", "Strange", { ksTier: 3, australium: true })
 *   -> https://steamcommunity.com/market/listings/440/Strange%20Professional%20Killstreak%20Australium%20Rocket%20Launcher
 */
export function steamMarketUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const marketName = typeof options.marketName === "string" ? options.marketName.trim() : "";
  const fullName = marketName || composeSteamMarketName(input, options);

  return `https://steamcommunity.com/market/listings/${TF2_APPID}/${encodeURIComponent(fullName)}`;
}

/**
 * @brief Composes Steam's market listing name for an item from its normalized input and options.
 * @param input The normalizeItemInput() result.
 * @param options The caller's ItemLinkOptions (reads craftable, festivized, ksTier, australium).
 * @return The listing name, e.g. "Non-Craftable Strange Festivized Professional Killstreak Australium Rocket Launcher".
 */
function composeSteamMarketName(input, options) {
  const quirk = ITEM_NAME_QUIRKS[input.baseName];
  const displayBase = quirk?.steamMarketNeedsThePrefix && !hasKillstreakTier(input.baseName, options)
    ? addThePrefix(input.baseName)
    : input.baseName;
  const craftWord = input.craftable || quirk?.steamMarketOmitsNonCraftablePrefix ? "" : TF2_NAME_WORDS.NON_CRAFTABLE;

  return joinNameParts([
    craftWord,
    composeQualityText(input.baseName, input.quality, input.effectName, UNUSUAL_STYLE.QUALITY_WORD),
    ...composeModifierWords(input.baseName, options),
    displayBase,
  ]) + input.crateSuffix;
}

/**
 * @brief Builds the TF2 Wiki article URL for an item.
 * @param name Bare item name.
 * @param quality Accepted for signature consistency, not applied.
 * @param options ItemLinkOptions — no fields are read.
 * @return The article URL, or null when `name` is empty.
 * @example wikiUrl("Rocket Launcher", "Strange")
 *   -> https://wiki.teamfortress.com/wiki/Rocket%20Launcher
 */
export function wikiUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  return `https://wiki.teamfortress.com/wiki/${encodeURIComponent(input.baseName)}`;
}

/**
 * @brief Builds the backpack.tf (or next.backpack.tf) stats page URL for an item.
 * @param name Bare item name.
 * @param quality Quality name; defaults to "Unique".
 * @param options ItemLinkOptions — reads craftable, effectId, crateNumber, ksTier, australium, skin, condition, next.
 * @return The stats URL, or null when `name` is empty.
 * @example backpackStatsUrl("Medi Gun", "Unusual", { effectId: 702, skin: "Flower Power", condition: "Field-Tested" })
 *   -> https://backpack.tf/stats/Unusual/Flower%20Power%20%7C%20Medi%20Gun%20%28Field-Tested%29/Tradable/Craftable/702
 * @example backpackStatsUrl("Bone-Chilling Bonanza Case", "Unique", { crateNumber: 142, next: true })
 *   -> https://next.backpack.tf/stats?item=Bone-Chilling%20Bonanza%20Case&quality=Unique&priceindex=142
 */
export function backpackStatsUrl(name, quality = TF2_QUALITY.UNIQUE, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const { ksTier, australium, skin, condition, next = false } = options;
  const resolvedQuality = input.quality ?? TF2_QUALITY.UNIQUE;
  const priceIndex = options.effectId ?? input.crateNumber;
  const baseName = input.baseName.replace(TF2_FESTIVIZED_TEXT_RE, "");

  if (next) {
    const nextQuality = skin ? TF2_QUALITY.DECORATED_WEAPON : resolvedQuality;
    let url = `https://next.backpack.tf/stats?item=${encodeURIComponent(baseName)}&quality=${encodeURIComponent(nextQuality)}`;
    if (!input.craftable) url += "&craftable=false";
    if (ksTier) url += `&killstreakTier=${ksTier}`;
    if (australium) url += "&australium=1";
    if (skin) url += `&texture=${encodeURIComponent(skin)}`;
    if (condition) url += `&wearTier=${encodeURIComponent(condition)}`;
    if (priceIndex != null) url += `&priceindex=${priceIndex}`;
    return url;
  }

  const classicBase = applyBackpackNameQuirk(baseName);
  const withModifiers = joinNameParts([
    ...composeModifierWords(classicBase, options, { festivized: false }),
    classicBase,
  ]);
  const fullName = skin ? `${skin} | ${withModifiers}${condition ? ` (${condition})` : ""}` : withModifiers;
  const craftSegment = input.craftable ? TF2_NAME_WORDS.CRAFTABLE : TF2_NAME_WORDS.NON_CRAFTABLE;

  let url = `https://backpack.tf/stats/${encodeBpTfSegment(resolvedQuality)}/${encodeBpTfSegment(fullName)}/Tradable/${craftSegment}`;
  if (priceIndex != null) url += `/${priceIndex}`;
  return url;
}

/**
 * @brief Builds the backpack.tf (or next.backpack.tf) classifieds search URL for an item.
 * @param name Bare item name.
 * @param quality Quality name; defaults to "Unique".
 * @param options ItemLinkOptions — reads craftable, australium, ksTier, ksSheen, ksKillstreaker, effectId, next.
 * @return The classifieds search URL, or null when `name` is empty.
 * @example backpackClassifiedsUrl("Ambassador", "Strange", { australium: true, ksTier: 3, ksSheen: 3, ksKillstreaker: 2003 })
 *   -> https://backpack.tf/classifieds?item=Ambassador&quality=11&tradable=1&craftable=1&australium=1&killstreak_tier=3&sheen=3&killstreaker=2003
 * @example backpackClassifiedsUrl("Team Captain", "Unusual", { effectId: 13 })
 *   -> https://backpack.tf/classifieds?item=Team%20Captain&quality=5&tradable=1&craftable=1&killstreak_tier=0&particle=13
 */
export function backpackClassifiedsUrl(name, quality = TF2_QUALITY.UNIQUE, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const { australium, ksTier = 0, ksSheen, ksKillstreaker, effectId, next = false } = options;
  const qualityId = TF2_QUALITY_IDS[input.quality] ?? TF2_QUALITY_IDS[TF2_QUALITY.UNIQUE];

  const base = next ? "https://next.backpack.tf/classifieds" : "https://backpack.tf/classifieds";
  const itemParam = next ? "itemName" : "item";
  const ksParam = next ? "killstreakTier" : "killstreak_tier";
  const craftParam = input.craftable ? 1 : -1;

  let url = `${base}?${itemParam}=${encodeURIComponent(input.baseName)}&quality=${qualityId}&tradable=1&craftable=${craftParam}`;
  if (australium != null) url += `&australium=${australium ? 1 : -1}`;
  url += `&${ksParam}=${ksTier ?? 0}`;
  if (ksSheen != null) url += `&sheen=${ksSheen}`;
  if (ksKillstreaker != null) url += `&killstreaker=${ksKillstreaker}`;
  if (input.quality === TF2_QUALITY.UNUSUAL && effectId != null) url += `&particle=${effectId}`;
  return url;
}

/**
 * @brief Builds the stntrading.eu item page URL for an item.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options ItemLinkOptions — reads craftable, effectName, australium, crateNumber, isAmbiguousSeries.
 * @return The item page URL — stntrading.eu's home page for Collector's quality, which it doesn't list — or null when `name` is empty.
 * @example stnTradingUrl("Team Captain", "Unusual", { effectName: "Burning Flames" })
 *   -> https://stntrading.eu/item/tf2/Unusual+Burning+Flames+Team+Captain
 * @example stnTradingUrl("Mann Co. Supply Munition", "Unique", { crateNumber: 91, isAmbiguousSeries: true })
 *   -> https://stntrading.eu/item/tf2/Mann+Co.+Supply+Munition+Series+%2391
 */
export function stnTradingUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;
  if (input.quality === TF2_QUALITY.COLLECTORS) return STN_TRADING_HOME_URL;

  let workingName = joinNameParts([
    composeQualityText(input.baseName, input.quality, input.effectName, UNUSUAL_STYLE.WORD_THEN_EFFECT),
    ...composeModifierWords(input.baseName, options, { festivized: false, killstreak: false }),
    input.baseName,
  ]);
  if (options.isAmbiguousSeries && input.crateNumber != null) {
    workingName += ` Series #${input.crateNumber}`;
  }

  const encoded = workingName
    .replace(/:/g, "%3A")
    .replace(/'/g, "%27")
    .replace(/#/g, "%23")
    .replace(/ /g, "+");
  const prefix = input.craftable ? "" : `${TF2_NAME_WORDS.NON_CRAFTABLE}+`;
  return `https://stntrading.eu/item/tf2/${prefix}${encoded}`;
}

/**
 * @brief Builds the mannco.store item page URL for an item.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options ItemLinkOptions — reads craftable, effectName, festivized, ksTier, australium, crateNumber, isAmbiguousSeries.
 * @return The item page URL, or null when `name` is empty.
 * @example mannCoStoreUrl("Defiant Spartan", "Unusual", { effectName: "Bonzo The All-Gnawing" })
 *   -> https://mannco.store/item/440-bonzo-the-all-gnawing-unusual-defiant-spartan
 * @example mannCoStoreUrl("Salvaged Mann Co. Supply Crate", "Unique", { crateNumber: 30, isAmbiguousSeries: true })
 *   -> https://mannco.store/item/440-salvaged-mann-co-supply-crate-series-30
 */
export function mannCoStoreUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const quirk = ITEM_NAME_QUIRKS[input.baseName];
  const shortName = quirk?.manncoStoreName ?? input.baseName;
  const displayBase = quirk?.manncoStoreNeedsThePrefix && !hasKillstreakTier(input.baseName, options)
    ? addThePrefix(shortName)
    : shortName;

  const fullName = joinNameParts([
    input.craftable ? "" : TF2_NAME_WORDS.UNCRAFTABLE,
    composeQualityText(input.baseName, input.quality, input.effectName, UNUSUAL_STYLE.EFFECT_THEN_WORD),
    ...composeModifierWords(input.baseName, options),
    displayBase,
  ]);
  const slug = fullName
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['!.:]/g, "")
    .replace(/[()]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");
  const seriesSuffix = shouldKeepSeriesNumber(input.crateNumber, options) ? `-series-${input.crateNumber}` : "";
  return `https://mannco.store/item/${TF2_APPID}-${slug}${seriesSuffix}`;
}

/**
 * @brief Builds the skinport.com item page URL for an item.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options ItemLinkOptions — reads craftable, effectName, festivized, ksTier, australium, crateNumber, isAmbiguousSeries.
 * @return The item page URL, or null when `name` is empty.
 * @example skinportUrl("Cool Capuchon", "Unusual", { effectName: "Fireflies" })
 *   -> https://skinport.com/tf2/item/unusual-cool-capuchon+fireflies
 * @example skinportUrl("Quäckenbirdt", "Unique", { craftable: false })
 *   -> https://skinport.com/tf2/item/the-qu-ckenbirdt+uncraftable
 */
export function skinportUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const qualityText = composeQualityText(input.baseName, input.quality, input.effectName, UNUSUAL_STYLE.QUALITY_WORD);
  const modifierWords = composeModifierWords(input.baseName, options);
  const needsThe = ITEM_NAME_QUIRKS[input.baseName]?.skinportNeedsThePrefix && !qualityText && modifierWords.length === 0;
  const displayBase = needsThe ? addThePrefix(input.baseName) : input.baseName;

  const slug = slugifyAlphanumeric(joinNameParts([qualityText, ...modifierWords, displayBase]));
  const effectSuffix = input.effectName ? `+${slugifyAlphanumeric(input.effectName)}` : "";
  const seriesSuffix = shouldKeepSeriesNumber(input.crateNumber, options) ? `-series-${input.crateNumber}` : "";
  const craftSuffix = input.craftable ? "" : "+uncraftable";
  return `https://skinport.com/tf2/item/${slug}${effectSuffix}${seriesSuffix}${craftSuffix}`;
}

/**
 * @brief Builds the merchant.tf trade-page (search) URL for an item.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options ItemLinkOptions — reads craftable, effectName, festivized, ksTier, australium, crateNumber.
 * @return The trade-page URL, or null when `name` is empty.
 * @example merchantTfUrl("Festivizer", "Unique", { craftable: false })
 *   -> https://merchant.tf/trade/non-craftable-festivizer
 * @example merchantTfUrl("End of the Line Community Crate", "Unique", { crateNumber: 87 })
 *   -> https://merchant.tf/trade/end-of-the-line-community-crate-series-87
 */
export function merchantTfUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const fullName = joinNameParts([
    input.craftable ? "" : TF2_NAME_WORDS.NON_CRAFTABLE,
    composeQualityText(input.baseName, input.quality, input.effectName, UNUSUAL_STYLE.EFFECT_ONLY),
    ...composeModifierWords(input.baseName, options),
    input.baseName,
  ]);
  const slug = fullName
    .toLowerCase()
    .replace(/['.!:]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  const seriesSuffix = input.crateNumber != null ? `-series-${input.crateNumber}` : "";
  return `https://merchant.tf/trade/${slug}${seriesSuffix}`;
}

/**
 * @brief Builds the gladiator.tf sales search URL for an item.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options ItemLinkOptions — reads craftable, effectName, festivized, ksTier, australium, crateNumber.
 * @return The sales search URL, or null when `name` is empty.
 * @example gladiatorTfUrl("Black Box", "Strange", { festivized: true, australium: true })
 *   -> https://gladiator.tf/sales?item=Strange%20Festivized%20Australium%20Black%20Box
 * @example gladiatorTfUrl("Mann Co. Supply Crate", "Unique", { crateNumber: 34 })
 *   -> https://gladiator.tf/sales?item=Mann%20Co.%20Supply%20Crate%20%2334
 */
export function gladiatorTfUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const fullName = joinNameParts([
    input.craftable ? "" : TF2_NAME_WORDS.NON_CRAFTABLE,
    composeQualityText(input.baseName, input.quality, input.effectName, UNUSUAL_STYLE.EFFECT_ONLY),
    ...composeModifierWords(input.baseName, options),
    input.baseName,
  ]);
  const withSeries = input.crateNumber != null ? `${fullName} #${input.crateNumber}` : fullName;
  return `https://gladiator.tf/sales?item=${encodeURIComponent(withSeries)}`;
}

/**
 * @brief Builds the marketplace.tf item page URL for an item, keyed by its sku.
 * @param name Bare item name (the schema's item_name).
 * @param quality Quality name; defaults to "Unique".
 * @param options ItemLinkOptions — reads craftable, ksTier, australium, festivized, effectId, crateNumber, skin, condition, paintkitId.
 * @return {Promise<string|null>} The item page URL, or null when `name` is empty or not in the schema.
 * @example marketplaceTfUrl("Burning Bandana", "Unusual", { effectId: 13 })
 *   -> https://marketplace.tf/items/tf2/30091;5;u13
 * @example marketplaceTfUrl("Bone-Chilling Bonanza Case", "Unique", { crateNumber: 142 })
 *   -> https://marketplace.tf/items/tf2/5952;6;c142
 */
export async function marketplaceTfUrl(name, quality = TF2_QUALITY.UNIQUE, options = {}) {
  const sku = await resolveTf2Sku(name, quality, options);
  if (!sku) return null;

  return `https://marketplace.tf/items/tf2/${sku.join(";")}`;
}

/**
 * @brief Builds the pricedb.io item page URL for an item, keyed by its sku.
 * @param name Bare item name (the schema's item_name).
 * @param quality Quality name; defaults to "Unique".
 * @param options ItemLinkOptions — reads craftable, ksTier, australium, festivized, effectId, crateNumber, skin, condition, paintkitId.
 * @return {Promise<string|null>} The item page URL, or null when `name` is empty or not in the schema.
 * @example pricedbUrl("Burning Bandana", "Unusual", { effectId: 13 })
 *   -> https://pricedb.io/item/30091%3B5%3Bu13
 * @example pricedbUrl("Ambassador", "Strange", { australium: true })
 *   -> https://pricedb.io/item/61%3B11%3Baustralium
 */
export async function pricedbUrl(name, quality = TF2_QUALITY.UNIQUE, options = {}) {
  const sku = await resolveTf2Sku(name, quality, options);
  if (!sku) return null;

  return `https://pricedb.io/item/${encodeURIComponent(sku.join(";"))}`;
}

/**
 * @brief Builds the liquid.tf item listing URL for an item.
 * @param name Bare item name (the schema's item_name, "Taunt: " included for taunts).
 * @param quality Quality name; defaults to "Unique".
 * @param options ItemLinkOptions — reads craftable, ksTier, australium, effectId, effectName, crateNumber, isAmbiguousSeries.
 * @return {Promise<string|null>} The listing URL, or null when `name` is empty or not in the schema.
 * @throws {RangeError} When the defindex, effect id or crate number isn't a non-negative integer.
 * @example liquidTfUrl("Scotsman's Stove Pipe", "Unusual", { effectId: 46, effectName: "It's a Secret to Everybody" })
 *   -> https://liquid.tf/listing/its-a-secret-to-everybody-scotsmans-stove-pipe-1w-5-uk
 * @example liquidTfUrl("Sharp Dresser", "Genuine", { ksTier: 3 })
 *   -> https://liquid.tf/listing/genuine-professional-killstreak-sharp-dresser-AI-1-kt-3
 */
export async function liquidTfUrl(name, quality = TF2_QUALITY.UNIQUE, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input) return null;

  const defindex = await resolveDefindex(input.baseName, input.crateNumber);
  if (defindex == null) return null;

  const { ksTier, australium, effectId } = options;
  const qualityId = TF2_QUALITY_IDS[input.quality] ?? TF2_QUALITY_IDS[TF2_QUALITY.UNIQUE];

  let slugName = TF2_TAUNT_PREFIX_RE.test(input.baseName)
    ? input.baseName.replace(TF2_TAUNT_PREFIX_RE, "").replace(TF2_LEADING_THE_RE, "")
    : input.baseName;
  if (input.crateNumber != null && options.isAmbiguousSeries) slugName += ` Series #${input.crateNumber}`;

  const fullDisplayName = joinNameParts([
    input.craftable ? "" : TF2_NAME_WORDS.NON_CRAFTABLE,
    composeQualityText(input.baseName, input.quality, input.effectName, UNUSUAL_STYLE.EFFECT_ONLY),
    ...composeModifierWords(input.baseName, options, { festivized: false }),
    slugName,
  ]);
  const slug = slugifyAlphanumeric(fullDisplayName.replace(/'/g, ""));

  const parts = [slug, encodeLiquidTfBase62(Number(defindex)), encodeLiquidTfBase62(qualityId)];
  if (!input.craftable) parts.push("uncraftable");
  if (australium) parts.push("australium");
  if (ksTier) parts.push(`kt-${ksTier}`);
  if (effectId != null) parts.push(`u${encodeLiquidTfBase62(Number(effectId))}`);
  if (input.crateNumber != null) parts.push(`c${encodeLiquidTfBase62(Number(input.crateNumber))}`);

  return `https://liquid.tf/listing/${parts.join("-")}`;
}

/**
 * @brief Builds the crate.tf item page URL for a crate or case.
 * @param name Bare crate/case name (the schema's item_name).
 * @param quality Accepted for signature consistency, ignored.
 * @param options ItemLinkOptions — reads crateNumber, craftable.
 * @return {Promise<string|null>} The item page URL, or null when `name` is empty, isn't a crate/case, isn't in the schema, or has neither a crate number nor a Non-Craftable variant.
 * @example crateTfUrl("End of the Line Community Crate", undefined, { crateNumber: 87 })
 *   -> https://crate.tf/item/5774-6-c87
 * @example crateTfUrl("Unlocked Cosmetic Crate Multi-Class", undefined, { craftable: false })
 *   -> https://crate.tf/item/5860-6-uncraftable
 */
export async function crateTfUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input || !isCrateOrCase(input.baseName)) return null;

  const defindex = await resolveDefindex(input.baseName, input.crateNumber);
  if (defindex == null) return null;

  const uniqueId = TF2_QUALITY_IDS[TF2_QUALITY.UNIQUE];
  if (input.crateNumber != null) return `https://crate.tf/item/${defindex}-${uniqueId}-c${input.crateNumber}`;
  if (!input.craftable) return `https://crate.tf/item/${defindex}-${uniqueId}-uncraftable`;
  return null;
}

/**
 * @brief Builds the loadout.tf character preview URL showing an Unusual's effect on the item.
 * @param name Bare item name (the schema's item_name).
 * @param quality Quality name; anything but "Unusual" gets no link.
 * @param options ItemLinkOptions — reads effectId, npc.
 * @return {Promise<string|null>} The preview URL, or null when the item isn't an Unusual, has no numeric effect id, or isn't in the schema.
 * @example loadoutTfUrl("Team Captain", "Unusual", { effectId: 13 })
 *   -> https://loadout.tf/@jsonloadout/%7B%22name%22:%22tf2tu%22,%22characters%22:[%7B%22npc%22:%22spy%22,%22items%22:[%7B%22id%22:%22378%22%7D],%22effects%22:[%7B%22id%22:13%7D]%7D]%7D
 */
export async function loadoutTfUrl(name, quality, options = {}) {
  const input = normalizeItemInput(name, quality, options);
  if (!input || input.quality !== TF2_QUALITY.UNUSUAL) return null;

  const effectId = Number(options.effectId);
  if (options.effectId == null || !Number.isFinite(effectId)) return null;

  const defindex = await resolveDefindex(input.baseName);
  if (defindex == null) return null;

  const payload = {
    name: LOADOUT_TF_PROFILE_NAME,
    characters: [{
      npc: options.npc ?? LOADOUT_TF_DEFAULT_NPC,
      items: [{ id: String(defindex) }],
      effects: [{ id: effectId }],
    }],
  };
  const encoded = JSON.stringify(payload).replace(/[{}"]/g, (ch) => ({ "{": "%7B", "}": "%7D", "\"": "%22" }[ch]));
  return `https://loadout.tf/@jsonloadout/${encoded}`;
}

/**
 * @brief Builds the scrap.tf keys market URL — the site has no per-item page, so only keys get a link.
 * @param name Bare item name.
 * @param quality Accepted for signature consistency, ignored.
 * @param options ItemLinkOptions — no fields are read.
 * @return The keys market URL for a Mann Co. Supply Crate Key, else null.
 * @example scrapTfKeysUrl("Mann Co. Supply Crate Key", "Unique")
 *   -> https://scrap.tf/keys
 */
export function scrapTfKeysUrl(name, quality, options = {}) {
  return buildKeysMarketUrl("https://scrap.tf/keys", name, quality, options);
}

/**
 * @brief Builds the quicksell.store keys market URL — the site has no per-item page, so only keys get a link.
 * @param name Bare item name.
 * @param quality Accepted for signature consistency, ignored.
 * @param options ItemLinkOptions — no fields are read.
 * @return The keys market URL for a Mann Co. Supply Crate Key, else null.
 * @example quicksellStoreKeysUrl("Mann Co. Supply Crate Key", "Unique")
 *   -> https://quicksell.store/keys
 */
export function quicksellStoreKeysUrl(name, quality, options = {}) {
  return buildKeysMarketUrl("https://quicksell.store/keys", name, quality, options);
}

/**
 * @brief Builds the cobra.tf keys market URL — the site has no per-item page, so only keys get a link.
 * @param name Bare item name.
 * @param quality Accepted for signature consistency, ignored.
 * @param options ItemLinkOptions — no fields are read.
 * @return The keys market URL for a Mann Co. Supply Crate Key, else null.
 * @example cobraTfKeysUrl("Mann Co. Supply Crate Key", "Unique")
 *   -> https://cobra.tf/keys
 */
export function cobraTfKeysUrl(name, quality, options = {}) {
  return buildKeysMarketUrl("https://cobra.tf/keys", name, quality, options);
}

/**
 * @brief Returns a site's keys market URL when the item is a Mann Co. Supply Crate Key.
 * @param keysPageUrl The site's keys market page.
 * @param name Bare item name.
 * @param quality Quality name.
 * @param options The caller's ItemLinkOptions.
 * @return `keysPageUrl` for a key, else null.
 */
function buildKeysMarketUrl(keysPageUrl, name, quality, options) {
  const input = normalizeItemInput(name, quality, options);
  return input && TF2_CURRENCY.keys.nameRe.test(input.baseName) ? keysPageUrl : null;
}

/**
 * @brief Resolves link entries whose hrefs may be promises, keeping only the ones with a URL and logging any that failed.
 * @param entries Link entries `{label, href}`; `href` is a URL, null, or a Promise of either.
 * @return {Promise<Array<{label: string, href: string}>>} The entries that have a URL, in their original order.
 * @throws {TypeError} When `entries` isn't an array.
 * @example await resolveItemLinks([{ label: "Wiki", href: "https://wiki.teamfortress.com/wiki/Earbuds" }, { label: "crate.tf", href: Promise.resolve(null) }])
 *   -> [{ label: "Wiki", href: "https://wiki.teamfortress.com/wiki/Earbuds" }]
 */
export async function resolveItemLinks(entries) {
  if (!Array.isArray(entries)) throw new TypeError("entries must be an array");

  const settled = await Promise.allSettled(entries.map((entry) => entry.href));
  return entries.flatMap((entry, index) => {
    const result = settled[index];
    if (result.status === "rejected") {
      console.warn(`[TF2Utils] ${entry.label} link failed:`, result.reason);
      return [];
    }
    return result.value ? [{ label: entry.label, href: result.value }] : [];
  });
}

// ---------------------------------------------------------------------------
// Exceptions to the `(name, quality, options)` shape
// ---------------------------------------------------------------------------

/**
 * @brief Builds the backpack.tf Classifieds "sell" listing draft URL for one owned item.
 * @param assetId The item's Steam asset id.
 * @return The sell-draft URL, or null when `assetId` is missing or empty.
 * @example backpackSellUrl("15234567890")
 *   -> https://backpack.tf/classifieds/sell/15234567890
 */
export function backpackSellUrl(assetId) {
  if (assetId == null || String(assetId).trim() === "") return null;
  return `https://backpack.tf/classifieds/sell/${assetId}`;
}

/**
 * @brief Builds the backpack.tf (or next.backpack.tf) history page URL for one item.
 * @param assetId The item's Steam asset id.
 * @param options Reads `next` (default false).
 * @return The history URL, or null when `assetId` is missing or empty.
 * @example backpackHistoryUrl("15234567890")
 *   -> https://backpack.tf/item/15234567890
 * @example backpackHistoryUrl("15234567890", { next: true })
 *   -> https://next.backpack.tf/item/15234567890
 */
export function backpackHistoryUrl(assetId, options = {}) {
  if (assetId == null || String(assetId).trim() === "") return null;
  const { next = false } = options ?? {};
  return `https://${next ? "next." : ""}backpack.tf/item/${assetId}`;
}

/** posts.tf's search results page. */
export const POSTS_TF_SEARCH_RESULTS_URL = "https://posts.tf/posts/search/results";

/**
 * @brief Builds the posts.tf search request body for a set of items.
 * @param userItems Items on the user's side, each `{defindex, quality}` (quality as its numeric id).
 * @param opts Reads `partnerItems` (default []), `description` (default ""), `matchAllItems` (default false).
 * @return The request body `{userItems, partnerItems, description, matchAllItems}`.
 * @throws {TypeError} When `userItems` or `opts.partnerItems` isn't an array.
 * @example postsTfSearchPayload([{ defindex: 378, quality: 5 }])
 *   -> { userItems: [{ defindex: 378, quality: 5 }], partnerItems: [], description: "", matchAllItems: false }
 */
export function postsTfSearchPayload(userItems, { partnerItems = [], description = "", matchAllItems = false } = {}) {
  if (!Array.isArray(userItems)) throw new TypeError("userItems must be an array");
  if (!Array.isArray(partnerItems)) throw new TypeError("partnerItems must be an array");
  return { userItems, partnerItems, description, matchAllItems };
}
