# 🔍 Shopify Check

**One-click diagnostic for Shopify stores — built for support reps.**

Paste nothing. Install no extension. Works in **Chrome, Edge, Brave and Firefox**.

Open any merchant Shopify store, click the **Shopify Check** bookmark, and a full-height panel opens on the right with the answer — in plain English, with the fix under each problem.

> **Made for Zepto Product Personalizer (PPLR) support**, but useful for any Shopify store check.

## What it checks

### 1. 🛍️ Product details — first
- Product name, ID, handle, vendor, type and tags
- Price, compare-at price, available / sold out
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

## Shortcut — no typing at all

Browsers do not let a bookmark have its own keyboard shortcut, so the shortcut is done in two parts. Pick the one for your browser — the Windows one is the fastest.

### Windows — press `Ctrl + Alt + S` (recommended)
1. Install AutoHotkey v2 (free) from https://www.autohotkey.com/
2. Double-click [`shopify-check-shortcut.ahk`](shopify-check-shortcut.ahk) in this repo to run it. It stays in your system tray.
3. On any merchant store, press **`Ctrl + Alt + S`**. It opens the address bar, types the bookmark name, picks it, and runs it. No typing, no bookmark bar.
4. Optional: to run it on every Windows start, put a copy of the `.ahk` file in your Startup folder (press `Win + R`, type `shell:startup`, Enter, paste the file there).
5. To change the keys, edit the `^!s::` line in the file (`^` = Ctrl, `!` = Alt, `+` = Shift, `#` = Win — e.g. `^+s` is Ctrl+Shift+S), then double-click the file again.

### Firefox — type `sc` instead of the full name
1. Right-click the **Shopify Check** bookmark → **Properties**
2. Keyword: type `sc` → Save
3. On any store, press `Ctrl + L`, type `sc`, press `Enter`.

### Chrome / Edge / Brave — type one letter
Rename the bookmark to just `s` (right-click it → Edit → Name: `s`). Then on any store, press `Ctrl + L`, type `s`, press `Enter`.

### Why you have to type the name at all
A bookmarklet is just a bookmark — Chrome, Edge, Brave and Firefox do not give bookmarks a keyboard shortcut of their own. That is why the Windows shortcut above uses AutoHotkey to press the keys for you, and why Firefox has the keyword trick. The bookmark bar can stay hidden in all cases.

## Use — 1 click, every time
1. Open a merchant Shopify store (product page is best)
2. Press **`Ctrl + Alt + S`** (Windows, with the shortcut file running), or click **Shopify Check** in your bookmarks bar, or press `Ctrl + L`, type `Shopify Check`, `Enter`
3. Wait 5 seconds. Read the panel — start with the red rows.
4. Click **📋 Copy report** at the bottom to paste it straight into the ticket. There are also **💜 Copy PPLR only** and **⚡ Copy speed** buttons.

## How it works

The bookmark is tiny (~282 characters). It only loads the full script from this repo via jsDelivr:

```
https://cdn.jsdelivr.net/gh/nazsakib/shopify-check@main/shopify-diagnostic-v5.js
```

The full check is in [`shopify-diagnostic-v5.js`](shopify-diagnostic-v5.js). It runs only in your browser tab, only reads the page, and changes nothing on the store.

When the script is updated here, everyone gets the new version automatically. No reinstall, no per-browser extension.

## Files in this repo

| File | What it is |
|---|---|
| `shopify-diagnostic-v5.js` | The full check (v5) — Product first, PPLR, speed, errors |
| `loader-bookmarklet.txt` | The short bookmark code that loads the script |
| `drag-to-install.html` | Open in any browser, drag the button to your bookmarks bar |
| `shopify-check-shortcut.ahk` | Windows shortcut — press Ctrl+Alt+S to run the check, no typing |
| `README.md` | This file |

## For developers

- The script is a single self-contained IIFE, no dependencies, no build step.
- To test a change: paste the file in DevTools Console (F12 → Console) on a Shopify store, or update this repo and click the bookmark again (jsDelivr can take a few minutes to pick up a new version — add `?v=2` style cache-busting only if you need it immediately, or open the jsDelivr URL directly to purge).
- PPLR detection looks for scripts / elements matching `pplr`, `zepto`, `productpersonalizer`, and the events `pplrAppInitiated` / `pplrAddToCartCompleted`.

## License

MIT — free to use and adapt for support work.
