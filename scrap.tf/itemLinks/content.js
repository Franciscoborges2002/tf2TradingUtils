/* 
@TF2TradingUtils
Description:
Utility module that generates Backpack.tf Stats, Classifieds, and Wiki links 
based on hovered item attributes. Supports:
- Quality detection (Unique, Vintage, Strange)
- Killstreak prefixes (KS / S. KS / P. KS)
- Craftability detection
- Australium identification
- Strange Part safety (does not strip "Strange Part:" names)
This script is injected via the extension router and powers the dynamic tooltip links.

Link:
https://github.com/Franciscoborges2002/tf2TradingUtils/tree/main/scrap.tf/scrapHoverItemLinks
*/

import { COLOR_PANEL_BG, SITE_BRAND_COLORS } from "../../utils/constants/colors.js";
import { TF2_KS_SHEEN_IDS, TF2_KS_KILLSTREAKER_IDS, TF2_QUALITY, TF2_QUALITY_NAMES_BY_ID } from "../../utils/constants/tf2Economy.js";
import { TF2_KILLSTREAK_TIERS_LONGEST_FIRST, TF2_NAME_WORDS } from "../../utils/constants/tf2ItemNames.js";
import { applyNameCorrections, ksPrefixFor, parseSteamItemName } from "../../utils/tf2ItemName.js";
import { SCRAP_TF_NAME_CORRECTIONS } from "../../utils/constants/scrapTfNames.js";
import { steamMarketUrl, backpackStatsUrl, backpackClassifiedsUrl, mannCoStoreUrl, marketplaceTfUrl, merchantTfUrl, gladiatorTfUrl, pricedbUrl, liquidTfUrl, skinportUrl, crateTfUrl, loadoutTfUrl, wikiUrl, resolveItemLinks } from "../../utils/itemLinks.js";
import { resolveCrateAttributes } from "../../utils/tf2ItemSchema.js";
import { getUnusualEffectId } from "../../utils/unusualEffects.js";
import { getSettings } from "../../utils/settings.js";
import { loadIconSvg } from "../../utils/icons.js";

// A distinct accent color per destination site, so the row reads as a
// set of different places rather than one undifferentiated button mass
// — same pattern as the other itemLinks scripts' own LINK_ACCENTS.
const LINK_ACCENTS = {
  "Bp Stats": SITE_BRAND_COLORS.backpackTf,
  "Specific Bp Classifieds": SITE_BRAND_COLORS.backpackTf,
  "mannco.store": SITE_BRAND_COLORS.manncoStore,
  "skinport.com": SITE_BRAND_COLORS.skinport,
  "marketplace.tf": SITE_BRAND_COLORS.marketplaceTf,
  "crate.tf": SITE_BRAND_COLORS.crateTf,
  "merchant.tf": SITE_BRAND_COLORS.merchantTf,
  "gladiator.tf": SITE_BRAND_COLORS.gladiatorTf,
  "pricedb.io": SITE_BRAND_COLORS.pricedb,
  "liquid.tf": SITE_BRAND_COLORS.liquidTf,
  "loadout.tf": SITE_BRAND_COLORS.loadoutTf,
  "Steam Market": SITE_BRAND_COLORS.steam,
  "Wiki": SITE_BRAND_COLORS.wiki,
};

/** Copies the item's display name to the clipboard, briefly swapping the button's icon to a checkmark (same copy/check icons stntrading.eu/copyClipboard uses) to confirm it worked. */
function copyNameToClipboard(name, btn, copySvg, checkSvg) {
  navigator.clipboard.writeText(name)
    .then(() => {
      btn.innerHTML = checkSvg;
      btn.classList.add("tf2utils-mini-modal-copy-btn--done");
      setTimeout(() => {
        btn.innerHTML = copySvg;
        btn.classList.remove("tf2utils-mini-modal-copy-btn--done");
      }, 1200);
    })
    .catch((err) => console.warn("[TF2Utils] Failed to copy name:", err));
}

export function addItemLinks() {
  // Inject CSS
  const style = document.createElement("style");
  style.textContent = `
    #tf2utils-mini-modal{
      position:fixed;
      left:12px;
      bottom:12px;
      z-index:2147483647;
      padding:10px 12px;
      border-radius:10px;
      background: ${COLOR_PANEL_BG};
      color:#fff;
      border:1px solid #2a2a2a;
      box-shadow:0 8px 20px rgba(0,0,0,.35);
      font:12px/1.4 system-ui,Segoe UI,Roboto,Helvetica,Arial;
      max-width:260px;
      display:block;
    }
    #tf2utils-mini-modal .tf2utils-mini-modal-name{ font-weight:700; margin-bottom:8px; display:flex; align-items:center; gap:6px; }
    #tf2utils-mini-modal .tf2utils-mini-modal-name-text{ overflow-wrap:anywhere; }
    #tf2utils-mini-modal .tf2utils-mini-modal-btns{ display:flex; gap:8px; flex-wrap:wrap; padding: 4px; }
    #tf2utils-mini-modal .btn{
      border:1px solid #2e2e2e;
      background: #352f2cff;
      color:#eaeaea;
      padding:5px 8px;
      border-radius:6px;
      text-decoration:none;
      font-size:12px;
    }
    #tf2utils-mini-modal .btn:hover{ background: ${COLOR_PANEL_BG}; }
    #tf2utils-mini-modal .tf2utils-mini-modal-copy-btn{
      display:inline-flex;
      align-items:center;
      justify-content:center;
      flex-shrink:0;
      width:24px;
      height:24px;
      padding:0;
      cursor:pointer;
    }
    /* [hidden] alone loses to the rule above (higher specificity: id +
       class beats a bare attribute selector), so the copy button stayed
       visible with no item selected — this wins the tie back. */
    #tf2utils-mini-modal .tf2utils-mini-modal-copy-btn[hidden]{ display:none; }
    #tf2utils-mini-modal .tf2utils-mini-modal-copy-btn svg{ display:block; }
    #tf2utils-mini-modal .tf2utils-mini-modal-copy-btn--done{ color:#2e8b40; }
  `;
  document.head.appendChild(style);

  // Create the persistent modal
  const modal = document.createElement("div");
  modal.id = "tf2utils-mini-modal";
  modal.innerHTML = `
    <div class="tf2utils-mini-modal-name">
      <span class="tf2utils-mini-modal-name-text">Middle-click or Ctrl+click an item…</span>
      <button type="button" class="btn tf2utils-mini-modal-copy-btn" title="Copy item name" aria-label="Copy item name" hidden></button>
    </div>
    <div class="tf2utils-mini-modal-btns"></div>
  `;
  document.documentElement.appendChild(modal);

  // Loaded once and cached (loadIconSvg() itself caches per icon name
  // too) — by the time the user middle-clicks/ctrl-clicks an item, this
  // has almost always already resolved, so updateModal() below can use
  // it synchronously instead of re-awaiting on every click.
  const copyBtn = modal.querySelector(".tf2utils-mini-modal-copy-btn");
  let copySvg = "";
  let checkSvg = "";
  Promise.all([loadIconSvg("copy"), loadIconSvg("check")])
    .then(([copy, check]) => {
      copySvg = copy;
      checkSvg = check;
      copyBtn.innerHTML = copySvg;
    })
    .catch((err) => console.warn("[TF2Utils] Failed to load copy icon:", err));

  function updateModal(itemName, itemEl) {
    const nameText = modal.querySelector(".tf2utils-mini-modal-name-text");
    const classBtns = modal.querySelector(".tf2utils-mini-modal-btns");

    // Killstreak tier, Festivized and Non-Craftable don't always show up
    // as literal text in the tooltip name (same issue as Genuine
    // quality) — add them if missing. Order: Non-Craftable, then
    // Festivized, then Killstreak tier, then the item name.
    const { prefix: ksPrefix } = getKillstreakInfo(itemEl);
    const isUncraftItem = itemEl.classList.contains("uncraft") || isUncraftable();
    let displayName = itemName;
    if (ksPrefix && !displayName.includes(ksPrefix.trim())) displayName = ksPrefix + displayName;
    if (isFestivized() && !displayName.includes(TF2_NAME_WORDS.FESTIVIZED)) displayName = `${TF2_NAME_WORDS.FESTIVIZED} ${displayName}`;
    if (isUncraftItem && !displayName.includes(TF2_NAME_WORDS.NON_CRAFTABLE) && !displayName.includes(TF2_NAME_WORDS.UNCRAFTABLE)) {
      displayName = `${TF2_NAME_WORDS.NON_CRAFTABLE} ${displayName}`;
    }
    nameText.textContent = displayName;
    copyBtn.hidden = false;
    copyBtn.onclick = () => copyNameToClipboard(displayName, copyBtn, copySvg, checkSvg);
    classBtns.innerHTML = "";

    buildLinks(itemName, itemEl)
      .then((links) => {
        links.forEach(({ label, href }) => {
          const btn = document.createElement("a");
          btn.className = "btn";
          btn.textContent = label;
          btn.href = href;
          btn.target = "_blank";
          btn.style.borderLeft = `3px solid ${LINK_ACCENTS[label] || "#999"}`;
          classBtns.appendChild(btn);
        });
      })
      .catch((err) => console.warn("[TF2Utils] Failed to build item links:", err));
  }

  // Confirms the tooltip container exists on this page at all.
  const selectedHoverEl = document.querySelector(".hover-over");
  if (!selectedHoverEl) {
    console.warn("[TF2Utils] Scrap.tf hover-over not found.");
    return;
  }

  // Updates the modal when the user middle-clicks or ctrl/cmd-clicks an
  // item — nothing needs tracking between events, since the click
  // itself lands on the item, unlike a separate hover-driven flow.
  document.addEventListener(
    "mousedown",
    (e) => {
      const item = e.target.closest(".item.hoverable");
      if (!item) return;

      //Check eaither if is pressing the mouse wheel or the control
      //CtrlKey: Windows/linux, metaKey: Mac
      const isActivate =
        e.button === 1 || (e.button === 0 && (e.ctrlKey || e.metaKey));
      //Verify if one of the 2 options were pressed in order to update the modal
      if (!isActivate) return;

      const selectedHoverEl = document.querySelector(".hover-over");
      if (!selectedHoverEl) return;

      // tooltip must be visible (Scrap uses display:none)
      if (selectedHoverEl.style.display === "none") return;

      const titleSpan = selectedHoverEl.querySelector(".hover-over-title span");
      const titleDiv = selectedHoverEl.querySelector(".hover-over-title");

      const rawName = (
        titleSpan?.textContent ||
        titleDiv?.textContent ||
        ""
      ).trim();
      // scrap.tf drops accents/apostrophes from some names (e.g. "Quackenbirdt") — restored before anything uses it.
      const itemName = applyNameCorrections(rawName, SCRAP_TF_NAME_CORRECTIONS);

      if (!itemName) return;

      // update modal
      updateModal(itemName, item);

      // prevent auto-scroll(mouse wheel)  or redirection to new page(ctrl)
      e.preventDefault();
    },
    true
  );
}

/**
 * @brief Parses a hovered scrap.tf item into the bare schema name plus every ItemLinkOptions attribute, from its CSS classes, tooltip title and tooltip content lines.
 * @param itemName The hover tooltip's title text.
 * @param itemEl The hovered/clicked item element.
 * @return {Promise<{name: string, quality: string, craftable: boolean, ksTier: number, australium: boolean, festivized: boolean, effectId: (string|null), effectName: (string|null), crateNumber: (string|number|null), isAmbiguousSeries: boolean, ksSheen: (number|undefined), ksKillstreaker: (number|undefined)}>} The parsed attributes.
 */
async function parseItemAttributes(itemName, itemEl) {
  const qualityClass = [...itemEl.classList].find((c) => /^quality\d+$/.test(c));
  const quality = TF2_QUALITY_NAMES_BY_ID[qualityClass?.slice("quality".length)] ?? TF2_QUALITY.UNIQUE;
  const effectName = quality === TF2_QUALITY.UNUSUAL ? getUnusualEffectName() : null;

  const { tier: ksTier } = getKillstreakInfo(itemEl);
  const sheenName = getSheenName();
  const killstreakerName = getKillstreakerName();
  const craftable = !(itemEl.classList.contains("uncraft") || isUncraftable());

  const dataTitle = itemEl.getAttribute("data-title") || "";
  const australium = itemName.includes(TF2_NAME_WORDS.AUSTRALIUM) || dataTitle.includes(TF2_NAME_WORDS.AUSTRALIUM);

  const { name } = parseSteamItemName(itemName, quality);
  const { crateNumber, isAmbiguousSeries } = await resolveCrateAttributes(itemName, name);
  const effectId = effectName ? await getUnusualEffectId(effectName) : null;

  return {
    name,
    quality,
    craftable,
    ksTier,
    australium,
    festivized: isFestivized(),
    effectId,
    effectName,
    crateNumber,
    isAmbiguousSeries,
    ksSheen: sheenName ? TF2_KS_SHEEN_IDS[sheenName] : undefined,
    ksKillstreaker: killstreakerName ? TF2_KS_KILLSTREAKER_IDS[killstreakerName] : undefined,
  };
}

/**
 * @brief Builds every reference link for the hovered item from its parsed attributes.
 * @param itemName The hover tooltip's title text.
 * @param itemEl The hovered/clicked item element.
 * @return {Promise<Array<{label: string, href: string}>>} The links that resolved to a URL.
 */
async function buildLinks(itemName, itemEl) {
  const settings = await getSettings();
  const attrs = await parseItemAttributes(itemName, itemEl);
  const options = { ...attrs, next: settings.bpTfVersion === "next" };
  const { name, quality } = attrs;

  return resolveItemLinks([
    { label: "Bp Stats", href: backpackStatsUrl(name, quality, options) },
    { label: "loadout.tf", href: loadoutTfUrl(name, quality, options) },
    { label: "Specific Bp Classifieds", href: backpackClassifiedsUrl(name, quality, options) },
    { label: "mannco.store", href: mannCoStoreUrl(name, quality, options) },
    { label: "skinport.com", href: skinportUrl(name, quality, options) },
    { label: "marketplace.tf", href: marketplaceTfUrl(name, quality, options) },
    { label: "crate.tf", href: crateTfUrl(name, quality, options) },
    { label: "merchant.tf", href: merchantTfUrl(name, quality, options) },
    { label: "gladiator.tf", href: gladiatorTfUrl(name, quality, options) },
    { label: "pricedb.io", href: pricedbUrl(name, quality, options) },
    { label: "liquid.tf", href: liquidTfUrl(name, quality, options) },
    { label: "Steam Market", href: steamMarketUrl(name, quality, options) },
    { label: "Wiki", href: settings.showWikiLink ? wikiUrl(name, quality, options) : null },
  ]);
}

/**
 * @brief Reads an item's killstreak tier from its "killstreak<tier>" CSS class.
 * @param itemEl The hovered/clicked item element.
 * @return {{prefix: string, tier: number}} The tier's name prefix (e.g. "Professional Killstreak ") and number; `{prefix: "", tier: 0}` when it has none.
 */
function getKillstreakInfo(itemEl) {
  const tier = TF2_KILLSTREAK_TIERS_LONGEST_FIRST
    .map((entry) => entry.tier)
    .find((t) => itemEl.classList.contains(`killstreak${t}`)) ?? 0;
  return { prefix: ksPrefixFor(tier), tier };
}

/**
 * The currently-visible hover tooltip's content element, or null if
 * there isn't one — shared by isFestivized(), isUncraftable() and
 * getUnusualEffectName(), which all read indicator lines out of it
 * (Festivized/Uncraftable/"Effect: X" are none of them part of the
 * item's own name — see isFestivized() for why).
 */
function getHoverContentEl() {
  const selectedHoverEl = document.querySelector(".hover-over");
  if (!selectedHoverEl || selectedHoverEl.style.display === "none") return null;
  return selectedHoverEl.querySelector(".hover-over-content");
}

/**
 * "Festivized" isn't part of the item's name at all (unlike Strange/
 * Australium/etc.) — it's a separate indicator line inside the hover
 * tooltip's content, e.g. `<span style="color:#FFD700;">Festivized</span>`.
 */
function isFestivized() {
  const contentEl = getHoverContentEl();
  return contentEl ? contentEl.textContent.includes(TF2_NAME_WORDS.FESTIVIZED) : false;
}

/**
 * Same story as isFestivized() — "Uncraftable" isn't part of the name
 * either (e.g. Duck Journal's title is just "Duck Journal"), it's
 * `<span style="color:rgba(231, 76, 60, 0.8);">Uncraftable</span>`
 * inside the hover tooltip's content.
 */
function isUncraftable() {
  const contentEl = getHoverContentEl();
  return contentEl ? contentEl.textContent.includes(TF2_NAME_WORDS.UNCRAFTABLE) : false;
}

/** Hover tooltip content as plain text — <br> converted to newlines, every other tag stripped, shared by every single-line extractor below. */
function getHoverContentText() {
  const contentEl = getHoverContentEl();
  if (!contentEl) return null;
  return contentEl.innerHTML
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .trim();
}

/** One "<label>: <value>" line out of the hover tooltip's content, e.g. getHoverContentLine("Sheen") -> "Team Shine". */
function getHoverContentLine(label) {
  const text = getHoverContentText();
  if (!text) return null;
  const match = text.match(new RegExp(`^${label}:\\s*(.+)$`, "im"));
  return match ? match[1].trim() : null;
}

/* Function to extract the effect name */
function getUnusualEffectName() {
  return getHoverContentLine("Effect");
}

/** The killstreak sheen name, e.g. "Team Shine" (Specialized/Professional Killstreak items only). */
function getSheenName() {
  return getHoverContentLine("Sheen");
}

/**
 * The killstreaker effect name, e.g. "Flames" 
 */
function getKillstreakerName() {
  return getHoverContentLine("Killstreaker");
}
