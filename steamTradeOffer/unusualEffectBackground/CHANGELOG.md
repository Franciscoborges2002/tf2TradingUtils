## Version 1.0.0

* Added Unusual effect backgrounds on trade offer pages (/tradeoffer/new/ and a sent/received offer's own page) — each Unusual item's own particle effect drawn behind its icon, in both inventories and in the trade slots, same as on the inventory page
* The hovered item's tooltip also shows the effect behind its big icon
* Fixed: the tooltip effect could stay blank — Steam fills the reused tooltip while it's still hidden, so the effect is now sized from the icon box itself instead of measured once the icon is visible
* Fixed: the page bridge failed to load ("Identifier 'TF2_APPID' has already been declared") because it shared the page's global scope with pageContext — it now runs in its own scope
* Fixed: non-Unusual items whose description mentions an effect (e.g. Halloween cases listing "Unusual Effect: Flor de Muerto") got that effect too — only items whose own quality is Unusual (Strange Unusuals included) are painted now, in the inventories, trade slots and tooltip
* Fixed: the tooltip effect never showed on the trade offer page — its tooltip is Steam's newer React one (#trade_hover, hashed class names, none of the classic tooltip's ids), now read by its content: the "Unusual Effect" line, the largest image (the item icon) and the Unusual-purple item name
* Fixed: on the trade offer page the tooltip effect sat off to the right of the item — it was centered on the full-width icon area instead of the icon; it's now positioned from the icon itself (size still follows the "Unusual effect background size" setting)
* Fixed: after hovering an Unusual, the next (normal) item's tooltip could keep the Unusual's effect — the effect was painted once the icon finished loading, even if the tooltip had moved on; it now only paints if the tooltip still shows that item
