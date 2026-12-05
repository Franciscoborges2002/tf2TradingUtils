# Version 1.0.0 (v1.3.0)

- Added package-extension.sh - packages the extension into a `.zip` for Chrome Web Store / Firefox Add-ons submission, stripping CHANGELOG.md/README.md/INSTALL.md/.gitignore/public/promotional (store-listing screenshots, never referenced by any runtime code)/.github (CI workflows, issue templates)/website (the project's landing page) and keeping LICENSE
- Added checkItemAttributeTexts.mjs - checks the per-language Steam texts in `utils/constants/itemAttributeTexts.js` (every language has every entry, samples match their patterns, no pattern too broad)