# LapCompare

A fast, client-side laptop recommendation and comparison web app built with **Vite**, **React 18**, and **plain CSS custom properties**.

## Features

- **6 User Profiles**: Gamer, Student, Coder, Business professional, Creator, and Traveller — each with tailored spec weights.
- **Plain-Language Verdict**: Live `aria-live` recommendation naming the top match and its two biggest strengths in one sentence.
- **Custom Priorities Mode**: Fine-tune weights (0–5) for price, CPU, GPU, RAM, storage, battery, weight, and rating to re-rank live.
- **Live Budget & Spec Filters**: Budget slider (₹30,000–₹2,00,000), brand, minimum RAM, minimum storage, max weight, search, and sort (with a mobile bottom sheet).
- **Head-to-Head & Compare Tray**: Compare up to 3 laptops side by side with green/coral row highlights, relative bars, weighted match score, value-for-money score (points per ₹10,000), and an inline SVG radar chart.
- **SVG Performance Meters**: Every laptop card includes an inline SVG performance meter (`1–10`) alongside its profile match score.
- **Amazon / Flipkart Link Lookup**: Paste an Amazon or Flipkart product link to match its URL text against the 36-laptop catalog and inspect its specs (no external network requests or scraping).
- **Automated Laptop Help Assistant**: Local, rule-based chat assistant that answers plain-English questions about budgets, use cases, specs, and model comparisons using only `src/data/laptops.js` and `src/utils/scoring.js`.
- **Wishlist, Recent & Shareable URLs**: Saved in `localStorage` (with `try/catch`) and encoded in the URL hash (`#p=...&c=...`) so any comparison link can be shared and restored.
- **Light & Dark Theme**: Follows `prefers-color-scheme` by default with a manual toggle.

> **Note:** All laptop prices in INR (₹) are approximate retail estimates for comparison purposes.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deploy to GitHub Pages

1. Ensure `base: './'` is set in `vite.config.js` (already configured).
2. Build the static bundle:
   ```bash
   npm run build
   ```
3. Push your repository to GitHub and configure **Settings → Pages** to deploy from the `dist/` folder (via GitHub Actions `actions/upload-pages-artifact` + `actions/deploy-pages`, or by publishing `dist/` to the `gh-pages` branch).
