# AKHSS Mock

Ten AKHSS practice tests, a responsive website, and an iPhone app.

## Website

The complete static website is in `website/dist`. Open `index.html` to view the library, or serve it with:

```sh
python3 -m http.server 8080 --directory website/dist
```

Visit http://localhost:8080. Attempts are not saved across reloads or leaving a test. Day labels follow the original filenames.

For GitHub Pages, run the included deployment workflow after selecting **GitHub Actions** in repository **Settings → Pages → Build and deployment → Source**. The workflow publishes `website/dist`.

On an iPhone, open the published website in Safari, then choose **Share → Add to Home Screen**.

### Install & offline

The website is an installable web app (PWA). On iPhone/iPad, an **Install app** button and a step-by-step guide (Share → Add to Home Screen) appear automatically. Chrome/Edge on Android and desktop show the browser's native install prompt.

A service worker (`website/dist/sw.js`) saves every page, the Tailwind and html2pdf scripts (self-hosted in `website/dist/vendor/`) and the Google Fonts after the first online visit, so the whole site works offline. **When you change any file in `website/dist`, bump `VERSION` in `sw.js`** so installed copies download the update.

## Deploy on Vercel

Import `Samie-ub/akhss-mock` into Vercel. Keep the Root Directory at the repository root (`.`). The included `vercel.json` selects the Other framework preset, skips the build step, and serves `website/dist`. Click Deploy; no environment variables are needed.

## iPhone app

Open `ios/AKHSSPractice.xcodeproj` in Xcode. Follow [installation instructions](ios/README.md) to sign and install on your iPhone. Requires iOS 17 or later.

## Source files

The HTML files at the repository root are the unmodified originals. Website copies add navigation to the practice library. The app bundles separate copies. Both copies fix two original Day 6 syntax errors (unescaped quotes and a stray digit).

## Verification

The unsigned iPhone build passed. Website links, inline JavaScript syntax, and bundled test contents were checked locally. Browser preview and device testing were unavailable in the build environment.
