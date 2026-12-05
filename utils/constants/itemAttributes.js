/**
 * Item attributes shown as small icons on Steam item tiles — what each
 * one is called, which icon (public/icons/<icon>.svg) and color it uses.
 * Listed in display order: a tile shows them left to right, most
 * important first, and folds the rest into "+N".
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

import { KS_TIER_COLORS } from "./colors.js";

export const ITEM_ATTRIBUTE = Object.freeze({
  SPELL: "spell",
  KILLSTREAK: "killstreak",
  NAME_TAG: "nameTag",
  DESCRIPTION_TAG: "descriptionTag",
  PAINT: "paint",
  STRANGE_PART: "strangePart",
  FESTIVIZED: "festivized",
  UNCRAFTABLE: "uncraftable",
  UNTRADABLE: "untradable",
  UNMARKETABLE: "unmarketable",
});

/** Display settings per attribute, in display order. */
export const ITEM_ATTRIBUTE_DISPLAY = Object.freeze([
  { key: ITEM_ATTRIBUTE.SPELL, label: "Halloween spell", icon: "attr-spell", color: "#B8FF4A" },
  { key: ITEM_ATTRIBUTE.KILLSTREAK, label: "Killstreak", icon: "attr-killstreak", color: KS_TIER_COLORS.professional },
  { key: ITEM_ATTRIBUTE.NAME_TAG, label: "Name tag", icon: "attr-name-tag", color: "#E8D4A2" },
  { key: ITEM_ATTRIBUTE.DESCRIPTION_TAG, label: "Description tag", icon: "attr-description-tag", color: "#E8D4A2" },
  { key: ITEM_ATTRIBUTE.PAINT, label: "Painted", icon: "attr-paint", color: "#E86FB5" },
  { key: ITEM_ATTRIBUTE.STRANGE_PART, label: "Strange parts", icon: "attr-strange-part", color: "#CF6A32" },
  { key: ITEM_ATTRIBUTE.FESTIVIZED, label: "Festivized", icon: "attr-festivized", color: "#7FD36A" },
  { key: ITEM_ATTRIBUTE.UNCRAFTABLE, label: "Uncraftable", icon: "attr-uncraftable", color: "#E05A4F" },
  { key: ITEM_ATTRIBUTE.UNTRADABLE, label: "Not tradable", icon: "attr-untradable", color: "#E05A4F" },
  { key: ITEM_ATTRIBUTE.UNMARKETABLE, label: "Not marketable", icon: "attr-unmarketable", color: "#E0A84F" },
]);

/** Killstreak icon color per tier (1 Killstreak, 2 Specialized, 3 Professional). */
export const KILLSTREAK_TIER_ICON_COLORS = Object.freeze({
  1: KS_TIER_COLORS.killstreak,
  2: KS_TIER_COLORS.specialized,
  3: KS_TIER_COLORS.professional,
});

/** At most this many icons per tile; the rest fold into "+N". */
export const MAX_ITEM_ATTRIBUTE_ICONS = 4;
