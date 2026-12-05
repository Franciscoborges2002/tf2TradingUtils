## Version 1.0.0

* Added Unusual effect backgrounds to item tiles on the trade offers list (/tradeoffers/ and /tradeoffers/sent/) — each Unusual item's own particle effect drawn behind its icon, same as on the inventory page
* The hovered item's tooltip also shows the effect behind its big icon
* Fixed: the tooltip effect could stay blank — Steam fills the reused tooltip while it's still hidden, so the effect is now sized from the icon box itself instead of measured once the icon is visible
* Fixed: the tooltip painted an effect for non-Unusual items whose description mentions one (e.g. a Halloween case) — it now checks the item name is shown in Unusual quality first
* Fixed: after hovering an Unusual, the next (normal) item's tooltip could keep the Unusual's effect — the effect was painted once the icon finished loading, even if the tooltip had moved on; it now only paints if the tooltip still shows that item
