# Contributing to Meridian

Welcome! Meridian is free and open-source software licensed under the **GNU General Public License v3.0 (GPL-3.0)**. Community contributions—new quiz packs, map boundary fixes, translations, accessibility improvements, and bug fixes—are warmly encouraged.

## How to Contribute

1. **Fork the repository** on GitHub and clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/Meridian.git
   cd Meridian
   npm install
   ```
2. **Create a feature branch** for your change:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Run the app locally** at `http://localhost:3000`:
   ```bash
   npm run dev
   ```
4. **Verify types and unit tests** before committing:
   ```bash
   npm run lint
   npx --yes tsx --test src/game/quizEngine.test.ts src/game/mapViewport.test.ts src/game/atlasLookup.test.ts src/utils/sourceExport.test.ts
   npm run build
   ```
5. **Open a Pull Request** describing what changed and why.

## Licensing Agreement

By submitting a contribution to this repository, you agree that your changes are licensed under the **GNU General Public License v3.0** (`LICENSE`), meaning anyone who distributes or sells modified versions must also provide their complete corresponding source code under the same license.
