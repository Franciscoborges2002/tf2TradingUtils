/*
@TF2TradingUtils
Description:
Adds bp.tf stats, bp.tf History, stntrading.eu, mannco.store and
marketplace.tf links to the item action menu (the "..." button per
item) on the Steam trade offer page (classic UI, /tradeoffer/*).
Wiki and View-in-inventory/View-in-Community-Market are already there
natively, so those aren't duplicated.

That menu is a single DOM element Steam reuses for whichever item's
action menu was last opened (its links just get their href swapped
each time) rather than a fresh one per item — so this watches those
hrefs for changes instead of trying to catch a new element being
created.

It also conveniently already carries everything needed: the asset id,
from "View in inventory"'s "...#440_2_<assetId>" fragment, and the
item's real market_hash_name, from "View in Community Market"'s own
URL — no need to ask pageContext/content.js for anything here (unlike
the rest of this page, this one native menu already exposes it all).

"View in inventory" — not "View in Community Market" — is what
identifies which item's menu is currently open: currency items
(Scrap/Reclaimed/Refined Metal) aren't listed on Steam Market at all,
so that link doesn't exist for them, and keying off it exclusively
meant metal just silently showed whichever marketable item's menu had
been open last. For those, the name instead comes from the Wiki
link's "itemredirect.php?id=<defindex>" — reverse-looked-up against
the bundled schema via getItemNameByDefindex().

Steam's own "View in Community Market" link's href is never %-encoded
(spaces are literal, not %20 — same story as the "View in Community
Market" href stntrading.eu's own itemLinks script has to guard against
elsewhere). That's harmless for most names, but for a crate's "Series
#N"/"#N" suffix, the raw "#" gets read by the browser as the start of
a URL fragment, silently truncating the link and sending the user
somewhere else entirely. Rather than trying to fix Steam's own broken
link, this adds a second, correctly-encoded Market link — but only for
names that actually contain "#", so it doesn't duplicate the native
one for every other item.

Link:
https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/itemLinks
*/

import { SITE_BRAND_COLORS } from "../../utils/constants/colors.js";
import { TF2_APPID, TF2_CONTEXTID } from "../../utils/constants/tf2Economy.js";
import {
  backpackStatsUrl,
  backpackHistoryUrl,
  stnTradingUrl,
  mannCoStoreUrl,
  marketplaceTfUrl,
  steamMarketUrl,
  skinportUrl,
  crateTfUrl,
  resolveItemLinks,
} from "../../utils/itemLinks.js";
import {
  resolveCrateAttributes,
  CRATE_NUMBER_RE,
  getItemNameByDefindex,
} from "../../utils/tf2ItemSchema.js";
import { parseSteamItemName } from "../../utils/tf2ItemName.js";
import { getSettings } from "../../utils/settings.js";

const LINK_ACCENTS = {
  "bp.tf stats": SITE_BRAND_COLORS.backpackTf,
  "bp.tf history": SITE_BRAND_COLORS.backpackTf,
  "stntrading.eu": SITE_BRAND_COLORS.stnTrading,
  "mannco.store": SITE_BRAND_COLORS.manncoStore,
  "skinport.com": SITE_BRAND_COLORS.skinport,
  "marketplace.tf": SITE_BRAND_COLORS.marketplaceTf,
  "crate.tf": SITE_BRAND_COLORS.crateTf,
  "Steam Market": SITE_BRAND_COLORS.steam,
};

const GROUP_ID = "tf2utils-trade-action-links";

export function addItemLinks() {
  const observer = new MutationObserver(() => processActionMenu());
  observer.observe(document.body, {
    attributes: true, attributeFilter: ["href"], childList: true, subtree: true,
  });
}

let lastAssetId = null;

// Steam doesn't reliably reuse one single menu element — it appears to
// leave old (hidden) copies behind rather than removing them, so more
// than one element can share these ids at once. getElementById() only
// ever returns the *first* match (the oldest), which silently points
// at a stale, no-longer-visible copy — querySelectorAll() + the *last*
// match is what actually tracks the one currently open.
function getLatestMenuRefs() {
  const itemActionsEls = document.querySelectorAll('[id="trade_action_popup_itemactions"]');
  const inventoryLinks = document.querySelectorAll('[id="trade_action_viewininventory"]');
  const marketLinks = document.querySelectorAll('[id="trade_action_viewinmarket"]');
  const staticActionsEls = document.querySelectorAll('[id="trade_action_popup_staticactions"]');
  if (!inventoryLinks.length || !staticActionsEls.length) return null;

  // The Wiki link lives inside itemActions, not its own id — scoped to
  // the same (latest) instance as everything else, rather than a
  // page-wide query that could match a stale copy's Wiki link instead.
  const itemActions = itemActionsEls[itemActionsEls.length - 1] || null;
  const wikiLink = itemActions?.querySelector('a[href*="itemredirect.php"]') || null;

  return {
    viewInventoryLink: inventoryLinks[inventoryLinks.length - 1],
    viewMarketLink: marketLinks[marketLinks.length - 1] || null,
    wikiLink,
    staticActions: staticActionsEls[staticActionsEls.length - 1],
  };
}

function removeInjectedGroups() {
  document.querySelectorAll(`[id="${GROUP_ID}"]`).forEach((el) => el.remove());
}

function getAssetId(viewInventoryLink) {
  const match = (viewInventoryLink.getAttribute("href") || "").match(
    new RegExp(`#${TF2_APPID}_${TF2_CONTEXTID}_(\\d+)$`)
  );
  return match ? match[1] : null;
}

/**
 * @brief Resolves the open menu's item name — its market_hash_name from the Market link, else (currency) the schema name from the Wiki link's defindex.
 * @param viewMarketLink The menu's "View in Community Market" link, or null.
 * @param wikiLink The menu's Wiki link, or null.
 * @return {Promise<{itemName: string, marketName: (string|null)}|null>} The name, plus the market_hash_name when there is one; null when neither link identifies the item.
 */
async function resolveItemName(viewMarketLink, wikiLink) {
  const marketHref = viewMarketLink?.getAttribute("href") || "";
  if (marketHref) {
    const marketName = decodeURIComponent(marketHref.split("/").pop() || "");
    return marketName ? { itemName: marketName, marketName } : null;
  }

  const defindexMatch = (wikiLink?.getAttribute("href") || "").match(/[?&]id=(\d+)/);
  if (!defindexMatch) return null;
  const schemaName = await getItemNameByDefindex(defindexMatch[1]);
  return schemaName ? { itemName: schemaName, marketName: null } : null;
}

function processActionMenu() {
  const refs = getLatestMenuRefs();
  if (!refs) return;
  const { viewInventoryLink, viewMarketLink, wikiLink, staticActions } = refs;

  const assetId = getAssetId(viewInventoryLink);
  if (!assetId) return;

  // Rebuild whenever the item changed OR our group is simply gone —
  // Steam appears to rebuild this menu's content on every open, even
  // for the same item, which wipes out anything we'd previously
  // appended. Relying on "did the item change" alone would then skip
  // re-adding it since, from that check's perspective, nothing changed.
  const groupStillThere = document.querySelectorAll(`[id="${GROUP_ID}"]`).length > 0;
  if (assetId === lastAssetId && groupStillThere) return;
  lastAssetId = assetId;

  removeInjectedGroups();

  resolveItemName(viewMarketLink, wikiLink)
    .then((resolved) => (resolved ? buildLinks(resolved.itemName, resolved.marketName, assetId) : []))
    .then((links) => {
      if (!links.length) return;

      // Re-check against whatever's actually latest right now, not the
      // node references captured when this run started — Steam may
      // have opened a different item's menu (a new instance, not just
      // a href swap on the same nodes) while resolving the name/links.
      const latest = getLatestMenuRefs();
      if (!latest || getAssetId(latest.viewInventoryLink) !== assetId) return;

      removeInjectedGroups();
      const group = document.createElement("div");
      group.id = GROUP_ID;
      links.forEach((link) => group.appendChild(makeLinkBtn(link)));
      latest.staticActions.insertAdjacentElement("afterend", group);
    })
    .catch((err) => console.warn("[TF2Utils] tradeOffer itemLinks failed:", err));
}

function makeLinkBtn({ label, href }) {
  const a = document.createElement("a");
  a.className = "popup_menu_item";
  a.textContent = label;
  a.href = href;
  a.target = "_blank";
  a.rel = "noreferrer";
  a.style.borderLeft = `3px solid ${LINK_ACCENTS[label] || "#999"}`;
  return a;
}

/**
 * @brief Parses a market_hash_name (or schema name, for currency) into the bare schema name plus every ItemLinkOptions attribute this menu can provide — it exposes no Unusual effect.
 * @param itemName The item's market_hash_name, e.g. "Non-Craftable Strange Professional Killstreak Rocket Launcher".
 * @return {Promise<{name: string, quality: string, craftable: boolean, ksTier: (number|null), australium: boolean, festivized: boolean, effectId: null, effectName: null, crateNumber: (string|number|null), isAmbiguousSeries: boolean}>} The parsed attributes.
 */
async function parseItemAttributes(itemName) {
  const parsed = parseSteamItemName(itemName.replace(CRATE_NUMBER_RE, ""));
  const { crateNumber, isAmbiguousSeries } = await resolveCrateAttributes(itemName, parsed.name);

  return { ...parsed, effectId: null, effectName: null, crateNumber, isAmbiguousSeries };
}

/**
 * @brief Builds every reference link for the item whose action menu is open.
 * @param itemName The item's market_hash_name, or its schema name for currency.
 * @param marketName The market_hash_name when the item has a Market link, else null.
 * @param assetId The item's Steam asset id.
 * @return {Promise<Array<{label: string, href: string}>>} The links that resolved to a URL.
 */
async function buildLinks(itemName, marketName, assetId) {
  const settings = await getSettings();
  const attrs = await parseItemAttributes(itemName);
  const options = { ...attrs, marketName: marketName ?? undefined, next: settings.bpTfVersion === "next" };
  const { name, quality } = attrs;

  // Steam's native Market link breaks on a "#" (see the file header), so
  // ours is only added for those names — otherwise it'd duplicate it.
  const nativeMarketLinkBroken = itemName.includes("#");

  return resolveItemLinks([
    { label: "bp.tf stats", href: backpackStatsUrl(name, quality, options) },
    { label: "bp.tf history", href: backpackHistoryUrl(assetId, options) },
    { label: "stntrading.eu", href: stnTradingUrl(name, quality, options) },
    { label: "mannco.store", href: mannCoStoreUrl(name, quality, options) },
    { label: "skinport.com", href: skinportUrl(name, quality, options) },
    { label: "Steam Market", href: nativeMarketLinkBroken ? steamMarketUrl(name, quality, options) : null },
    { label: "marketplace.tf", href: marketplaceTfUrl(name, quality, options) },
    { label: "crate.tf", href: crateTfUrl(name, quality, options) },
  ]);
}
