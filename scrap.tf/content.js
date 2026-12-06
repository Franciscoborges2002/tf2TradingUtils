/**
 * @TF2TradingUtils - scrap.tf router
 * Loads the scrap.tf scripts for the page the user is on.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/scrap.tf
 */

// Var to be able to present the scripts loaded in popup
const EXT_SCRIPT_INFO = {
  site: window.location.hostname,
  scripts: [],
};

/**
@description: Function to route the pathname to the scripts
*/
function scriptRouter() {
  //Get the location of the website
  let url = new URL(window.location.href);
  /* Dont load scripts for the forums subdomain */
  if (url.hostname.includes("merch")) {
    return;
  }

  if (url.pathname.includes("items")) {
    /* start scripts for normal item page */
    loadScrapItemsTableLinks();
    EXT_SCRIPT_INFO.scripts.push([
      "Scrap Items Table List",
      "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/scrap.tf/scrapItemsTableLinks"
    ]);
  }

  /* Start all pages script */
  loadItemLinks();
  EXT_SCRIPT_INFO.scripts.push([
    "Item Links",
    "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/scrap.tf/itemLinks"
  ]);
}

//Start the script
scriptRouter();

/* 
Utility funtions to load scripts
*/
function loadScrapItemsTableLinks() {
  (async () => {
    // Load module dynamically
    const { scrapItemsTableLinks } = await import(
      chrome.runtime.getURL("scrap.tf/scrapItemsTableLinks/content.js")
    );

    scrapItemsTableLinks();
  })();
}

/* 
Utility funtions to load scripts
*/
function loadItemLinks() {
  (async () => {
    // Load module dynamically
    const { addItemLinks } = await import(
      chrome.runtime.getURL("scrap.tf/itemLinks/content.js")
    );

    addItemLinks();
  })();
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
