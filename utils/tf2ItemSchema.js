/**
 * TF2 item schema data + lookups: name <-> defindex, and crate/case
 * series numbers — split out of utils/itemLinks.js, which now only
 * builds URLs from an already-resolved defindex/crate-number, not the
 * data those come from.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

/**
 * Matches a crate/case's trailing series/case number — sometimes with
 * a "Series " word first (base supply crates, e.g. "Mann Co. Supply
 * Crate Series #34" — "Series" isn't part of the schema name either,
 * unlike themed cosmetic cases, e.g. "Bone-Chilling Bonanza Case #142",
 * whose "Case" IS part of the name and stays). Shared by every site
 * here that needs to strip the number off before the usual name parse
 * and re-attach it wherever that destination site wants it.
 */
export const CRATE_NUMBER_RE = /\s+(?:Series\s+)?#(\d+)\s*$/i;

/**
 * Quick check whether a name looks like a crate/case (Crate, Case,
 * Munition, Cooler, Reel), to skip the crate-number lookups for
 * everything else.
 */
export const IS_CRATE_CASE_RE = /\b(?:Crate|Case|Munition|Cooler|Reel)\b/i;

// name (schema item_name) -> defindex, from the bundled
// utils/data/tf2ItemDefindexes.json (from schema.autobot.tf). When a
// name has several (e.g. stock Knife 4 vs tradable 194), the tradable
// Unique one was kept.
let defindexSchemaPromise = null;
function loadDefindexSchema() {
  if (!defindexSchemaPromise) {
    defindexSchemaPromise = fetch(
      chrome.runtime.getURL("utils/data/tf2ItemDefindexes.json")
    ).then((res) => res.json());
  }
  return defindexSchemaPromise;
}

/** Looks up an item's defindex from the bundled schema (see loadDefindexSchema above). Returns null if not found. */
export async function getItemDefindex(name) {
  const schema = await loadDefindexSchema();
  return schema[name] ?? null;
}

/**
 * Resolves a defindex, checking "<name> #<N>" entries first for crates
 * whose series have different defindexes (e.g. Munition #91 5802, #90
 * 5781). A multi-series name with no entry for that series returns
 * null instead of guessing.
 */
export async function resolveDefindex(name, crateNumber) {
  const schema = await loadDefindexSchema();
  if (crateNumber != null) {
    const seriesDefindex = schema[`${name} #${crateNumber}`];
    if (seriesDefindex != null) return seriesDefindex;

    const seriesNumbers = await loadCrateSeriesNumbers();
    if ((seriesNumbers[name]?.length ?? 0) > 1) return null;
  }
  return schema[name] ?? null;
}

// defindex -> name, built once by inverting the bundled name -> defindex
// schema above. Where more than one name shares a defindex (the same
// "stock vs. tradable" ambiguity noted on loadDefindexSchema), whichever
// name is encountered first wins — same convention as that lookup.
let nameByDefindexPromise = null;
function loadNameByDefindex() {
  if (!nameByDefindexPromise) {
    nameByDefindexPromise = loadDefindexSchema().then((schema) => {
      const reverse = {};
      for (const [name, defindex] of Object.entries(schema)) {
        if (!(defindex in reverse)) reverse[defindex] = name;
      }
      return reverse;
    });
  }
  return nameByDefindexPromise;
}

/**
 * Looks up an item's name from its defindex (the reverse of
 * getItemDefindex()), for pages that show a defindex but no name.
 *
 * @param {string|number} defindex
 * @returns {Promise<string|null>}
 */
export async function getItemNameByDefindex(defindex) {
  const reverse = await loadNameByDefindex();
  return reverse[defindex] ?? null;
}

// Crate/case name -> every series number that name has ever been used
// for (utils/data/tf2CrateSeriesNumbers.json). Most crate types
// (themed cases, coolers, etc.) got a unique name per series, so map
// to a single-entry array — but several, most notably the base "Mann
// Co. Supply Crate", reused one name across dozens of different
// series, so those map to many.
let crateSeriesPromise = null;
function loadCrateSeriesNumbers() {
  if (!crateSeriesPromise) {
    crateSeriesPromise = fetch(
      chrome.runtime.getURL("utils/data/tf2CrateSeriesNumbers.json")
    ).then((res) => res.json());
  }
  return crateSeriesPromise;
}

/**
 * Looks up a crate/case's series number, for pages that don't show it.
 * Only for names with exactly one series; others return null.
 *
 * @param {string} name - bare crate/case name (no quality/Non-Craftable prefix, no "#N"/"Series #N" suffix)
 * @returns {Promise<number|null>}
 */
export async function getKnownCrateNumber(name) {
  const table = await loadCrateSeriesNumbers();
  const numbers = table[name];
  return numbers?.length === 1 ? numbers[0] : null;
}

/**
 * Whether a crate/case name spans several series (mannco.store and
 * skinport.com keep the series number in the slug only for these).
 * The page's "Series #N" wording isn't a reliable signal for this.
 *
 * @param {string} name - bare crate/case name (no quality/Non-Craftable prefix, no "#N"/"Series #N" suffix)
 * @returns {Promise<boolean>}
 */
export async function isAmbiguousCrateName(name) {
  const table = await loadCrateSeriesNumbers();
  return (table[name]?.length ?? 0) > 1;
}

/**
 * Resolves the crate number + ambiguity flag mannco.store/skinport.com/
 * stntrading.eu need, for callers that would otherwise each match
 * CRATE_NUMBER_RE and await isAmbiguousCrateName() themselves.
 *
 * @param {string} rawText - full name as shown, suffix included
 * @param {string} bareName - bare schema name, matching tf2ItemDefindexes.json's keys
 * @returns {Promise<{crateNumber: string|null, isAmbiguous: boolean}>}
 */
export async function resolveCrateSeries(rawText, bareName) {
  const match = String(rawText || "").match(CRATE_NUMBER_RE);
  if (!match) return { crateNumber: null, isAmbiguous: false };

  return { crateNumber: match[1], isAmbiguous: await isAmbiguousCrateName(bareName) };
}

/**
 * @brief Resolves a crate/case's series number and whether its name spans several series — the number from the shown text first, the bundled table as fallback.
 * @param rawText Full name as shown, "#N"/"Series #N" suffix included or not.
 * @param bareName Bare schema name, matching tf2ItemDefindexes.json's keys.
 * @return {Promise<{crateNumber: (string|number|null), isAmbiguousSeries: boolean}>} The crate attributes; `{crateNumber: null, isAmbiguousSeries: false}` for anything that isn't a crate/case.
 */
export async function resolveCrateAttributes(rawText, bareName) {
  if (typeof bareName !== "string" || !IS_CRATE_CASE_RE.test(bareName) || /\bkey\b/i.test(bareName)) {
    return { crateNumber: null, isAmbiguousSeries: false };
  }

  const match = String(rawText ?? "").match(CRATE_NUMBER_RE);
  const crateNumber = match ? match[1] : await getKnownCrateNumber(bareName);
  return { crateNumber: crateNumber ?? null, isAmbiguousSeries: await isAmbiguousCrateName(bareName) };
}
