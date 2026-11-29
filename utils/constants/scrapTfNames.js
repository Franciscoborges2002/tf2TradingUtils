/**
 * scrap.tf item-name fixes: scrap.tf drops apostrophes, accents and some
 * "Taunt: "/"The " text from the names it shows, so these restore the
 * real TF2 names before any link is built from them.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 */

/**
 * `[scrap.tf text, real name]` pairs, checked in order: a name containing
 * the scrap.tf text is replaced by the real name as a whole. Pairs with
 * a quality word only fix that quality's version.
 */
export const SCRAP_TF_NAME_CORRECTIONS = Object.freeze([
  ["Vintage Bills Hat", "Vintage Bill's Hat"],
  ["Bills Hat", "Bill's Hat"],
  ["Battin a Thousand", "Taunt: Battin' a Thousand"],
  ["Flippin Awesome", "Taunt: Flippin' Awesome"],
  ["The Shred Alert", "The Shred Alert"],
  ["Soldiers Requiem", "Taunt: Soldier's Requiem"],
  ["Zoomin Broom", "Taunt: Zoomin' Broom"],
  ["Manns Mint", "A Mann's Mint"],
  ["Noble Hatters Violet", "Noble Hatter's Violet"],
  ["Operators Overalls", "Operator's Overalls"],
  ["The Color of a Gentlemanns Business Pants", "The Color of a Gentlemann's Business Pants"],
  ["Zepheniahs Greed", "Zepheniah's Greed"],
  ["Strange Part: Kills While Ubercharged", "Strange Part: Kills While Übercharged"],
  ["Strange Part: Medics Killed That Have Full", "Strange Part: Medics Killed That Have Full ÜberCharge"],
  ["Maxs Severed Head", "Max's Severed Head"],
  ["Towering Pillar Of Summer Shades", "Towering Pillar Of Summer Shades"],
  ["Mann Co. Directors Cut Reel", "Mann Co. Director's Cut Reel"],
  ["Smissmas 2015 Festive Gift", "Smissmas 2015 Festive Gift"],
  ["Gentle Mannes Service Medal", "Gentle Manne's Service Medal"],
  ["Scotsmanns Stagger", "Taunt: Scotsmann's Stagger"],
  ["Surgeons Squeezebox", "Taunt: Surgeon's Squeezebox"],
  ["Trackmans Touchdown", "Taunt: The Trackman's Touchdown"],
  ["Runners Rhythm", "Taunt: Runner's Rhythm"],
  ["Genuine Fan OWar", "Genuine Fan O'War"],
  ["Vintage Fan OWar", "Vintage Fan O'War"],
  ["Genuine Connivers Kunai", "Genuine Conniver's Kunai"],
  ["Vintage Connivers Kunai", "Vintage Conniver's Kunai"],
  ["Vintage Crusaders Crossbow", "Vintage Crusader's Crossbow"],
  ["Vintage Warriors Spirit", "Vintage Warrior's Spirit"],
  ["Vintage Fosters Facade", "Vintage Foster's Facade"],
  ["Fosters Facade", "Foster's Facade"],
  ["Vintage Stockbrokers Scarf", "Vintage Stockbroker's Scarf"],
  ["Stockbrokers Scarf", "Stockbroker's Scarf"],
  ["Vintage Scotsmans Skullcutter", "Vintage Scotsman's Skullcutter"],
  ["Genuine Quackenbirdt", "Genuine Quäckenbirdt"],
  ["The Quackenbirdt", "The Quäckenbirdt"],
  ["Quackenbirdt", "Quäckenbirdt"],
  ["Genuine Dashin Hashshashin", "Genuine Dashin' Hashshashin"],
  ["Horseless Headless Horsemanns Headtaker", "Unusual Horseless Headless Horsemann's Headtaker"],
  ["Taunt: Pooped Deck", "Taunt: The Pooped Deck"],
  ["Taunt: Scorchers Solo", "Taunt: Scorcher's Solo"],
  ["Taunt: Texas Truckin", "Taunt: Texas Truckin'"],
  ["Taunt: Homerunners Hobby", "Taunt: The Homerunner's Hobby"],
  ["Taunt: Profane Puppeteer", "Taunt: The Profane Puppeteer"],
  ["Taunt: Drunken Sailor", "Taunt: The Drunken Sailor"],
  ["Taunt: Doctors Defibrillators", "Taunt: Doctor's Defibrillators"],
  ["Taunt: Drunk Manns Cannon", "Taunt: Drunk Mann's Cannon"],
  ["Taunt: Texas Twirl Em", "Taunt: Texas Twirl 'Em"],
]);

/** scrap.tf's apostrophe-less "Collectors" quality word. */
export const SCRAP_TF_COLLECTORS_RE = /\bCollectors\b/;

/** A trailing "(Secondary)" scrap.tf adds to some weapon names. */
export const SCRAP_TF_SECONDARY_SUFFIX_RE = /\s*\(Secondary\)\s*$/;

/** Name parts of items scrap.tf's item bank only holds Non-Craftable. */
export const SCRAP_TF_NON_CRAFTABLE_NAME_PARTS = Object.freeze([
  "Key",
  "Squad Surplus Voucher",
  "Civilian Grade Stat Clock",
  "Festivizer",
  "Duck Journal",
]);
