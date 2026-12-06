/**
 * Fetches and caches a bundled SVG icon's markup (public/icons/<name>.svg),
 * for `innerHTML` so its `currentColor` follows the caller's CSS color.
 *
 * Only usable from files loaded as ES modules (anything dynamically
 * imported via a router's content.js) — see utils/constants/README.md.
 *
 * @param {string} name - icon file name, no ".svg" extension (e.g. "copy", "check")
 * @returns {Promise<string>}
 */
const iconSvgPromises = new Map();
export function loadIconSvg(name) {
  if (!iconSvgPromises.has(name)) {
    iconSvgPromises.set(
      name,
      fetch(chrome.runtime.getURL(`public/icons/${name}.svg`)).then((res) => res.text())
    );
  }
  return iconSvgPromises.get(name);
}
