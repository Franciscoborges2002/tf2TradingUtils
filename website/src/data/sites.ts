/** One version of a script on a site with several UIs (e.g. backpack.tf's classic and new site). */
export interface ScriptVariant {
  label: string;
  githubPath: string;
  image?: string;
  /** Only when it differs from the script's own description. */
  description?: string;
}

export interface ScriptInfo {
  slug: string;
  name: string;
  description: string;
  githubPath: string;
  image?: string;
  /** Per-UI versions; a single entry means the script only exists on that UI. */
  variants?: ScriptVariant[];
}

/** What the script panel shows: the script, with the chosen variant's fields applied. */
export interface ResolvedScript {
  description: string;
  githubPath: string;
  image?: string;
}

/**
 * @brief Applies one of a script's variants over its own fields.
 * @param script The script.
 * @param variantIndex The chosen variant; out of range falls back to the first.
 * @return The description, GitHub path and image to show.
 */
export function resolveScript(script: ScriptInfo, variantIndex: number): ResolvedScript {
  const variant = script.variants?.[variantIndex] ?? script.variants?.[0];
  return {
    description: variant?.description ?? script.description,
    githubPath: variant?.githubPath ?? script.githubPath,
    image: variant ? variant.image : script.image,
  };
}

export interface SiteInfo {
  name: string;
  letter: string;
  color: string;
  textColor: string;
  desc: string;
  scripts: ScriptInfo[];
}

const GITHUB_BASE = "https://github.com/Franciscoborges2002/tf2TradingUtils/blob/main";

export function githubUrl(githubPath: string): string {
  return `${GITHUB_BASE}/${githubPath}`;
}

export function changelogUrl(githubPath: string): string {
  return `${GITHUB_BASE}/${githubPath}/CHANGELOG.md`;
}

export const siteOrder = [
  "Scrap.tf",
  "Backpack.tf",
  "Stntrading.eu",
  "Steamcommunity.com",
  "Steam Trade Offers",
] as const;

export const siteData: Record<(typeof siteOrder)[number], SiteInfo> = {
  "Scrap.tf": {
    name: "Scrap.tf",
    letter: "S",
    color: "#c0c0c0",
    textColor: "#201C1A",
    desc: "Item links to Backpack.tf, Stntrading.eu and other marketplaces, in the table list and on the items.",
    scripts: [
      {
        slug: "itemLinks",
        name: "Item Links",
        description:
          "Middle-click or Ctrl+click an item for links to Backpack.tf stats and classifieds, loadout.tf (Unusuals), Mannco.store, Skinport, Marketplace.tf, crate.tf, the Steam Market and the wiki.",
        githubPath: "scrap.tf/itemLinks",
        image: "promotional/scrap.tf/itemLinks.png",
      },
      {
        slug: "scrapItemsTableLinks",
        name: "Scrap Items Table Links",
        description:
          "Adds Backpack.tf, Stntrading.eu, Merchant.tf and Gladiator.tf links under each item in the item bank table.",
        githubPath: "scrap.tf/scrapItemsTableLinks",
        image: "promotional/scrapItemsTableLinks.png",
      },
    ],
  },
  "Backpack.tf": {
    name: "Backpack.tf",
    letter: "B",
    color: "#B35112",
    textColor: "#fff",
    desc: "Killstreak navigation, special listing filters, one-click trade offers and extra links — on the classic and the new site.",
    scripts: [
      {
        slug: "addKSButtons",
        name: "Add KS Buttons",
        description:
          "Adds 4 buttons to navigate to the other killstreak variants of that item.",
        githubPath: "backpack.tf/oldUI/addKSButtons",
        variants: [{ label: "Classic", githubPath: "backpack.tf/oldUI/addKSButtons", image: "promotional/backpack.tf/oldUI/addKSButtons.png" }],
      },
      {
        slug: "filterSpecialListings",
        name: "Filter Special Listings",
        description:
          "Hides listings with spells or strange parts attached, with a toggle to show them again.",
        githubPath: "backpack.tf/oldUI/filterSpecialListings",
        variants: [
          { label: "Classic", githubPath: "backpack.tf/oldUI/filterSpecialListings", image: "promotional/backpack.tf/oldUI/filterSpecialListings.png"  },
          { label: "New", githubPath: "backpack.tf/newUI/filterSpecialListings", image: "promotional/backpack.tf/newUI/filterSpecialListings.png"  },
        ],
      },
      {
        slug: "oneClickOffer",
        name: "One Click Offer",
        description:
          "Adds a button that sends the trade offer with the correct currency automatically.",
        githubPath: "backpack.tf/oldUI/oneClickOffer",
        variants: [
          { label: "Classic", githubPath: "backpack.tf/oldUI/oneClickOffer", image: "promotional/backpack.tf/oldUI/oneClickOffer.png" },
          {
            label: "New",
            githubPath: "backpack.tf/newUI/oneClickOffer",
            description:
              "Adds a button that sends the trade offer with the correct currency automatically, on BOT listings with a Steam trade-offer link.",
            image: "promotional/backpack.tf/newUI/oneClickOffer.png"
          },
        ],
      },
      {
        slug: "itemLinks",
        name: "Item Links",
        description:
          "Adds Mannco.store, Stntrading.eu, Skinport, crate.tf and loadout.tf links to the item popover, plus key market links for keys.",
        githubPath: "backpack.tf/oldUI/itemLinks",
        variants: [
          { label: "Classic", githubPath: "backpack.tf/oldUI/itemLinks", image: "promotional/backpack.tf/oldUI/itemLinks.png" },
          {
            label: "New",
            githubPath: "backpack.tf/newUI/itemLinks",
            description:
              "Adds Backpack.tf stats, Mannco.store, Stntrading.eu, Skinport, crate.tf and loadout.tf links to the item tooltip, plus key market links for keys.",
            image: "promotional/backpack.tf/newUI/itemLinks.png"
          },
        ],
      },
      {
        slug: "profileLinks",
        name: "Profile Links",
        description: "Adds a liquid.tf store button to a user's profile page.",
        githubPath: "backpack.tf/oldUI/profileLinks",
        variants: [
          { label: "Classic", githubPath: "backpack.tf/oldUI/profileLinks", image: "promotional/backpack.tf/oldUI/profileLinks.png" },
          {
            label: "New",
            githubPath: "backpack.tf/newUI/profileLinks",
            description:
              "Adds Rep.TF, posts.tf, Backpack.tf Forums, Steam Community and liquid.tf links to a user's profile, always visible instead of only on hover.",
            image: "promotional/backpack.tf/newUI/profileLinks.png"
          },
        ],
      },
    ],
  },
  "Stntrading.eu": {
    name: "Stntrading.eu",
    letter: "St",
    color: "#395C78",
    textColor: "#fff",
    desc: "Copy item name to clipboard, quick links to Backpack.tf and other marketplaces.",
    scripts: [
      {
        slug: "copyClipboard",
        name: "Copy Name Clipboard",
        description:
          "Copies the name of the item to the clipboard via an icon next to the item name.",
        githubPath: "stntrading.eu/copyClipboard",
        image: "promotional/stntrading.eu/copyClipboard.png",
      },
      {
        slug: "itemLinks",
        name: "Item Links",
        description:
          "Provides links to Backpack.tf, loadout.tf, Mannco.store, Skinport, Marketplace.tf, crate.tf, Gladiator.tf, Pricedb.io, liquid.tf, the Steam Market and the wiki for the item page.",
        githubPath: "stntrading.eu/itemLinks",
        image: "promotional/stntrading.eu/itemLinks.png",
      },
    ],
  },
  "Steamcommunity.com": {
    name: "Steamcommunity.com",
    letter: "Sc",
    color: "#9D312F",
    textColor: "#fff",
    desc: "Inventory tools, Unusual effects, item links, trade offer helpers and external links on profiles.",
    scripts: [
      {
        slug: "acceptTradeOffers",
        name: "Accept Trade Offers",
        description:
          "Adds an Accept Offer button to each incoming offer, so you don't have to open the offer to accept it.",
        githubPath: "steamcommunity.com/acceptTradeOffers",
        image: "promotional/steamcommunity.com/acceptTradeOffers.png",
      },
      {
        slug: "botRep",
        name: "Bot Rep",
        description:
          "Shows whether an account is a registered trading bot, and its trustability.",
        githubPath: "steamcommunity.com/botRep",
        image: "promotional/steamcommunity.com/botRep.png",
      },
      {
        slug: "copyClipboard",
        name: "Copy Name Clipboard",
        description:
          "Adds a copy icon next to the item name in the inventory that copies its real name.",
        githubPath: "steamcommunity.com/copyClipboard",
        image: "promotional/steamcommunity.com/copyClipboard.png",
      },
      {
        slug: "groupTradeItems",
        name: "Group Trade Items",
        description: "Groups the same items together and shows a counter for each.",
        githubPath: "steamcommunity.com/groupTradeItems",
        image: "promotional/steamcommunity.com/groupTradeItems.png",
      },
      {
        slug: "inventoryCurrencyCounter",
        name: "Inventory Currency Counter",
        description:
          "Shows a live keys/metal/earbuds count and total value for your TF2 inventory.",
        githubPath: "steamcommunity.com/inventoryCurrencyCounter",
        image: "promotional/steamcommunity.com/inventoryCurrencyCounter.png",
      },
      {
        slug: "itemAttributeIcons",
        name: "Item Attribute Icons",
        description:
          "Shows small icons on each inventory item for what it has: spells, killstreak, name/description tag, paint, strange parts, Festivized, uncraftable, not tradable/marketable.",
        githubPath: "steamcommunity.com/itemAttributeIcons",
        image: "promotional/steamcommunity.com/itemAttributeIcons.png",
      },
      {
        slug: "itemDescriptionToggle",
        name: "Item Description Toggle",
        description: "Adds a button to hide or show an item's long description in the inventory.",
        githubPath: "steamcommunity.com/itemDescriptionToggle",
        image: "promotional/steamcommunity.com/itemDescriptionToggle.png",
      },
      {
        slug: "itemLinks",
        name: "Item Links",
        description:
          "Shows Steam Market, Mannco.store, Skinport, Stntrading.eu, Backpack.tf, loadout.tf, Marketplace.tf and crate.tf links for the selected inventory item, plus a \"List on backpack.tf\" button.",
        githubPath: "steamcommunity.com/itemLinks",
        image: "promotional/steamcommunity.com/itemLinks.png",
      },
      {
        slug: "profileLinks",
        name: "Profile Links",
        description:
          "Shows useful external TF2 website links on a Steam profile, and for the trade partner of each trade offer and trade history entry.",
        githubPath: "steamcommunity.com/profileLinks",
        image: "promotional/ownSteamLinks.png",
      },
      {
        slug: "tradeOfferCurrency",
        name: "Trade Offer Currency",
        description:
          "Shows each side's currency total for every trade on the trade offers and trade history pages.",
        githubPath: "steamcommunity.com/tradeOfferCurrency",
        image: "promotional/steamcommunity.com/tradeOfferCurrency.png",
      },
      {
        slug: "tradeOfferEffectBackground",
        name: "Trade Offer Effect Background",
        description:
          "Shows each Unusual's particle effect behind its icon on the trade offers pages.",
        githubPath: "steamcommunity.com/tradeOfferEffectBackground",
        image: "promotional/steamcommunity.com/tradeOfferEffectBackground.png",
      },
      {
        slug: "unusualEffectBackground",
        name: "Unusual Effect Background",
        description:
          "Shows each Unusual's particle effect behind its icon in the inventory and the item panel.",
        githubPath: "steamcommunity.com/unusualEffectBackground",
        image: "promotional/steamcommunity.com/unusualEffectBackground.png",
      },
      {
        slug: "inventoryFetchBridge",
        name: "Inventory Fetch Bridge",
        description:
          "Utility script that reads the inventory data Steam already loads, so other scripts can use it.",
        githubPath: "steamcommunity.com/inventoryFetchBridge",
      },
    ],
  },
  "Steam Trade Offers": {
    name: "Steam Trade Offers",
    letter: "T",
    color: "#6b6259",
    textColor: "#fff",
    desc: "Partner links, trade summaries, Unusual effects and item links on the trade-offer page.",
    scripts: [
      {
        slug: "botRep",
        name: "Bot Rep",
        description:
          "Shows whether an account is a registered trading bot, and its trustability.",
        githubPath: "steamTradeOffer/botRep",
        image: "promotional/steamTradeOffer/botRep.png",
      },
      {
        slug: "itemLinks",
        name: "Item Links",
        description:
          "Adds Backpack.tf, Stntrading.eu, Mannco.store, Skinport, Marketplace.tf and crate.tf links to each item's \"...\" menu.",
        githubPath: "steamTradeOffer/itemLinks",
        image: "promotional/steamTradeOffer/itemLinks.png",
      },
      {
        slug: "partnerLinks",
        name: "Partner Links",
        description: "Shows useful partner links on the trade page.",
        githubPath: "steamTradeOffer/partnerLinks",
        image: "promotional/steamTradeOffer/partnerLinks.png",
      },
      {
        slug: "showTradeDetails",
        name: "Show Trade Details",
        description:
          "Shows trade items and details, making a summary of the whole trade.",
        githubPath: "steamTradeOffer/showTradeDetails",
        image: "promotional/steamTradeOffer/showTradeDetails.png",
      },
      {
        slug: "tradeOfferPanel",
        name: "Trade Offer Panel",
        description:
          "Panel of trade offer utilities: add currency, add copies of any item by name, add every visible item, and clear a side of the trade.",
        githubPath: "steamTradeOffer/tradeOfferPanel",
        image: "promotional/steamTradeOffer/tradeOfferPanel.png",
      },
      {
        slug: "unusualEffectBackground",
        name: "Unusual Effect Background",
        description:
          "Shows each Unusual's particle effect behind its icon, in both inventories and the trade slots.",
        githubPath: "steamTradeOffer/unusualEffectBackground",
        image: "promotional/steamTradeOffer/unusualEffectBackground.png",
      },
      {
        slug: "pageContext",
        name: "Page Context",
        description:
          "Utility script that loads the users' inventories so other scripts can read item information.",
        githubPath: "steamTradeOffer/pageContext",
      },
    ],
  },
};
