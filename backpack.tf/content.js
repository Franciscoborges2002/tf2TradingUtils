/**
 * @TF2TradingUtils - backpack.tf router
 * Loads the backpack.tf scripts (old UI and next.backpack.tf) for the
 * page the user is on.
 *
 * Link:
 * https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf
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
  if (url.hostname.includes("forums")) {
    return;
  }

  /* If there is the next in hostname, redirect to newUI scripts */
  if (url.hostname.includes("next")) {
    /* start scripts for newUI */
    loadFilterSpecialListingsNewUI();
    EXT_SCRIPT_INFO.scripts.push([
      "Filter Special Listings",
      "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/newUI/filterSpecialListings",
    ]);
    loadOneClickOfferNewUI();
    EXT_SCRIPT_INFO.scripts.push([
      "One-Click Offer",
      "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/newUI/oneClickOffer",
    ]);
    loadItemLinksNewUI();
    EXT_SCRIPT_INFO.scripts.push([
      "Item Links",
      "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/newUI/itemLinks",
    ]);

    if (url.pathname.includes("/profiles/")) {
      loadProfileLinksNewUI();
      EXT_SCRIPT_INFO.scripts.push([
        "Profile Links",
        "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/newUI/profileLinks",
      ]);
    }
  } else {
    /* start scripts for oldUI */

    // Only inject the filter on stats and classifieds pages
    if (url.pathname.includes("stats") || url.pathname.includes("classifieds")) {
      //createKSButtons(url);
      loadAddKSButtons(url);
      EXT_SCRIPT_INFO.scripts.push([
        "Killstreak Buttons",
        "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/oldUI/addKSButtons",
      ]);
      loadFilterSpecialListingsOldUI();
      EXT_SCRIPT_INFO.scripts.push([
        "Filter Special Listings",
        "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/oldUI/filterSpecialListings",
      ]);
      loadOneClickOffer();
      EXT_SCRIPT_INFO.scripts.push([
        "One-Click Offer",
        "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/oldUI/oneClickOffer",
      ]);
    }

    // Unlike the scripts above, item hover popovers show up all over the
    // site (classifieds, stats, a user's own backpack/listings, search
    // results, ...) — not just stats/classifieds pages — so this one
    // isn't gated to that pathname check.
    loadItemLinks();
    EXT_SCRIPT_INFO.scripts.push([
      "Item Links",
      "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/oldUI/itemLinks",
    ]);

    // Profile pages — /profiles/<id>, /u/<vanity> and /friends/<id> all
    // render the same ".profile .information .buttons" block.
    if (
      url.pathname.includes("/profiles/") ||
      url.pathname.includes("/u/") ||
      url.pathname.includes("/friends/")
    ) {
      loadProfileLinks();
      EXT_SCRIPT_INFO.scripts.push([
        "Profile Links",
        "https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/backpack.tf/oldUI/profileLinks",
      ]);
    }
  }
}

//Start the script
scriptRouter();

/* 
Utility funtions to load scripts
*/
function loadAddKSButtons(url) {
  (async () => {
    // Load module dynamically
    const { createKSButtons } = await import(
      chrome.runtime.getURL("backpack.tf/oldUI/addKSButtons/content.js")
    );

    createKSButtons(url);
  })();
}

function loadFilterSpecialListingsOldUI() {
  (async () => {
    const { filterSpecialListings } = await import(
      chrome.runtime.getURL("backpack.tf/oldUI/filterSpecialListings/content.js")
    );
    filterSpecialListings();
  })();
}

function loadOneClickOffer() {
  (async () => {
    const { addOneClickOffer } = await import(
      chrome.runtime.getURL("backpack.tf/oldUI/oneClickOffer/content.js")
    );
    addOneClickOffer();
  })();
}

function loadItemLinks() {
  (async () => {
    const { addItemLinks } = await import(
      chrome.runtime.getURL("backpack.tf/oldUI/itemLinks/content.js")
    );
    addItemLinks();
  })();
}

function loadProfileLinks() {
  (async () => {
    const { addProfileLinks } = await import(
      chrome.runtime.getURL("backpack.tf/oldUI/profileLinks/content.js")
    );
    addProfileLinks();
  })();
}

function loadFilterSpecialListingsNewUI() {
  (async () => {
    const { filterSpecialListingsNewUI } = await import(
      chrome.runtime.getURL("backpack.tf/newUI/filterSpecialListings/content.js")
    );
    filterSpecialListingsNewUI();
  })();
}

function loadOneClickOfferNewUI() {
  (async () => {
    const { addOneClickOfferNewUI } = await import(
      chrome.runtime.getURL("backpack.tf/newUI/oneClickOffer/content.js")
    );
    addOneClickOfferNewUI();
  })();
}

function loadItemLinksNewUI() {
  (async () => {
    const { addItemLinksNewUI } = await import(
      chrome.runtime.getURL("backpack.tf/newUI/itemLinks/content.js")
    );
    addItemLinksNewUI();
  })();
}

function loadProfileLinksNewUI() {
  (async () => {
    const { addProfileLinksNewUI } = await import(
      chrome.runtime.getURL("backpack.tf/newUI/profileLinks/content.js")
    );
    addProfileLinksNewUI();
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
