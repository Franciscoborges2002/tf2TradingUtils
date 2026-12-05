# Utils

Shared code used across the extension's content scripts, split into standalone modules by concern (currency math, item name/schema parsing, Steam DOM helpers, URL builders, etc.) instead of being duplicated per-site — see `utils/constants/README.md` for the one real constraint on importing from here (classic, non-module content scripts can't use a static `import` at all).

## Folders

| Folder | What's in it |
|---|---|
| `constants/` | Smaller shared constant values — colors, quality names/ids, killstreak tiers and item-name words, per-site URL formats, item name quirks, scrap.tf name fixes, user-facing messages. |
| `data/` | Bundled JSON reference data, fetched lazily at runtime — the TF2 schema's name to defindex map, crate series numbers, the trusted-bots list. |

## Files

| File | What it does |
|---|---|
| `itemLinks.js` | URL builders for every external reference site an itemLinks script can link to (Steam Market, backpack.tf, mannco.store, marketplace.tf, loadout.tf, etc.). Every builder takes the same `(name, quality, options)` input and builds the whole URL itself, so scripts only parse their page and pass the result; `resolveItemLinks()` resolves a list of them and drops the empty ones. |
| `tf2Currency.js` | TF2 currency data (keys/ref/rec/scrap/weapons) plus the math for converting, combining, and formatting amounts of it. |
| `tf2ItemSchema.js` | TF2 schema data and lookups — name↔defindex resolution, crate/case series numbers (`resolveCrateAttributes()`). |
| `tf2ItemName.js` | General TF2 item-name text helpers — parsing a Steam-style name into its qualifiers (`parseSteamItemName()`), killstreak prefixes, site name corrections, Unusual checks. |
| `unusualEffects.js` | Unusual effect id/name lookup helpers, built from `UnusualIds.js`. |
| `unusualEffectBackground.js` | Draws an Unusual's particle effect image (itempedia.tf) behind its item icon — effect name → id, Unusual border check, measured and centered background modes. |
| `UnusualIds.js` | The bundled Unusual particle effect id↔name mapping data itself. |
| `steamInventory.js` | Shared DOM helpers for steamcommunity.com's inventory page (which tab/owner is active, the selected item's panel, its description block, etc.), plus `requestInventoryItemMap()` to get inventoryFetchBridge's item data. |
| `itemAttributes.js` | Detects which attributes (spells, killstreak, name/description tag, paint, strange parts, Festivized, uncraftable, not tradable/marketable) an item has from Steam's item data, plus the page's Steam language. |
| `itemAttributeIcons.js` | Draws those attributes as a row of small icons on a Steam item tile. |
| `settings.js` | Canonical shape plus read/validate/update helpers for the popup's Settings, backed by `chrome.storage.local`. |
| `icons.js` | Loads and caches the bundled SVG icons. |
| `functions.js` | Small standalone helper(s) not tied to any of the above. |
