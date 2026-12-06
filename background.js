/**
 * @TF2TradingUtils - background
 * MV3 service worker.
 *
 * Steam's /tradeoffer/<id>/accept returns 403 unless the Referer is that
 * offer's page, and content scripts can't set Referer. So this adds a
 * short-lived declarativeNetRequest rule that sets it for one accept
 * request; the content script removes it after.
 *
 * See steamcommunity.com/acceptTradeOffers/content.js.
 */

const ACCEPT_REFERER_RULE_ID = 1;

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "SET_ACCEPT_REFERER" && msg.tradeofferid) {
    chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds: [ACCEPT_REFERER_RULE_ID],
      addRules: [{
        id: ACCEPT_REFERER_RULE_ID,
        priority: 1,
        action: {
          type: "modifyHeaders",
          requestHeaders: [
            { header: "Referer", operation: "set", value: `https://steamcommunity.com/tradeoffer/${msg.tradeofferid}/` },
          ],
        },
        condition: {
          urlFilter: `https://steamcommunity.com/tradeoffer/${msg.tradeofferid}/accept`,
          resourceTypes: ["xmlhttprequest"],
        },
      }],
    })
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true; // keep the message channel open for the async response
  }

  if (msg?.type === "CLEAR_ACCEPT_REFERER") {
    chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds: [ACCEPT_REFERER_RULE_ID],
    })
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }
});
