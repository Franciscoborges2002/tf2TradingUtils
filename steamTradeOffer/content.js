/**
 * @TF2TradingUtils - steamTradeOffer router
 * Loads the Steam trade offer page scripts.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer
 */

// Var to be able to present the scripts loaded in popup
const EXT_SCRIPT_INFO = {
  site: window.location.hostname,
  scripts: [],
};

/**
@description: Function to route the pathname to the scripts
*/
async function scriptRouter() {
  //Get the location of the website
  let url = new URL(window.location.href);

  if (!url.pathname.includes("tradeoffer")) return;

  // /tradeoffer/new/* — composing a new offer.
  // /tradeoffer/<id>/* — viewing one specific offer, read-only.
  const isNewOffer = url.pathname.includes("/tradeoffer/new");

  // Trade summary applies to both — it's just a read of whatever
  // items are currently in the slots.
  loadShowTradeDetails();
  EXT_SCRIPT_INFO.scripts.push([
    "Show Denominations",
    "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/showTradeDetails",
  ]);

  // The item action menu (and itemLinks' extra links in it) exists on
  // a read-only sent/received offer too, not just while composing.
  loadItemLinks();
  EXT_SCRIPT_INFO.scripts.push([
    "Item Links",
    "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/itemLinks",
  ]);

  // Unusual effects show in both inventories and the trade slots, so this
  // applies to a read-only offer too, not just while composing.
  loadUnusualEffectBackground();
  EXT_SCRIPT_INFO.scripts.push([
    "Unusual Effect Background",
    "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/unusualEffectBackground",
  ]);

  // Everything else only makes sense while actively composing an offer.
  if (!isNewOffer) return;

  loadPartnerLinks();
  EXT_SCRIPT_INFO.scripts.push([
    "Partner Links",
    "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/partnerLinks",
  ]);

  loadTradeOfferPanel();
  EXT_SCRIPT_INFO.scripts.push([
    "Trade Offer Panel",
    "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/tradeOfferPanel",
  ]);

  // botRep needs the bot DB — fetch after other scripts are running
  const bots = await loadBotDb();
  loadBotRep(bots);
  EXT_SCRIPT_INFO.scripts.push([
    "Bots Trust",
    "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/steamTradeOffer/",
  ]);
}

//Start the script
scriptRouter();

/* 
Utility function to load the denomination summary script
*/
function loadShowTradeDetails() {
  (async () => {
    const { showTradeDetails } = await import(
      chrome.runtime.getURL("steamTradeOffer/showTradeDetails/content.js")
    );
    showTradeDetails();
  })();
}
 
/* 
Utility funtions to load scripts
*/
function loadPartnerLinks() {
  (async () => {
    // Load module dynamically
    const { showPartnerLinks } = await import(
      chrome.runtime.getURL("steamTradeOffer/partnerLinks/content.js")
    );

    showPartnerLinks();
  })();
}

function loadTradeOfferPanel() {
  (async () => {
    const { tradeOfferPanel } = await import(
      chrome.runtime.getURL("steamTradeOffer/tradeOfferPanel/content.js")
    );
    tradeOfferPanel();
  })();
}

function loadItemLinks() {
  (async () => {
    const { addItemLinks } = await import(
      chrome.runtime.getURL("steamTradeOffer/itemLinks/content.js")
    );
    addItemLinks();
  })();
}

function loadUnusualEffectBackground() {
  (async () => {
    const { addTradeOfferEffectBackground } = await import(
      chrome.runtime.getURL("steamTradeOffer/unusualEffectBackground/content.js")
    );
    addTradeOfferEffectBackground();
  })();
}

/*
Utility funtions to load scripts
*/
function loadBotRep(bots) {
  (async () => {
    // Load module dynamically
    const { showBotRepTrade } = await import(
      chrome.runtime.getURL("steamTradeOffer/botRep/content.js")
    );

    showBotRepTrade(bots);
  })();
}

// Load bot DB JSON from extension package
async function loadBotDb() {
  try {
    return await fetch(
      "https://raw.githubusercontent.com/Franciscoborges2002/tf2TradingUtils/refs/heads/main/utils/data/trustedBots.json"
    ).then((res) => {
      if (!res.ok) throw new Error("Failed to fetch bots info");
      return res.json();
    });
  } catch {
    console.warn("[TF2TradingUtils]: Bot list failed to fetch");
  }
}

/* 
Listener to respond to the call of the popup, to now which scripts were loaded
*/
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_LOADED_SCRIPTS") {
    sendResponse(EXT_SCRIPT_INFO);
    return true;
  }
});
