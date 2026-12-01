# Constants

Shared values used across the extension's scripts — colors, TF2 economy data and item-name words that were previously hand-duplicated across several scripts.

## Files

| File | What's in it |
|---|---|
| `colors.js` | UI colors, site brand colors, killstreak tier colors. |
| `tf2Economy.js` | App/context ids, quality names (`TF2_QUALITY`) and ids, wear tiers, craftability, killstreak sheen/killstreaker ids. |
| `tf2ItemNames.js` | Killstreak tier names (`TF2_KILLSTREAK_TIERS`), words TF2 bakes into item names (`TF2_NAME_WORDS`: Non-Craftable, Festivized, Australium, ...), the regexes that spot them, and the always-Unusual items. |
| `itemLinkFormats.js` | Per-site URL format settings used by `utils/itemLinks.js` (how each site writes an Unusual, loadout.tf/liquid.tf/stntrading.eu values). |
| `itemNameQuirks.js` | Item-specific naming quirks per site (e.g. C.A.P.P.E.R needing "The " on Steam Market). |
| `scrapTfNames.js` | scrap.tf's broken item names (missing apostrophes/accents) and their real TF2 names. |
| `killstreakWeapons.js` | Weapons that have a Killstreak Kit. |
| `messages.js` | User-facing messages. |

## Usage

Import directly from the file you need:

```js
import { COLOR_ACCENT, COLOR_DANGER } from "../../../utils/constants/colors.js";
import { TF2_APPID, TF2_CONTEXTID, TF2_QUALITY } from "../../../utils/constants/tf2Economy.js";
import { TF2_KILLSTREAK_TIERS, TF2_NAME_WORDS } from "../../../utils/constants/tf2ItemNames.js";
```

Currency data (`TF2_CURRENCY`) lives in `utils/tf2Currency.js`, alongside the math for it.

## A constraint worth knowing

This only works from files loaded as ES modules — i.e. anything dynamically `import()`-ed by a router's `content.js` (`tradeOfferPanel`, `showTradeDetails`, `botRep`, `oneClickOffer`, etc.).

`steamTradeOffer/pageContext/content.js`, `steamTradeOffer/unusualEffectBackground/pageBridge.js`, `steamcommunity.com/inventoryFetchBridge/content.js` and the per-site router `content.js` files (`backpack.tf/content.js`, `steamTradeOffer/content.js`, etc.) are declared directly in `manifest.json` without `"type": "module"`, so Chrome treats them as classic scripts — they can't use a static `import` statement at all. Those files keep local copies of whatever constants they need, with a comment pointing back here so they don't silently drift. If a value changes here, grep for it in `pageContext/content.js`, `unusualEffectBackground/pageBridge.js` and `inventoryFetchBridge/content.js` too.
