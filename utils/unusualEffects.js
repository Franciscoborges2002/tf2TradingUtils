/**
 * Unusual effect lookups built from utils/UnusualIds.js, in the
 * { id: { name, id } } shape findUnusualEffect() and getUnusualEffectId()
 * use. getEffectsData() stays async so existing callers don't change.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import { UnusualIds } from "./UnusualIds.js";

let effectsData = null;

export async function getEffectsData() {
  if (!effectsData) {
    effectsData = Object.fromEntries(
      Object.entries(UnusualIds).map(([name, id]) => [id, { name, id: String(id) }])
    );
  }
  return effectsData;
}

/**
 * Reverse-looks-up an Unusual effect's numeric id from its exact name —
 * shared by any page that already has the precise effect name from its
 * own DOM (scrap.tf's tooltip "Effect: X" line, steamcommunity.com's
 * description panel "★ Unusual Effect: X" line) and just needs the
 * matching id, as opposed to stntrading.eu's own findUnusualEffect(),
 * which has to guess the effect by scanning a whole display name for a
 * substring match.
 * @param {string} effectName
 * @returns {Promise<string|null>}
 */
export async function getUnusualEffectId(effectName) {
  const effectData = await getEffectsData();
  const match = Object.values(effectData).find((e) => e.name.toLowerCase() === effectName.toLowerCase());
  return match?.id ?? null;
}
