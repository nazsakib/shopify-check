# 🔍 Shopify Check

**One-click diagnostic for Shopify stores — built for support reps.**

Paste nothing. Install no extension. Works in **Chrome, Edge, Brave and Firefox**.

Open any merchant Shopify store, click the **Shopify Check** bookmark, and a full-height panel opens on the right with the answer — in plain English, with the fix under each problem.

> **Made for Zepto Product Personalizer (PPLR) support**, but useful for any Shopify store check.

## What it checks

### 1. 🛍️ Product details — first
- Product name (big, readable), ID, handle, vendor, type — one labelled row each
- Big price with compare-at struck through, availability, variants, images
- Tags as chips — first 8 shown, the rest behind “Show all tags”
- Variants, variant options, images
- Selected variant from `?variant=` — price, stock, availability

*If you run it on a non-product page, it tells you to re-run it on the exact product page.*

### 2. 💜 Zepto Product Personalizer (PPLR)
- Is the PPLR script loading? Lists the exact script URLs
- Duplicate PPLR script? (causes double price / double options)
- Are PPLR options on the page? How many fields, and their labels — e.g. *Your Name / Initials, Choose Font, Inside Laptop Compartment (+299)*
- Live preview present?
- Personalize button / PPLR Add to Cart button present?
- Any error or failed call mentioning PPLR / Zepto, with file name and URL
- **Cart properties — the proof it worked:** does the cart item actually save the personalization (Name, Font, add-ons)? Includes a *Re-check cart* button to test after Add to Cart
- Hidden products (`PPLR_HIDDEN_PRODUCT`) flagged

**Common PPLR fixes it tells you:**
- Not showing → Theme Editor → App embeds → turn ON Zepto Product Personalizer, save. Check the product is configured in Product Options.
- Price wrong → check price add-ons in the product editor, and Cart Transform vs hidden-product method.
- Add to Cart adds but cart stays empty → Settings → Functionality → Add to Cart action, try *Sync with theme* or *Stay on page*.
- Live preview missing → check preview image and Design settings.

### 3. ⚡ Loading time — Lighthouse-type
- Score 0–100 + grade (A / B / C / D), with the reason
- Timeline: TTFB, First Paint, FCP, LCP, DOM ready, Full Load, CLS, long JS tasks
- **What is causing the slowness** — named, in plain words: slowest file, largest file, heavy images, heavy JS, third-party share, too many requests, render-blocking scripts
- Slowest scripts (top 5), largest files (top 5), breakdown by type (JS / CSS / Images / Fonts / Fetch), and who is loading the most by domain

*The score is a rough Lighthouse-style score calculated from the same numbers — not Google's official Lighthouse number. Use it to rank causes.*

### 4. 🛍️ Store & Errors
- Store name, theme name + ID, page type
- Broken files (404 / 500), JS errors with file + line, console warnings, failed fetches with URL
- Add to Cart button, cart link, cart working or not, page speed

## Install — 30 seconds, once, any browser

### Easiest: drag to install
1. Show your bookmarks bar: press `Ctrl + Shift + B`
2. Open [`drag-to-install.html`](drag-to-install.html) in your browser
3. Drag the big **🔍 Shopify Check** button to your bookmarks bar

### Manual: add the bookmark by hand
1. Show your bookmarks bar: `Ctrl + Shift + B`
2. Right-click the bookmarks bar → **Add page**
3. Name: `Shopify Check`
4. URL: paste the text from [`loader-bookmarklet.txt`](loader-bookmarklet.txt)

## Shortcut — type `sc` in any browser

The shortcut is **`sc`** — just two letters, in Chrome, Edge, Brave and Firefox. No extra app, no bookmark bar needed.

### Setup — once

**Firefox — use a keyword (this is the one that works best)**
1. Right-click the **Shopify Check** bookmark → **Properties**
2. Keyword: type `sc` → Save
3. Done — the bookmark can keep its full name.

**Chrome / Edge / Brave — there is no keyword field, rename instead**
Chrome does not have a keyword box for bookmarks, so do not look for one — rename the bookmark instead:
1. Right-click the **Shopify Check** bookmark → **Edit** (or open Bookmark Manager with `Ctrl + Shift + O`, find it, click the three dots → **Edit**)
2. Name: type `sc` → Save

### Use — every time
1. Open a merchant Shopify store (product page is best)
2. Press `Ctrl + L`, type `sc`, press `Enter`
3. A big 5-4-3-2-1 countdown appears in the centre of the screen. When it finishes, it disappears and the panel shows the results — start with the red rows.
4. Click **📋 Copy report** at the bottom to paste it straight into the ticket. There are also **💜 Copy PPLR only** and **⚡ Copy speed** buttons.

**Chrome tip:** if typing `sc` and pressing `Enter` searches Google instead of running the bookmark, press the `Down` arrow once to pick the bookmark suggestion, then `Enter`. Or type `@bookmarks`, press `Tab`, type `sc`, press `Enter` — that searches bookmarks only.

### Why `sc`?
A bookmarklet is just a bookmark — Chrome, Edge, Brave and Firefox do not give bookmarks a keyboard shortcut of their own. So the shortcut is the bookmark's name: type `sc` in the address bar and the browser finds it. Two letters is short enough to type every time, and it works the same in all four browsers, with the bookmark bar hidden.

## Use — 1 click, every time
1. Open a merchant Shopify store (product page is best)
2. Press `Ctrl + L`, type `sc`, press `Enter` — or click **sc** in your bookmarks bar, if you keep it showing
3. A big 5-4-3-2-1 countdown appears in the centre of the screen. When it finishes, it disappears and the panel shows the results — start with the red rows.
4. Click **📋 Copy report** at the bottom to paste it straight into the ticket. There are also **💜 Copy PPLR only** and **⚡ Copy speed** buttons.

## How it works

The bookmark is tiny (~282 characters). It only loads the full script from this repo via jsDelivr:

```
https://cdn.jsdelivr.net/gh/nazsakib/shopify-check@6ac1548d837b79253c391be4364fdbad243d8db8/shopify-diagnostic-v5.js
```

The full check is in [`shopify-diagnostic-v5.js`](shopify-diagnostic-v5.js). It runs only in your browser tab, only reads the page, and changes nothing on the store.

The loader is pinned to a specific commit (6ac1548d) because jsDelivr caches @main for hours and would keep serving the old script after an update. When the script is updated here, update the loader URL in loader-bookmarklet.txt and drag-to-install.html to the new commit, then re-drag the bookmark once.

## Files in this repo

| File | What it is |
|---|---|
| `shopify-diagnostic-v5.js` | The full check (v5) — Product first, PPLR, speed, errors |
| `loader-bookmarklet.txt` | The short bookmark code that loads the script |
| `drag-to-install.html` | Open in any browser, drag the button to your bookmarks bar |
| `README.md` | This file |

## For developers

- The script is a single self-contained IIFE, no dependencies, no build step.
- To test a change: paste the file in DevTools Console (F12 → Console) on a Shopify store, or update this repo and click the bookmark again (jsDelivr can take a few minutes to pick up a new version — add `?v=2` style cache-busting only if you need it immediately, or open the jsDelivr URL directly to purge).
- PPLR detection looks for scripts / elements matching `pplr`, `zepto`, `productpersonalizer`, and the events `pplrAppInitiated` / `pplrAddToCartCompleted`.

## License

MIT — free to use and adapt for support work.
