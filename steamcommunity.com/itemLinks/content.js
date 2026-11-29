// itemLinks.js
import { COLOR_PANEL_BG, COLOR_DANGER, SITE_BRAND_COLORS } from "../../utils/constants/colors.js";
import { TF2_APPID, TF2_CONTEXTID, TF2_QUALITY, TF2_QUALITY_NAMES } from "../../utils/constants/tf2Economy.js";
import {
  isTf2InventoryActive,
  isOwnInventory,
  pickContainer,
  getMarketListingName,
  getRenamedOriginalName,
  getOrCreateTitleRow,
  getUnusualEffectName,
} from "../../utils/steamInventory.js";
import {
  steamMarketUrl,
  backpackStatsUrl,
  stnTradingUrl,
  mannCoStoreUrl,
  marketplaceTfUrl,
  skinportUrl,
  crateTfUrl,
  loadoutTfUrl,
  backpackSellUrl,
  backpackHistoryUrl,
  resolveItemLinks,
} from "../../utils/itemLinks.js";
import { resolveCrateAttributes, CRATE_NUMBER_RE } from "../../utils/tf2ItemSchema.js";
import { getUnusualEffectId } from "../../utils/unusualEffects.js";
import { parseSteamItemName } from "../../utils/tf2ItemName.js";
import { getSettings } from "../../utils/settings.js";
import { STEAMCOMMUNITY_CANT_GENERATE_ITEMLINKS } from "../../utils/constants/messages.js";

const LINK_ACCENTS = {
  "Market": SITE_BRAND_COLORS.steam,
  "mannco.store": SITE_BRAND_COLORS.manncoStore,
  "skinport.com": SITE_BRAND_COLORS.skinport,
  "marketplace.tf": SITE_BRAND_COLORS.marketplaceTf,
  "crate.tf": SITE_BRAND_COLORS.crateTf,
  "bp.tf stats": SITE_BRAND_COLORS.backpackTf,
  "bp.tf history": SITE_BRAND_COLORS.backpackTf,
  "loadout.tf": SITE_BRAND_COLORS.loadoutTf,
  "stntrading.eu": SITE_BRAND_COLORS.stnTrading,
};

/**
 * The item's "Tags:" line, split into individual words (e.g. "Tags:
 * Unique, Crate, Bone-Chilling Bonanza Collection, Tradable,
 * Marketable" -> ["Unique", "Crate", ..., "Tradable", "Marketable"]) —
 * the one reliable structured signal this page gives for both quality
 * and tradability, shared by getQualityFromTags() and isTradable() below.
 */
function getTags(container) {
  const tagsEl = [...container.querySelectorAll("span")]
    .find((el) => el.textContent.trim().startsWith("Tags:"));
  if (!tagsEl) return null;

  return tagsEl.textContent.replace(/^Tags:\s*/, "").split(",").map((t) => t.trim());
}

/** Reads the quality word off the item's "Tags:" line, used instead of assuming every item is Unique quality. */
function getQualityFromTags(tags) {
  return tags ? TF2_QUALITY_NAMES.find((q) => tags.includes(q)) || null : null;
}

/**
 * Non-Tradable items (gifted/trade-locked, etc.) can't be listed for
 * sale on backpack.tf at all — a missing "Tags:" line (e.g. currency,
 * which doesn't show one) is assumed tradable rather than blocking the
 * button on a signal that just isn't there for that item type.
 */
function isTradable(tags) {
  return tags ? tags.includes("Tradable") : true;
}

/**
 * The item's asset id — needed for the backpack.tf/next.backpack.tf
 * History links and the "List on backpack.tf" button, none of which are
 * name-based like everything else here.
 *
 * Primary source: the left-hand inventory grid's own tile for this
 * item, whose id is the classic Steam shape "<appid>_<contextid>_<assetId>"
 * (e.g. "440_2_17378907398", confirmed against a real tile) — Steam
 * marks whichever tile is currently shown in this info panel with its
 * own "activeInfo" class, so that's how the right one's found among
 * every other item in the inventory.
 *
 * Falls back to the "Inspect in Game" link's steam://...+tf_econ_item_preview
 * %20S<steamid>A<assetId>D<d> URI, in case the grid tile isn't found for
 * some reason — but that link is the weaker signal of the two: several
 * confirmed items (Keys, Vintage Tribalman's Shiv) don't have one at
 * all, which used to mean no asset id — and so no History/List
 * button — for them.
 */
function getAssetId(container) {
  const activeTile = document.querySelector(`.item.app${TF2_APPID}.context${TF2_CONTEXTID}.activeInfo`);
  const fromTile = activeTile?.id.match(/^\d+_\d+_(\d+)$/)?.[1];
  if (fromTile) return fromTile;

  //fallback
  const inspectLink = container.querySelector('a[href*="tf_econ_item_preview"]');
  if (!inspectLink) return null;
  const match = (inspectLink.getAttribute("href") || "").match(/A(\d+)D/);
  return match ? match[1] : null;
}

/**
 * @brief Parses the selected item's Steam name into the bare schema name plus every ItemLinkOptions attribute, with the Unusual effect read from its description panel.
 * @param itemName The item's Steam name, e.g. "Unusual Professional's Ushanka" or "Mann Co. Supply Munition #103".
 * @param qualityFromTags Quality read off the "Tags:" line, or null ("Unique" assumed).
 * @param container The item's info panel.
 * @return {Promise<{name: string, quality: string, craftable: boolean, festivized: boolean, ksTier: (number|null), australium: boolean, effectId: (string|null), effectName: (string|null), crateNumber: (string|number|null), isAmbiguousSeries: boolean}>} The parsed attributes.
 */
async function parseItemAttributes(itemName, qualityFromTags, container) {
  const parsed = parseSteamItemName(itemName.replace(CRATE_NUMBER_RE, ""), qualityFromTags || TF2_QUALITY.UNIQUE);
  const { crateNumber, isAmbiguousSeries } = await resolveCrateAttributes(itemName, parsed.name);

  // The effect is its own "★ Unusual Effect: X" description line — Steam's item name never includes it.
  const effectName = parsed.quality === TF2_QUALITY.UNUSUAL ? getUnusualEffectName(container) : null;
  const effectId = effectName ? await getUnusualEffectId(effectName) : null;

  return { ...parsed, effectId, effectName, crateNumber, isAmbiguousSeries };
}

export function addItemLinks() {
  // A Steam account's inventory page lists every game it owns items
  // for, switchable via tabs — #iteminfo0/#iteminfo1 are shared across
  // all of them, so without this check, clicking an item on some other
  // game's tab (CS2, etc.) would build TF2 links for whatever text
  // happens to be in its name/title, which is meaningless there.
  if (!isTf2InventoryActive()) return false;

  const picked = pickContainer();
  if (!picked) return false;

  const { container, title } = picked;

  // #116: a name-tagged item's h1 shows the custom name, not the real
  // one — getMarketListingName() recovers the true name (Australium
  // included) from the page's own Market link instead, which a name
  // tag never overrides. Only items with no Market listing at all
  // (non-marketable) have no way to recover it — for a renamed one of
  // those, cannotIdentify below skips the links entirely rather than
  // building them wrong.
  const marketListingName = getMarketListingName(container);
  const itemName = marketListingName || title.textContent.trim();
  if (!itemName) return false;

  const cannotIdentify = !marketListingName && !!getRenamedOriginalName(container);

  // remove old injected content if item changed
  const prev = container.dataset.injectedFor || "";
  if (prev !== itemName) {
    container.querySelectorAll(".custom-market-links, .custom-sell-btn, .custom-error-msg").forEach((n) => n.remove());
  }

  // Prevent duplicate for the same item. Two different reasons the
  // marker alone isn't enough:
  // - the item info panel is rendered by Steam's own framework and
  //   re-renders its content at least once (e.g. once price data
  //   streams in), wiping out anything we injected while leaving the
  //   container node (and its dataset) intact — so this also confirms
  //   our own content is actually still there before trusting it.
  // - buildLinks() below is async, so there's a window between
  //   committing to build (injectedFor set) and the links row actually
  //   existing in the DOM — a retry (runWithRetries) or MutationObserver
  //   firing again for the same item during that window would otherwise
  //   see injectedFor match but find no rendered content yet, slip past,
  //   and start a second, independent build. buildingFor closes that
  //   window: it's set the instant a build starts and cleared once it
  //   settles, so an in-flight build is recognized too, not just a
  //   finished one.
  if (
    container.dataset.injectedFor === itemName &&
    (container.dataset.buildingFor === itemName || container.querySelector(".custom-market-links, .custom-error-msg"))
  ) {
    return true;
  }

  const tags = getTags(container);
  const assetId = getAssetId(container);

  // getOrCreateTitleRow() is shared with copyClipboard/content.js, which
  // wraps the <h1> in this same row for its own copy icon — reusing it
  // here (instead of anchoring off `title` directly) means this file's
  // sell-button/links row/error message still land right after that
  // whole row ("afterend"), not spliced in beside the title, regardless
  // of whether copyClipboard has wrapped it yet or this runs first.
  const titleRow = getOrCreateTitleRow(title);

  // Given its own standalone CTA button (not just another row entry
  // like everything else here) — this is the one action a user's
  // actually likely to take right from their own inventory, unlike the
  // rest of these links, which are just reference/price-check lookups.
  // Skipped for Non-Tradable items (gifted/trade-locked, etc.) — they
  // can't be listed for sale at all — and for someone else's inventory,
  // where there's nothing of yours to list. Only needs the asset id, not
  // the item's name/attributes, so it still works even when those
  // couldn't be identified below.
  //
  // Removed before (re-)creating rather than just appended — the dedup
  // guard above only checks for .custom-market-links/.custom-error-msg,
  // so if Steam's own re-render ever turns out to be partial (wiping
  // those two but leaving the sell button alone for the same item,
  // unlike the "wipes out everything" case the guard's own comment
  // describes), this still stays a single button instead of stacking a
  // second one on top of a surviving original.
  container.querySelector(".custom-sell-btn")?.remove();
  const sellUrl = assetId && isTradable(tags) && isOwnInventory() ? backpackSellUrl(assetId) : null;
  const anchorEl = sellUrl ? makeSellButton(sellUrl) : titleRow;
  if (sellUrl) titleRow.insertAdjacentElement("afterend", anchorEl);

  if (cannotIdentify) {
    const errorEl = makeErrorMessage(STEAMCOMMUNITY_CANT_GENERATE_ITEMLINKS);
    anchorEl.insertAdjacentElement("afterend", errorEl);
    container.dataset.injectedFor = itemName;
    return true;
  }

  const qualityFromTags = getQualityFromTags(tags);

  container.dataset.injectedFor = itemName;
  container.dataset.buildingFor = itemName;

  // One central array, same convention scrap.tf/itemLinks uses — every
  // link (Market included) is resolved together in buildLinks() before
  // anything renders, instead of the Market link appearing immediately
  // and the rest trickling in individually as each async lookup finishes.
  buildLinks(itemName, marketListingName, qualityFromTags, assetId, container)
    .then((links) => {
      // Skipped if the user's clicked a different item (or this one's
      // panel got re-rendered) by the time everything above resolves.
      if (container.dataset.injectedFor !== itemName || !anchorEl.isConnected || !links.length) return;

      const linksRow = document.createElement("div");
      linksRow.className = "custom-market-links";
      linksRow.style.marginTop = "8px";
      linksRow.style.display = "flex";
      linksRow.style.flexWrap = "wrap";
      linksRow.style.gap = "8px";
      links.forEach((link) => linksRow.appendChild(makeLinkBtn(link)));

      anchorEl.insertAdjacentElement("afterend", linksRow);
    })
    .catch((err) => console.warn("[TF2Utils] Failed to build item links:", err))
    .finally(() => {
      if (container.dataset.buildingFor === itemName) delete container.dataset.buildingFor;
    });

  return true;
}

/**
 * @brief Builds every reference link for the selected inventory item from its parsed attributes.
 * @param itemName The item's name — its Steam market name when known, else the panel title.
 * @param marketListingName Steam's exact market listing name, or null for a non-marketable item.
 * @param qualityFromTags Quality read off the item's "Tags:" line, or null.
 * @param assetId The item's Steam asset id, or null.
 * @param container The item's info panel.
 * @return {Promise<Array<{label: string, href: string}>>} The links that resolved to a URL.
 */
async function buildLinks(itemName, marketListingName, qualityFromTags, assetId, container) {
  const settings = await getSettings();
  const attrs = await parseItemAttributes(itemName, qualityFromTags, container);
  const options = { ...attrs, marketName: marketListingName ?? undefined, next: settings.bpTfVersion === "next" };
  const { name, quality } = attrs;

  return resolveItemLinks([
    { label: "Market", href: steamMarketUrl(name, quality, options) },
    { label: "mannco.store", href: mannCoStoreUrl(name, quality, options) },
    { label: "skinport.com", href: skinportUrl(name, quality, options) },
    { label: "stntrading.eu", href: stnTradingUrl(name, quality, options) },
    { label: "bp.tf stats", href: backpackStatsUrl(name, quality, options) },
    { label: "bp.tf history", href: backpackHistoryUrl(assetId, options) },
    { label: "loadout.tf", href: loadoutTfUrl(name, quality, options) },
    { label: "marketplace.tf", href: marketplaceTfUrl(name, quality, options) },
    { label: "crate.tf", href: crateTfUrl(name, quality, options) },
  ]);
}

function makeLinkBtn({ label, href }) {
  const a = document.createElement("a");
  a.className = "custom-link-btn";
  a.textContent = label;
  a.href = href;
  a.target = "_blank";
  a.rel = "noreferrer";
  a.style.cssText =
    "display:inline-flex;align-items:center;justify-content:center;" +
    "padding:6px 12px;border-radius:6px;text-decoration:none;" +
    `background:${COLOR_PANEL_BG};color:#ffffff;font-weight:600;font-size:12px;` +
    "border:1px solid rgba(255,255,255,0.15);transition:0.15s ease;" +
    `border-left:3px solid ${LINK_ACCENTS[label] || "#999"};`;

  a.addEventListener("mouseenter", () => { a.style.filter = "brightness(1.15)"; });
  a.addEventListener("mouseleave", () => { a.style.filter = "none"; });

  return a;
}

/**
 * "List on backpack.tf" — a filled, full-width CTA button rather than
 * just another entry in the .custom-market-links row, so it actually
 * stands out as the one action worth taking (list this item for sale)
 * instead of blending into the pile of reference/price-check links.
 */
function makeSellButton(href) {
  const a = document.createElement("a");
  a.className = "custom-sell-btn";
  a.textContent = "List on backpack.tf";
  a.href = href;
  a.target = "_blank";
  a.rel = "noreferrer";
  a.style.cssText =
    "display:flex;align-items:center;justify-content:center;" +
    "margin-top:10px;padding:10px 16px;border-radius:8px;text-decoration:none;" +
    `background:${SITE_BRAND_COLORS.backpackTf};color:#ffffff;font-weight:700;font-size:13px;` +
    "letter-spacing:0.02em;border:none;transition:0.15s ease;box-shadow:0 2px 8px rgba(0,0,0,0.3);";

  a.addEventListener("mouseenter", () => { a.style.filter = "brightness(1.15)"; a.style.transform = "translateY(-1px)"; });
  a.addEventListener("mouseleave", () => { a.style.filter = "none"; a.style.transform = "none"; });

  return a;
}

/**
 * Shown in place of the reference-links row (see showItemLinks()'s
 * `cannotIdentify` branch) — a renamed item with no Market listing to
 * recover its real name from, so there's nothing reliable left to build
 * those links out of.
 */
function makeErrorMessage(text) {
  const div = document.createElement("div");
  div.className = "custom-error-msg";
  div.textContent = text;
  div.style.cssText =
    "margin-top:8px;padding:8px 12px;border-radius:6px;" +
    `background:${COLOR_DANGER}26;color:#e8b4b3;font-size:12px;` +
    `border:1px solid ${COLOR_DANGER}66;`;

  return div;
}
