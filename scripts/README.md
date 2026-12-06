# Scripts

Developer tooling for this repo — not part of the extension itself (nothing here is referenced by `manifest.json` or loaded at runtime).

[changeLog](./CHANGELOG.md)

| Name | What it does | Link | Change log |
| ---- | ------------- | ---- | ---------- |
| package-extension | Packages the extension into a `.zip` ready for Chrome Web Store / Firefox Add-ons submission | [package-extension.sh](./package-extension.sh) | [changelog](./CHANGELOG.md) |
| checkItemAttributeTexts | Checks the per-language Steam texts used by the item attribute icons (`utils/constants/itemAttributeTexts.js`) | [checkItemAttributeTexts.mjs](./checkItemAttributeTexts.mjs) | [changelog](./CHANGELOG.md) |

## package-extension.sh

```
./scripts/package-extension.sh
```

Copies every git-tracked file into a clean staging directory — except `CHANGELOG.md`/`README.md`/`INSTALL.md`, `.gitignore`, `public/promotional/` (store-listing screenshots, not used by the extension itself), `public/logos/svg/` (only the README uses them), `scripts/` (developer tools), `.github/` (CI workflows, issue templates), and `website/` (the project's landing page) — then zips it with `manifest.json` at the archive's root, as both stores require.

Output: `dist/tf2TradingUtils-v<version>.zip`, versioned straight from `manifest.json`. `dist/` is gitignored.

Only considers git-tracked files, so local scratch files and editor configs are excluded automatically — but it packages whatever's currently on disk for those tracked files, uncommitted edits included, not just what's in `HEAD`. The script warns (without stopping) if the working tree isn't clean.

## checkItemAttributeTexts.mjs

```
node scripts/checkItemAttributeTexts.mjs
```

Run after adding or changing a language in `utils/constants/itemAttributeTexts.js` (steps in `utils/constants/README.md`, "Adding a Steam language"). For every language it checks that it defines the same entries as English, every `samples` line matches its own `pattern` (and captures a value when the pattern has a capture group), and no pattern also matches another entry's samples. Prints ✓/✗ per language and exits with code 1 on any problem.
