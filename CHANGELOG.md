# 📝 Changelog - TF2TradingUtils

All notable changes to this project will be documented in this file.

## [1.3.1] - 2026-12-11

### Updated
- Minimum browser versions are now Firefox 121 and Chrome 121 [#147](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/147)

### Fixed
- Firefox rejecting the extension: added the `background.scripts` fallback, since Firefox doesn't support `service_worker`

---

## [1.3.0] - 2026-12-08

### Added
- **tradeOfferPanel** (Steam trade offer): add currency, clear one side of the trade — Issue [#30](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/30) · PR [#36](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/36) · [`a814042`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/a814042)
- **oneClickOffer** (backpack.tf): send a trade offer to a listing in one click — Issue [#35](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/35) · PR [#38](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/38) · [`7a35f8e`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/7a35f8e)
- **acceptTradeOffers** (Steam): accept incoming trade offers from the offers list — Issue [#39](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/39) · PR [#48](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/48) · [`e8aaf4b`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/e8aaf4b)
- Popup **calculator** and **settings** pages — Issue [#44](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/44) · PR [#45](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/45) · [`645e0eb`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/645e0eb)
- **groupTradeItems** (Steam): groups identical items in trade offers — Issue [#46](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/46) · PR [#47](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/47) · [`eed9e2e`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/eed9e2e)
- **inventoryCurrencyCounter** (Steam): live keys/metal/earbuds total in the inventory, with earbuds price setting — Issue [#50](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/50) · PR [#51](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/51) · [`b85afbd`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/b85afbd) [`58b6efc`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/58b6efc)
- **itemLinks** on backpack.tf (both UIs), Steam inventories and Steam trade offers — Issue [#60](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/60), [#27](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/27) · PR [#64](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/64) · [`ba6c36f`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/ba6c36f) [`bd98d7c`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/bd98d7c) [`235a77a`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/235a77a) [`429485a`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/429485a) [`f77c0bc`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/f77c0bc)
- **tradeOfferCurrency** (Steam): total currency used per trade offer — Issue [#70](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/70) · PR [#75](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/75) · [`a59b414`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/a59b414)
- **unusualEffectBackground** and **inventoryFetchBridge** (Steam inventory): Unusual effect images behind items, with an effect scale setting — Issue [#71](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/71) · PR [#106](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/106) · [`23b3139`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/23b3139) [`2700004`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/2700004) [`15ee0aa`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/15ee0aa)
- **itemDescriptionToggle** (Steam inventory): show/hide the item description — Issue [#77](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/77) · PR [#82](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/82) · [`aba25bf`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/aba25bf)
- **List on backpack.tf** button in your own Steam inventory — Issue [#80](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/80) · PR [#84](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/84) · [`ae87527`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/ae87527)
- New item link websites: Skinport, crate.tf (cases/crates), merchant.tf, gladiator.tf, pricedb.io, liquid.tf — Issue [#74](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/74) · PR [#79](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/79), [#109](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/109) · [`5c792ce`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/5c792ce) [`1ed383e`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/1ed383e) [`e652757`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/e652757)
- liquid.tf store page in profile links, and **profileLinks** on backpack.tf (both UIs) — Issue [#95](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/95) · PR [#99](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/99) · [`9a591f8`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/9a591f8) [`7e3d1f3`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/7e3d1f3) [`c74012d`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/c74012d)
- **profileLinks** on Steam trade offer pages, and branding on all buttons — Issue [#100](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/100) · PR [#102](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/102) · [`7c96dc3`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/7c96dc3)
- Setting for the preferred backpack.tf website — Issue [#103](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/103) · PR [#111](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/111) · [`fe5cba3`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/fe5cba3)
- `scripts/package-extension.sh` to build the store zip — Issue [#110](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/110) · PR [#112](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/112) · [`0e34101`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/0e34101)
- Setting to drop wiki links — Issue [#113](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/113) · PR [#122](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/122) · [`7035fb6`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/7035fb6)
- cobra.tf and quicksell.store key page links — Issue [#115](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/115) · PR [#123](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/123) · [`84ba997`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/84ba997)
- loadout.tf links for item visualization — Issue [#104](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/104) · PR [#124](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/124) · [`2f40e49`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/2f40e49)
- **copyClipboard** (Steam inventory) as its own script — Issue [#117](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/117) · [`38f2a7b`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/38f2a7b)
- Unusual effect backgrounds on Steam trade offer pages (**tradeOfferEffectBackground**, **unusualEffectBackground**) — Issue [#131](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/131) · PR [#134](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/134) · [`99e6435`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/99e6435)
- **itemAttributeIcons** (Steam inventory): icons for killstreak, festivized, australium, craftability, non-tradable, non-marketable and more — Issue [#20](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/20) · PR [#136](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/136) · [`7567842`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/7567842)
- Project website on GitHub Pages, plus CI workflows that build the extension and the website — Issue [#56](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/56) · PR [#140](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/140) · [`d45b0c2`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/d45b0c2) [`27b1222`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/27b1222)

### Updated
- Shared constants across the project — Issue [#37](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/37) · PR [#40](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/40) · [`0851c7a`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/0851c7a)
- scrap.tf itemLinks default text — Issue [#41](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/41) · PR [#42](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/42) · [`fb9cc0c`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/fb9cc0c)
- Trade summary (**showTradeDetails**) now also on incoming trade offers — Issue [#43](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/43), [#2](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/2) · PR [#49](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/49) · [`0aff6b3`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/0aff6b3)
- Item link generation centralized in `utils/` with more websites — Issue [#54](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/54) · PR [#58](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/58) · [`401d441`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/401d441) [`4be651f`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/4be651f)
- stntrading.eu scripts reworked; `links2Backpack` renamed to **itemLinks** — Issue [#55](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/55) · PR [#59](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/59) · [`09c40ac`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/09c40ac) [`63337b8`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/63337b8)
- Item information helpers moved to `utils/` — Issue [#89](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/89) · PR [#91](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/91) · [`39da0b6`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/39da0b6)
- tradeOfferPanel: item search and bulk-add — Issue [#96](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/96) · PR [#98](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/98) · [`82fd306`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/82fd306)
- inventoryCurrencyCounter now uses inventoryFetchBridge — Issue [#105](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/105) · PR [#107](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/107) · [`47ae89e`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/47ae89e)
- itemLinks scripts hand the heavy lifting to `utils/itemLinks.js`; scrap.tf copy button and click-driven lookup; killstreak sheen/killstreaker search on backpack.tf — Issue [#94](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/94) · PR [#120](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/120) · [`66436a0`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/66436a0) [`b847d64`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/b847d64) [`d11958d`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/d11958d) [`08a61aa`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/08a61aa) [`b6fe265`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/b6fe265) [`654f8a5`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/654f8a5) [`eed2520`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/eed2520) [`1d7fa5b`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/1d7fa5b)
- Metal calculation moved to `utils/tf2Currency.js`, weapon currency (0.05 ref), bulk mode in the calculator — Issue [#118](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/118) · PR [#121](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/121) · [`a0dc08a`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/a0dc08a) [`261581f`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/261581f) [`662fa5c`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/662fa5c)
- itemLinks script and all constants centralized — Issue [#128](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/128) · PR [#129](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/129) · [`eb22a94`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/eb22a94)
- New Unusual effects from the Halloween 2026 update — [`91bbcf9`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/91bbcf9)
- Smaller store package: one logo, leftover images removed — Issue [#119](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/119) · PR [#139](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/139) · [`ee73bc2`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/ee73bc2) [`786a837`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/786a837)
- Reorganized `public/icons` and `public/logos` — [`cf2ecca`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/cf2ecca) [`6177578`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/6177578)
- Docs: utils README — Issue [#125](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/125) · PR [#126](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/126) · [`fd75bdf`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/fd75bdf)
- Docs: script READMEs updated — Issue [#132](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/132) · PR [#133](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/133) · [`648c393`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/648c393)
- Docs: long comments shortened, all script headers standardized — Issue [#97](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/97) · PR [#138](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/138) · [`fb0c02f`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/fb0c02f)
- Docs: new promotional images for all scripts — [`b0c14bd`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/b0c14bd)
- Docs: README improvement — Issue [#141](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/141) · PR [#142](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/142) · [`6648150`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/6648150)

### Fixed
- Partner links no longer break the Steam UI — [`1b01433`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/1b01433)
- addKSButtons only appears on the right pages and items (removed from newUI) — Issue [#53](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/53) · PR [#61](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/61) · [`306a381`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/306a381) [`ba4386c`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/ba4386c) [`95eb1ae`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/95eb1ae)
- filterSpecialListings when searching for a killstreak item — Issue [#57](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/57) · PR [#72](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/72) · [`cd4078e`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/cd4078e)
- addKSButtons missing on festive weapons — Issue [#62](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/62) · PR [#67](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/67) · [`71e6b72`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/71e6b72) [`d50a2d3`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/d50a2d3)
- Error message on currency metal backpack.tf pages — Issue [#65](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/65) · PR [#68](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/68) · [`a5232ec`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/a5232ec)
- stntrading.eu quality identifier and festive weapons — Issue [#66](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/66) · PR [#69](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/69) · [`3308639`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/3308639)
- inventoryCurrencyCounter with custom Steam URLs — Issue [#73](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/73) · PR [#76](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/76) · [`7bc677e`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/7bc677e)
- Case/crate links on stntrading.eu, mannco.store and Skinport — Issue [#78](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/78) · PR [#90](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/90) · [`1e81061`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/1e81061)
- First Steam inventory item not getting the scripts — Issue [#81](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/81) · PR [#88](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/88) · [`1570db8`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/1570db8)
- Inventory buttons showing for other games — Issue [#83](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/83) · PR [#86](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/86) · [`0620f28`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/0620f28)
- List on backpack.tf showing in other users' inventories — Issue [#85](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/85) · PR [#87](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/87) · [`02ff86c`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/02ff86c)
- Script rename in steamcommunity.com — Issue [#92](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/92) · PR [#93](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/93) · [`0491bac`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/0491bac)
- Steam itemLinks for items with a name tag — Issue [#116](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/116) · [`7d8ab3e`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/7d8ab3e)
- Ambiguous crate series numbers in itemLinks — Issue [#108](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/108) · PR [#120](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/120) · [`9829dd6`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/9829dd6)
- Unusuals across all scripts, including oneClickOffer for Unusuals — Issue [#52](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/52), [#114](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/114) · PR [#130](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/130) · [`cc351f7`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/cc351f7) [`d9dc0fa`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/d9dc0fa)
- Unusuals without an effect line and Unusualifiers — Issue [#135](https://github.com/Franciscoborges2002/tf2TradingUtils/issues/135) · PR [#137](https://github.com/Franciscoborges2002/tf2TradingUtils/pull/137) · [`60d83b5`](https://github.com/Franciscoborges2002/tf2TradingUtils/commit/60d83b5)

---

## [1.2.0] - 2026-05-02
 
### Added
- showTradeDDetails script
- pageContext script
- filterSpecialItems script for backpack.tf

### Updated
- New popup UI redesign
  - Active/inactive status badge — blue (`#395C78`) when scripts are loaded, red (`#9D312F`) when extension is not active on the page
  - Script rows now show the script name and a GitHub icon link side by side
  - Host label displayed under the extension title in the header

### Fixed
- Fixed `Uncaught SyntaxError: Identifier 'EXT_SCRIPT_INFO' has already been declared` error caused by both `steamcommunity.com/content.js` and `steamTradeOffer/content.js` being injected on `steamcommunity.com/profiles/*` pages simultaneously
  - Removed `https://steamcommunity.com/profiles/*` from `steamTradeOffer` content script matches in `manifest.json` — trade offer scripts should only run on trade offer pages

## [1.1.1] - 2026-02-14
I lost the changnes I was doing, when I was transitioning OS :(
### Added
- Added botRep script on steamcommunity.com and tradeoffers scripts folders
- Added itemLinks script on steamcommunity.com scripts folder
- Published extension on firefox

### Updated
- Added steamdb.info in steamLinks script
- Better handling itemLinks in scrap.tf

## [1.1.0] - 2025-11-24
### Added
- Script scrapHoverItemLinks for scrap.tf website
- Script partnerLinks for steam trade helper
- Script links2Backpack (stntrading.eu) now supports unusal linking to backpack.tf websites
- Popup to the extension to showcase the current scripts that were loaded

### Updated
- Minor changes
  - Added script in stntrading.eu README.md, links2Backpack
  - Changed script name scrapItemsLinks -> scrapItemsTableLinks
  - Changed script folder steamTradeHelper -> steamTradeOffer
  - Updated steamTradeOffer with the script
  - Added filter to don't load the scripts for subdomains in scrap.tf and backpack.tf
- content.js (scrap.tf script router) updated to have the new script
- Added screenshots of the scripts in /public/promotional

---

## [1.0.1] - 2025-09-24
### Added
- Script Router for all scritps
- Added addKSButtons in backpack.tf old UI
- Added Stntrading.eu items page to backpack.tf

### Updated
- steamLinks
  - Added posts.tf link

---

## [1.0.0] - 2025-09-10
### Added
- Initial release of TF2TradingUtils in chrome web store.
- Support for Scrap.tf and stntrading.eu (basic integration).
- Support for steam profile scripts:
  - Easily navigate through the TF2 trading profiles of an user.
