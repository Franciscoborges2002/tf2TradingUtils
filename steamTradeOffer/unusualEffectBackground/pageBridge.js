/**
 * @TF2TradingUtils - unusualEffectBackground pageBridge
 * Runs in the PAGE'S JS context (world: "MAIN") on a trade offer page, so
 * it can read Steam's own item data: each item element's `rgItem` (set by
 * Steam's trade page code), falling back to the inventories in
 * g_rgAppContextData (yours) / g_rgPartnerAppContextData (theirs).
 *
 * Answers `tf2utils_get_item_effects` ({ eventId }) on `eventId` with
 * { effects: [[elementId, effectName], ...] } — one entry per Unusual
 * item element currently in the page (inventory grid or trade slots).
 *
 * Classic (non-module) script declared directly in manifest.json — it
 * can't `import`, so TF2_APPID/TF2_CONTEXTID and the effect-line regex
 * below are manually-synced copies of utils/constants/tf2Economy.js and
 * utils/constants/tf2ItemNames.js (TF2_UNUSUAL_EFFECT_LINE_RE).
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/unusualEffectBackground
 */

// Wrapped in its own scope: every manifest-declared MAIN-world script shares
// one global scope, and pageContext/content.js already declares TF2_APPID.
(() => {
  const TF2_APPID = 440;
  const TF2_CONTEXTID = 2;
  const TF2_UNUSUAL_EFFECT_LINE_RE = /Unusual Effect:\s*(.+)/i;
  // Unusual quality as Steam's item data reports it (name_color / Quality tag) — synced
  // copies of TF2_UNUSUAL_COLOR_RGB (utils/constants/colors.js) and TF2_QUALITY.UNUSUAL.
  const UNUSUAL_NAME_COLOR = "8650AC";
  const UNUSUAL_QUALITY_NAME = "Unusual";

  const ITEM_ELEMENT_ID_PREFIX = `item${TF2_APPID}_${TF2_CONTEXTID}_`;
  const ITEM_ELEMENT_SELECTOR = `.item[id^="${ITEM_ELEMENT_ID_PREFIX}"]`;

  window.addEventListener("tf2utils_get_item_effects", (e) => {
    const eventId = e.detail?.eventId;
    if (typeof eventId !== "string" || !eventId) return;
    window.dispatchEvent(new CustomEvent(eventId, { detail: { effects: collectItemEffects() } }));
  });

  /**
   * @brief Lists the Unusual effect of every Unusual-quality TF2 item element currently in the page.
   * @return {Array<[string, string]>} `[elementId, effectName]` pairs; only Unusual items with an effect are listed.
   */
  function collectItemEffects() {
    const effects = [];
    for (const el of document.querySelectorAll(ITEM_ELEMENT_SELECTOR)) {
      const item = getItemData(el);
      if (!isUnusualQuality(item)) continue; // e.g. a case whose description mentions an effect
      const effectName = findEffectName(item.descriptions);
      if (effectName) effects.push([el.id, effectName]);
    }
    return effects;
  }

  /**
   * @brief Gets an item element's Steam item data.
   * @param el The item element ("item440_2_<assetid>").
   * @return {object|null} The item's data (name_color, tags, descriptions, ...), or null when Steam's data for it isn't loaded.
   */
  function getItemData(el) {
    if (el.rgItem) return el.rgItem;

    const assetid = el.id.slice(ITEM_ELEMENT_ID_PREFIX.length);
    for (const contextData of [window.g_rgAppContextData, window.g_rgPartnerAppContextData]) {
      const item = contextData?.[TF2_APPID]?.rgContexts?.[TF2_CONTEXTID]?.inventory?.rgInventory?.[assetid];
      if (item) return item;
    }
    return null;
  }

  /**
   * @brief Reports whether an item's own quality is Unusual (Strange Unusuals included).
   * @param item The item's Steam data, or null.
   * @return True when its name color or Quality tag is Unusual.
   */
  function isUnusualQuality(item) {
    if (!item) return false;
    if (String(item.name_color ?? "").toUpperCase() === UNUSUAL_NAME_COLOR) return true;
    return Array.isArray(item.tags)
      && item.tags.some((tag) => tag?.category === "Quality" && tag?.name === UNUSUAL_QUALITY_NAME);
  }

  /**
   * @brief Finds the effect name in an item's description lines.
   * @param descriptions The item's `descriptions` array, or null.
   * @return The effect name from its "★ Unusual Effect: <name>" line, or null when there is none.
   */
  function findEffectName(descriptions) {
    if (!Array.isArray(descriptions)) return null;

    for (const line of descriptions) {
      const match = typeof line?.value === "string" ? line.value.match(TF2_UNUSUAL_EFFECT_LINE_RE) : null;
      if (match) return match[1].trim();
    }
    return null;
  }
})();
