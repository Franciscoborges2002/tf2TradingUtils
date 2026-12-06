/**
 * @TF2TradingUtils - oneClickOffer
 * backpack.tf new UI — adds a button that instantly sends the trade
 * offer, only on "BOT" listings with a real Steam trade-offer link.
 *
 *  - Sell listings: the seller's assetid from "/classifieds/440_<id>"
 *    goes into Steam's "for_item" param.
 *  - Buy orders: matched by name in our own inventory; Unusuals with an
 *    unknown effect are skipped (no spell/paint/killstreak check yet).
 *
 * Currency matching and sending happen on the trade offer page — see
 * steamTradeOffer/pageContext/content.js.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/newUI/oneClickOffer
 */

import { COLOR_ACCENT } from "../../../utils/constants/colors.js";
import { TF2_APPID, TF2_CONTEXTID } from "../../../utils/constants/tf2Economy.js";
import { isUnusualWithUnknownEffect } from "../../../utils/tf2ItemName.js";

const BTN_CLASS = "tf2utils-oco-btn";

/** Item name as shown on the listing header, cleaned up for matching. */
function getListingItemName(listingEl) {
  const header = listingEl.querySelector(".listing__details__header");
  if (!header) return null;
  return header.textContent.trim().replace(/\s+/g, " ").replace(/ #\d+$/, "");
}

/** "buy" | "sell" | null, from the icon next to the item name. */
function getListingIntent(listingEl) {
  const header = listingEl.querySelector(".listing__details__header");
  if (!header) return null;
  if (header.querySelector(".text-sell")) return "sell";
  if (header.querySelector(".text-buy"))  return "buy";
  return null;
}

/** Seller's real Steam assetid for a sell listing, from the item link. */
function getSellListingAssetid(listingEl) {
  const prefix   = `/classifieds/${TF2_APPID}_`;
  const itemLink = listingEl.querySelector(`a.item[href^="${prefix}"]`);
  const rest     = itemLink?.getAttribute("href")?.slice(prefix.length);
  return rest && /^\d+$/.test(rest) ? rest : null;
}

/** Price text as shown on the listing, e.g. "21.44 ref" or "2 keys, 5.33 ref". */
function getListingPrice(listingEl) {
  const priceEl = listingEl.querySelector(".item__price");
  return priceEl?.textContent?.trim().replace(/\s+/g, " ") ?? null;
}

/** Add a one-click-offer button to a single listing, if eligible. */
function addButtonToListing(listingEl) {
  const actionsDiv = listingEl.querySelector(".listing__details__actions");
  if (!actionsDiv) return false;
  if (actionsDiv.querySelector(`.${BTN_CLASS}`)) return false; // already added

  // Bot-managed listings show a "BOT" badge — our signal this listing
  // supports instant, unattended trade offers.
  if (!actionsDiv.querySelector(".listing__details__user-agent")) return false;

  const actionLink = actionsDiv.querySelector("a.listing__details__actions__action[href]");
  if (!actionLink) return false;

  const href = actionLink.getAttribute("href");
  // Some listings only offer a marketplace.tf cart-add link instead of
  // a direct trade offer — nothing for us to do there.
  if (!href || !href.startsWith("https://steamcommunity.com/tradeoffer/")) return false;

  const price = getListingPrice(listingEl);
  if (!price) return false;

  const intent = getListingIntent(listingEl);
  if (!intent) return false; // couldn't tell buy from sell — don't guess

  const url = new URL(href);
  url.searchParams.set("tf2u_price", price);

  if (intent === "sell") {
    const assetid = getSellListingAssetid(listingEl);
    if (!assetid) return false;
    url.searchParams.set("for_item", `${TF2_APPID}_${TF2_CONTEXTID}_${assetid}`);
  } else {
    const itemName = getListingItemName(listingEl);
    if (!itemName) return false;
    if (isUnusualWithUnknownEffect(itemName)) {
      return false; // generic unusual buy order — effect unknown, can't match safely
    }
    url.searchParams.set("tf2u_item_name", itemName);
    url.searchParams.set("tf2u_intent", "buy");
  }

  const btn = actionLink.cloneNode(true);
  btn.classList.add(BTN_CLASS);
  btn.setAttribute("href", url.toString());
  btn.style.color = COLOR_ACCENT;
  btn.setAttribute("title", "One-Click Offer");

  actionsDiv.appendChild(btn);
  return true;
}

function scan() {
  document.querySelectorAll(".listing").forEach(addButtonToListing);
}

/**
 * Main export — call once per page load. next.backpack.tf is a SPA,
 * so listings render asynchronously and can be replaced/re-rendered;
 * re-scan on a short delay schedule plus a debounced MutationObserver,
 * matching the pattern used by filterSpecialListings (newUI).
 */
export function addOneClickOfferNewUI() {
  scan();
  setTimeout(scan, 600);
  setTimeout(scan, 1500);
  setTimeout(scan, 3000);

  let timer = null;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(scan, 350);
  }).observe(document.body, { childList: true, subtree: true });
}
