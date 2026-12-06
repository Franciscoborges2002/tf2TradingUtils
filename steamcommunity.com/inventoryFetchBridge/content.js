/**
 * @TF2TradingUtils - steamcommunity.com/inventoryFetchBridge
 * MAIN-world script (document_start) on the Steam inventory page.
 * Watches the page's own inventory requests (fetch and XHR — Steam uses
 * XHR) without changing them, and keeps a growing assetid -> item data
 * map as more pages load. Other scripts get it through the
 * `tf2utils_inv_get_map` CustomEvent bridge.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamcommunity.com/inventoryFetchBridge
 */

// Classic main-world script (no `import`): 440/2 are a manually-synced
// copy of TF2_APPID/TF2_CONTEXTID in utils/constants/tf2Economy.js.
const TF2_APPID = 440;
const TF2_CONTEXTID = 2;
const INVENTORY_URL_RE = new RegExp(`/inventory/\\d+/${TF2_APPID}/${TF2_CONTEXTID}(?:\\?|$)`);

// assetid -> that item's description object (from the response's own
// `descriptions[]` array, matched via classid_instanceid) plus its own
// `amount` off the matching `assets[]` entry — spread onto the
// description rather than kept separate, so existing consumers reading
// description fields off this map's values don't need to change shape.
const g_itemDescByAssetId = new Map();

// The inventory's own total item count, straight off the response's
// `total_inventory_count` field — constant regardless of which page a
// given response covers. Lets a consumer (inventoryCurrencyCounter)
// tell whether this map already has the WHOLE inventory without
// needing to fetch anything itself. NOTE: assumed field name, not yet
// confirmed against a real response in this codebase's own testing —
// consumers must treat it as a hint (fall back to their own fetch if
// it's ever missing/wrong), not a guarantee.
let g_totalInventoryCount = null;

function mergeInventoryResponse(data) {
  const descByClassInstance = new Map();
  for (const desc of data?.descriptions ?? []) {
    descByClassInstance.set(`${desc.classid}_${desc.instanceid}`, desc);
  }

  let added = 0;
  for (const asset of data?.assets ?? []) {
    const desc = descByClassInstance.get(`${asset.classid}_${asset.instanceid}`);
    if (desc && !g_itemDescByAssetId.has(asset.assetid)) added++;
    if (desc) g_itemDescByAssetId.set(asset.assetid, { ...desc, amount: parseInt(asset.amount, 10) || 1 });
  }

  if (typeof data?.total_inventory_count === "number") {
    g_totalInventoryCount = data.total_inventory_count;
  }

  console.log(`[TF2Utils] inventoryFetchBridge: observed inventory response — +${added} new, ${g_itemDescByAssetId.size} known total${g_totalInventoryCount != null ? ` of ${g_totalInventoryCount}` : ""}.`);

  // Steam prerenders multiple inventory "pages" worth of tiles ahead of
  // the one currently shown (confirmed live: page 3's data loads,
  // display:none, before the user has ever clicked to page 2) — so new
  // data can arrive for tiles a consumer hasn't looked at yet, with no
  // DOM mutation of its own to signal that. Isolated-world code can't
  // see this map update directly (different JS world), so announce it.
  if (added > 0) window.dispatchEvent(new CustomEvent("tf2utils_inv_updated"));
}

function urlOf(input) {
  if (typeof input === "string") return input;
  if (input instanceof Request) return input.url;
  return null;
}

const originalFetch = window.fetch;
window.fetch = function (...args) {
  const promise = originalFetch.apply(this, args);

  const url = urlOf(args[0]);
  if (url && INVENTORY_URL_RE.test(url)) {
    promise
      .then((res) => res.clone().json())
      .then(mergeInventoryResponse)
      .catch((err) => console.warn("[TF2Utils] inventoryFetchBridge: failed to read intercepted fetch response:", err));
  }

  return promise;
};

const originalXhrOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (method, url, ...rest) {
  this.__tf2utilsUrl = url;
  return originalXhrOpen.call(this, method, url, ...rest);
};

const originalXhrSend = XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.send = function (...args) {
  const url = urlOf(this.__tf2utilsUrl);
  if (url && INVENTORY_URL_RE.test(url)) {
    this.addEventListener("load", () => {
      try {
        mergeInventoryResponse(JSON.parse(this.responseText));
      } catch (err) {
        console.warn("[TF2Utils] inventoryFetchBridge: failed to read intercepted XHR response:", err);
      }
    });
  }
  return originalXhrSend.apply(this, args);
};

// ─────────────────────────────────────────────────────────────
// tf2utils_inv_get_map — request/response bridge. Payload:
// { eventId }. Responds on `eventId` with
// { map, totalCount }: the current assetid -> description Map (grows
// over time as more of the page's own requests complete) plus the
// inventory's total item count (see g_totalInventoryCount above).
// ─────────────────────────────────────────────────────────────
window.addEventListener("tf2utils_inv_get_map", (e) => {
  const eventId = e.detail?.eventId;
  if (!eventId) return;
  window.dispatchEvent(new CustomEvent(eventId, { detail: { map: g_itemDescByAssetId, totalCount: g_totalInventoryCount } }));
});
