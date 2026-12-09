/* ============================================================================
   SHOPIFY CHECK v5 — PRODUCT FIRST + LIGHTHOUSE-TYPE LOADING ANALYSIS
   Order now:  1) Product details (top)  2) Zepto PPLR  3) Loading / Performance
               4) Store & Errors
   New in v5 — Loading, like Lighthouse:
   - Score 0-100 + grade (A/B/C/D) with the reason
   - Timeline: TTFB, First Paint, FCP, LCP, DOM ready, Full Load
   - Which script / file is loading slowly, how big, from which company
   - What is CAUSING the slowness: biggest files, third-party, render-blocking
     scripts, too many requests, long JS tasks, heavy images
   - Breakdown by type: JS / CSS / Images / Fonts / Fetch

   Use: F12 > Console, paste this whole file, Enter, wait 5 seconds
   (5s so LCP / long tasks settle). Panel is full-height on the right.
   ========================================================================== */
(async function shopifyCheckV5() {
  document.getElementById('shopify-check-panel')?.remove();
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const baseName = (u) => { try { return decodeURIComponent(new URL(u, location.href).pathname.split('/').pop() || u); } catch (e) { return String(u).split('/').pop(); } };
  const hostOf = (u) => { try { return new URL(u, location.href).hostname; } catch (e) { return 'same-site'; } };
  const kb = (n) => n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : n >= 1024 ? (n / 1024).toFixed(0) + ' KB' : (n || 0) + ' B';
  const sec = (ms) => (ms / 1000).toFixed(1) + 's';

  // ---- Capture errors / warnings / failed fetches ---------------------------
  const errors = [], warnings = [], fetchFails = [];
  const onErr = (e) => { const msg = e.message || (e.reason && (e.reason.message || String(e.reason))) || 'Unknown error'; errors.push({ msg: String(msg), file: String(e.filename || (e.target && e.target.src) || ''), line: e.lineno || '' }); };
  window.addEventListener('error', onErr, true);
  window.addEventListener('unhandledrejection', onErr);
  const origErr = console.error, origWarn = console.warn;
  console.error = function (...a) { try { warnings.push({ kind: 'console.error', text: a.map(x => typeof x === 'string' ? x : (x && x.message) || String(x)).join(' ') }); } catch (e) {} return origErr.apply(console, a); };
  console.warn = function (...a) { try { warnings.push({ kind: 'console.warn', text: a.map(x => typeof x === 'string' ? x : (x && x.message) || String(x)).join(' ') }); } catch (e) {} return origWarn.apply(console, a); };
  const origFetch = window.fetch;
  if (origFetch && !origFetch._scPatched) {
    const patched = function (...args) { const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || ''; return origFetch.apply(this, args).then((res) => { if (!res.ok) fetchFails.push({ url, status: res.status }); return res; }, (err) => { fetchFails.push({ url, status: 'NetworkError' }); throw err; }); };
    patched._scPatched = true; window.fetch = patched;
  }
  let pplrInitiated = false, pplrAdded = false;
  window.addEventListener('pplrAppInitiated', () => pplrInitiated = true);
  window.addEventListener('pplrAddToCartCompleted', () => pplrAdded = true);
  window.addEventListener('pplrAppBuild', () => pplrInitiated = true);

  // ---- Full-height sidebar shell -------------------------------------------
  const panel = document.createElement('div');
  panel.id = 'shopify-check-panel';
  panel.style.cssText = 'position:fixed;top:0;right:0;z-index:2147483647;width:470px;max-width:96vw;height:100vh;height:100dvh;background:#fff;color:#111;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.45;border-left:1px solid #e5e7eb;box-shadow:-12px 0 40px rgba(0,0,0,.22);display:flex;flex-direction:column;overflow:hidden;';
  panel.innerHTML = `
    <div id="sc-head" style="padding:14px 16px 10px;border-bottom:1px solid #e5e7eb;flex:none;background:#fff;cursor:move">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
        <div><div style="font-size:17px;font-weight:800">🔍 Shopify Check <span style="font-size:11px;color:#6b7280">v5 • Product first + Speed</span></div>
        <div style="color:#6b7280;font-size:12px;margin-top:2px">Full-height panel — drag header to move, Wide to widen.</div></div>
        <div style="display:flex;gap:6px;flex:none">
          <button id="sc-wide" title="Wider / narrower" style="border:1px solid #e5e7eb;background:#fff;border-radius:8px;padding:5px 9px;cursor:pointer;font-size:12px">↔ Wide</button>
          <button id="sc-min" title="Minimise" style="border:1px solid #e5e7eb;background:#fff;border-radius:8px;padding:5px 9px;cursor:pointer;font-size:12px">—</button>
          <button id="sc-close" title="Close" style="border:1px solid #e5e7eb;background:#fff;border-radius:8px;padding:5px 9px;cursor:pointer;font-size:12px">✕</button>
        </div>
      </div>
      <div id="sc-verdict" style="margin-top:10px;background:#f3f4f6;color:#374151;border-radius:10px;padding:10px 12px;font-weight:700">Checking…</div>
    </div>
    <div id="sc-body" style="padding:4px 16px 12px;overflow:auto;flex:1"><div style="color:#6b7280;padding:12px 0">Running checks…</div></div>
    <div id="sc-foot" style="flex:none;border-top:1px solid #e5e7eb;padding:10px 12px;background:#f9fafb;display:flex;gap:8px">
      <button id="sc-copy" style="flex:1;background:#111827;color:#fff;border:0;border-radius:10px;padding:11px;cursor:pointer;font-weight:700">📋 Copy report</button>
      <button id="sc-copy-pplr" style="flex:1;background:#4f46e5;color:#fff;border:0;border-radius:10px;padding:11px;cursor:pointer;font-weight:700">💜 Copy PPLR only</button>
      <button id="sc-copy-perf" style="flex:1;background:#0284c7;color:#fff;border:0;border-radius:10px;padding:11px;cursor:pointer;font-weight:700">⚡ Copy speed</button>
      <button id="sc-download" style="background:#fff;color:#111;border:1px solid #d1d5db;border-radius:10px;padding:11px 14px;cursor:pointer;font-weight:700">⬇</button>
    </div>`;
  document.body.appendChild(panel);
  (() => {
    const head = panel.querySelector('#sc-head'); let sx, sy, ox, oy, dragging = false;
    head.addEventListener('mousedown', (e) => { if (e.target.closest('button')) return; dragging = true; sx = e.clientX; sy = e.clientY; const r = panel.getBoundingClientRect(); ox = r.left; oy = r.top; panel.style.right = 'auto'; panel.style.left = ox + 'px'; panel.style.top = '0px'; });
    document.addEventListener('mousemove', (e) => { if (!dragging) return; panel.style.left = Math.max(0, ox + e.clientX - sx) + 'px'; });
    document.addEventListener('mouseup', () => dragging = false);
    let wide = false;
    panel.querySelector('#sc-wide').onclick = () => { wide = !wide; panel.style.width = wide ? '660px' : '470px'; };
    let min = false;
    panel.querySelector('#sc-min').onclick = () => { min = !min; panel.querySelector('#sc-body').style.display = min ? 'none' : ''; panel.querySelector('#sc-foot').style.display = min ? 'none' : ''; panel.style.height = min ? 'auto' : '100vh'; };
  })();

  // ---- Centred 5-4-3-2-1 countdown overlay --------------------------------
  // Big number in the middle of the screen (vertically + horizontally).
  // After 1 it is removed completely, then the panel results are shown.
  const cdOverlay = document.createElement('div');
  cdOverlay.id = 'shopify-check-countdown';
  cdOverlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(17,24,39,.45);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;';
  cdOverlay.innerHTML = '<div style="background:#fff;color:#111;border-radius:20px;padding:28px 36px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);min-width:260px"><div style="font-size:15px;font-weight:700;color:#374151">🔍 Shopify Check</div><div id="sc-countdown-num" style="font-size:84px;font-weight:800;line-height:1.1;color:#4f46e5">5</div><div style="font-size:13px;color:#6b7280">Checking the store…<br>Waiting for LCP / long tasks to settle</div><div style="height:8px;background:#e5e7eb;border-radius:999px;margin-top:16px;overflow:hidden"><div id="sc-countdown-bar" style="height:100%;width:0%;background:#4f46e5;border-radius:999px"></div></div></div>';
  document.body.appendChild(cdOverlay);
  const cdNum = cdOverlay.querySelector('#sc-countdown-num');
  const cdBar = cdOverlay.querySelector('#sc-countdown-bar');
  for (let n = 5; n >= 1; n--) {
    if (cdNum) cdNum.textContent = n;
    if (cdBar) cdBar.style.width = ((5 - n) / 5 * 100) + '%';
    await new Promise(r => setTimeout(r, 1000));
  }
  if (cdBar) cdBar.style.width = '100%';
  cdOverlay.remove();
  window.removeEventListener('error', onErr, true);
  window.removeEventListener('unhandledrejection', onErr);

  // ---- Basic info ------------------------------------------------------------
  const S = window.Shopify || {};
  const storeName = S.shop || location.hostname;
  const themeName = S.theme ? `${S.theme.name || '?'} (ID: ${S.theme.id || '?'})` : 'Unknown';
  const themeIdOnly = S.theme?.id ? String(S.theme.id) : '';
  const pageType = /\/products\//.test(location.pathname) ? 'Product page'
    : location.pathname === '/cart' ? 'Cart page'
    : /\/collections\//.test(location.pathname) ? 'Collection page'
    : location.pathname === '/' ? 'Homepage' : /checkout/.test(location.pathname) ? 'Checkout' : 'Other page';
  const productHandle = /\/products\/([^/?#]+)/.exec(location.pathname)?.[1] || '';
  const variantParam = new URLSearchParams(location.search).get('variant') || '';

  // ---- 1) PRODUCT DETAILS (TOP) ----------------------------------------------
  const prodItems = [];
  const prOk = (t, d, f) => prodItems.push({ s: 'ok', t, d, f: f || '' });
  const prWarn = (t, d, f) => prodItems.push({ s: 'warn', t, d, f: f || '' });
  const prFail = (t, d, f) => prodItems.push({ s: 'fail', t, d, f: f || '' });
  let productInfo = '', productTitle = '', productId = '', productData = null;
  if (productHandle) {
    try {
      const p = await (await fetch('/products/' + productHandle + '.js')).json();
      productTitle = p.title || ''; productId = String(p.id || '');
      const price = (p.price / 100).toLocaleString();
      const compare = p.compare_at_price ? (p.compare_at_price / 100).toLocaleString() : '';
      const cur = S.currency?.active || '';
      productData = { title: p.title || '', id: String(p.id || ''), handle: p.handle || '', vendor: p.vendor || '-', type: p.type || '-', price, compare, currency: cur, available: !!p.available, variants: p.variants?.length || 0, images: p.images?.length || 0, tags: p.tags || [] };
      productInfo = `${p.title} — ID ${p.id}, ${p.variants?.length || '?'} variant(s), price ${price} ${cur}${compare ? ' (was ' + compare + ' ' + cur + ')' : ''}`;
      prOk('Product', `${p.title}\nID: ${p.id}  •  Handle: ${p.handle}\nVendor: ${p.vendor || '-'}  •  Type: ${p.type || '-'}\nPrice: ${price} ${cur}${compare ? '  •  Compare at: ' + compare + ' ' + cur : ''}\nAvailable: ${p.available ? 'Yes' : 'No'}  •  Variants: ${p.variants?.length || '?'}  •  Images: ${p.images?.length || '?'}\nTags: ${(p.tags || []).join(', ') || '-'}`, '');
      const opts = (p.options || []).map(o => `${o.name}: ${(o.values || []).join(', ')}`).join('\n');
      if (opts) prOk('Product options (variants)', opts, '');
      if (variantParam) {
        const v = (p.variants || []).find(x => String(x.id) === variantParam);
        if (v) prOk('Selected variant', `${v.title} — ID ${v.id}\nPrice: ${(v.price / 100).toLocaleString()}  •  Available: ${v.available ? 'Yes' : 'No'}${v.inventory_quantity != null ? '  •  Stock: ' + v.inventory_quantity : ''}`, v.available ? '' : 'This variant is sold out — check if the merchant expects it to be buyable.');
        else prWarn('Selected variant', 'URL has ?variant=' + variantParam + ' but no matching variant was found.', 'The link may be old / wrong variant ID.');
      }
      if (!p.available) prWarn('Product availability', 'Product is marked unavailable (all variants sold out or draft).', 'Check inventory / status in Shopify admin. PPLR options will still show, but Add to Cart will fail.');
    } catch (e) { prFail('Product', 'Could not load product JSON for /products/' + productHandle + ' — ' + e.message, 'Check the product handle / URL. Try on the live product page.'); }
  } else {
    prWarn('No product on this page', pageType + ' — ' + location.pathname + '\nProduct details only show on a product page.', 'Re-run this script on the exact product page the merchant is reporting. Store / theme are below in Quick Copy.');
    prOk('Store', storeName, '');
    prOk('Theme', themeName, '');
  }

  // ---- 2) ZEPTO PPLR -----------------------------------------------------------
  const pplrItems = [];
  const pOk = (t, d, f) => pplrItems.push({ s: 'ok', t, d, f: f || '' });
  const pWarn = (t, d, f) => pplrItems.push({ s: 'warn', t, d, f: f || '' });
  const pFail = (t, d, f) => pplrItems.push({ s: 'fail', t, d, f: f || '' });
  const scripts = [...document.querySelectorAll('script[src]')].map(x => x.src);
  const pplrScripts = scripts.filter(s => /pplr|zepto|productpersonalizer|personalizer/i.test(s));
  const zeptoGlobals = Object.keys(window).filter(k => /pplr|zepto/i.test(k));
  const pplrEls = document.querySelectorAll('[class*="pplr"], [id*="pplr"], [class*="personalizer"], [data-pplr]');
  const pplrInputs = document.querySelectorAll('.pplr-v3 input, .pplr-v3 select, .pplr-v3 textarea, [class*="pplr"] input, [class*="pplr"] select, [class*="pplr"] textarea');
  if (pplrScripts.length) pOk('PPLR script loaded', pplrScripts.length + ' script(s):\n' + pplrScripts.map(s => '• ' + s).join('\n'), '');
  else pFail('PPLR script NOT loaded', 'No script with pplr / zepto / productpersonalizer in its URL was found.', 'Most common fix: Theme Editor > App embeds > turn ON Zepto Product Personalizer, Save. Then check the product is configured in Product Options. Also check you are on the LIVE theme.');
  if (pplrScripts.length > 1) { const dup = pplrScripts.filter((s, i) => pplrScripts.indexOf(s) !== i); if (dup.length) pWarn('Duplicate PPLR script', 'Same PPLR file loaded more than once:\n' + dup.join('\n'), 'Can cause double price / double options. Check theme code + app embed are not both loading it.'); }
  if (zeptoGlobals.length) pOk('PPLR code in browser', 'Found: ' + zeptoGlobals.slice(0, 8).join(', '), '');
  if (pplrInitiated) pOk('PPLR finished loading', 'Event pplrAppInitiated fired — options fully loaded.', '');
  else if (pplrEls.length) pWarn('PPLR init event not seen', 'PPLR elements are on the page, but pplrAppInitiated did not fire in the 5s after you pasted this. It may have fired BEFORE you pasted.', 'If options look broken, hard-reload (Ctrl+Shift+R) and paste immediately, or check Console for a PPLR error.');
  if (pplrEls.length) pOk('PPLR options on page', pplrEls.length + ' PPLR element(s), ' + pplrInputs.length + ' option field(s).', '');
  else if (pageType === 'Product page') pFail('No PPLR options on this product page', 'No .pplr element found.', '1) Is this product configured in Product Options?  2) App Embed ON?  3) App Block added in Products > Default product?  4) Right product / template?');
  else pWarn('No PPLR options on this page', 'No .pplr element found — normal if this is not a product page.', 'Re-run on the exact product page.');
  const addonEls = [...document.querySelectorAll('.pplr-v3 *, [class*="pplr"] *')].filter(el => el.children.length === 0 && /\(\+\s*[$₹£€]?\s*[\d,]+/.test(el.textContent || ''));
  const addonTexts = [...new Set(addonEls.map(el => el.textContent.trim()))].slice(0, 10);
  const labelEls = [...document.querySelectorAll('.pplr-v3 label, [class*="pplr"] label')].map(el => el.textContent.trim()).filter(Boolean);
  const optionSummary = [...new Set([...labelEls, ...addonTexts])].slice(0, 12);
  if (optionSummary.length) pOk('PPLR options found', optionSummary.join('\n'), '');
  else if (pplrEls.length) pWarn('PPLR options — labels not readable', 'PPLR is there, but option labels could not be read.', 'Open the product in Product Options > Customize and check options are saved / published.');
  const nameField = document.querySelector('.pplr-v3 input[type="text"], [class*="pplr"] input[type="text"]');
  const fontSelect = [...document.querySelectorAll('select')].find(s => /font/i.test((s.closest('div')?.textContent || '') + ' ' + (s.name || '')));
  if (nameField || fontSelect) pOk('Name / Font fields', [nameField ? 'Name text field: present' : '', fontSelect ? 'Font dropdown: present' : ''].filter(Boolean).join('\n'), '');
  const personalizeBtn = [...document.querySelectorAll('button')].find(b => /personalize/i.test(b.textContent || ''));
  if (personalizeBtn) pOk('Personalize button', 'Button found: "' + personalizeBtn.textContent.trim().slice(0, 60) + '" — Popup style.', 'If it does nothing, check for a PPLR error and popup settings.');
  const previewEl = document.querySelector('.pplr-v3 canvas, .pplr-v3 img, [class*="pplr"] canvas');
  if (previewEl) pOk('Live preview', 'Preview element found (' + previewEl.tagName.toLowerCase() + '). Type a name and check it draws on the photo.', '');
  else if (pplrEls.length) pWarn('Live preview not found', 'No PPLR canvas / preview image found.', 'Check Settings > Design > Live preview is ON, and the product has a preview image in the editor.');
  const pplrErrors = errors.filter(e => /pplr|zepto|personalizer/i.test(e.msg + ' ' + e.file));
  const pplrFetchFails = fetchFails.filter(f => /pplr|zepto|productpersonalizer|personalizer/i.test(f.url));
  if (pplrErrors.length || pplrFetchFails.length) {
    pFail('PPLR error / failed call', [...pplrErrors.slice(0, 3).map(e => e.msg + (e.file ? '\nFile: ' + e.file : '')), ...pplrFetchFails.slice(0, 3).map(f => 'Fetch failed: ' + f.status + ' — ' + f.url)].join('\n\n'), 'Copy this row to a developer with the file / URL. If the URL is productpersonalizer.com / zepto and it is 500 / NetworkError, the app server may be down or blocked. If CORS, server header issue.');
  } else if (pplrScripts.length) pOk('PPLR errors', 'No error mentioning PPLR / Zepto in the last 5 seconds.', '');
  let cartInfo = null;
  try {
    const cart = await (await fetch('/cart.js')).json(); cartInfo = cart;
    const itemsWithProps = (cart.items || []).filter(it => it.properties && Object.keys(it.properties).length);
    const hiddenItems = (cart.items || []).filter(it => it.product_type === 'PPLR_HIDDEN_PRODUCT');
    if (hiddenItems.length) pWarn('Hidden PPLR products in cart', hiddenItems.length + ' item(s) have type PPLR_HIDDEN_PRODUCT.', 'This is the "create a new product" pricing method. If hidden products show in collections / search, the theme needs the PPLR_HIDDEN_PRODUCT snippet.');
    if (itemsWithProps.length) pOk('Personalization saved in cart', itemsWithProps.length + ' cart item(s) have personalization.\nExample — ' + (itemsWithProps[0].title || 'item') + ':\n' + Object.entries(itemsWithProps[0].properties).slice(0, 8).map(([k, v]) => `${k}: ${v}`).join('\n'), 'Good — this proves PPLR saved the choices.');
    else if ((cart.items || []).length) pWarn('Cart has items, but NO personalization', (cart.items || []).length + ' item(s) in cart, none have PPLR properties.', 'Test: fill Name + an add-on, Add to Cart, then click "Re-check cart" below.');
    else pWarn('Cart is empty — PPLR not tested yet', 'Add a personalized product to cart, then click "Re-check cart" below.', 'Fill a name / option first, then Add to Cart.');
  } catch (e) { pFail('Cart check failed', 'Could not load /cart.js — ' + e.message, 'Try on the homepage.'); }

  // ---- 3) LOADING / PERFORMANCE — Lighthouse-type ------------------------------
  const perfItems = [];
  const fOk = (t, d, f) => perfItems.push({ s: 'ok', t, d, f: f || '' });
  const fWarn = (t, d, f) => perfItems.push({ s: 'warn', t, d, f: f || '' });
  const fFail = (t, d, f) => perfItems.push({ s: 'fail', t, d, f: f || '' });
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const paints = Object.fromEntries((performance.getEntriesByType('paint') || []).map(p => [p.name, p.startTime]));
  const lcpList = performance.getEntriesByType('largest-contentful-paint') || [];
  const lcp = lcpList.length ? lcpList[lcpList.length - 1] : null;
  const lcpMs = lcp ? lcp.startTime : null;
  const clsVal = (performance.getEntriesByType('layout-shift') || []).filter(e => !e.hadRecentInput).reduce((a, e) => a + (e.value || 0), 0);
  const longTasks = performance.getEntriesByType('longtask') || [];
  const longTotal = longTasks.reduce((a, t) => a + (t.duration || 0), 0);
  const resources = performance.getEntriesByType('resource') || [];
  const totalSize = resources.reduce((a, r) => a + (r.transferSize || 0), 0);
  const byType = {};
  resources.forEach(r => { const k = r.initiatorType || 'other'; byType[k] = byType[k] || { n: 0, size: 0, time: 0 }; byType[k].n++; byType[k].size += r.transferSize || 0; byType[k].time += r.duration || 0; });
  const byDomain = {};
  resources.forEach(r => { const h = hostOf(r.name); byDomain[h] = byDomain[h] || { n: 0, size: 0, time: 0 }; byDomain[h].n++; byDomain[h].size += r.transferSize || 0; byDomain[h].time = Math.max(byDomain[h].time, r.duration || 0); byDomain[h].totalTime = (byDomain[h].totalTime || 0) + (r.duration || 0); });
  const slowest = [...resources].sort((a, b) => b.duration - a.duration).slice(0, 8);
  const largest = [...resources].sort((a, b) => (b.transferSize || 0) - (a.transferSize || 0)).slice(0, 5);
  const slowScripts = resources.filter(r => r.initiatorType === 'script').sort((a, b) => b.duration - a.duration).slice(0, 5);
  const thirdPartySize = Object.entries(byDomain).filter(([h]) => !/shopify|myshopify/.test(h) && h !== location.hostname).reduce((a, [, v]) => a + v.size, 0);
  const thirdPartyShare = totalSize ? Math.round(thirdPartySize / totalSize * 100) : 0;

  // Score (simple Lighthouse-style heuristic — say so in the panel)
  let score = 100;
  if (lcpMs != null) { if (lcpMs > 4000) score -= 30; else if (lcpMs > 2500) score -= 15; }
  if (nav.loadEventEnd) { if (nav.loadEventEnd > 8000) score -= 30; else if (nav.loadEventEnd > 5000) score -= 20; else if (nav.loadEventEnd > 3000) score -= 10; }
  if (totalSize > 3 * 1048576) score -= 15; else if (totalSize > 2 * 1048576) score -= 10; else if (totalSize > 1048576) score -= 5;
  if (resources.length > 150) score -= 10; else if (resources.length > 100) score -= 5;
  if (longTotal > 1000) score -= 10; else if (longTotal > 500) score -= 5;
  if (clsVal > 0.25) score -= 10; else if (clsVal > 0.1) score -= 5;
  score = Math.max(0, Math.min(100, score));
  const grade = score >= 90 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'D';
  const gradeColor = score >= 90 ? '#059669' : score >= 70 ? '#65a30d' : score >= 50 ? '#b45309' : '#dc2626';

  const timeline = [
    `TTFB (server responds): ${nav.responseStart != null ? sec(nav.responseStart) : '?'}`,
    `First Paint: ${paints['first-paint'] != null ? sec(paints['first-paint']) : '?'}`,
    `First Contentful Paint (FCP): ${paints['first-contentful-paint'] != null ? sec(paints['first-contentful-paint']) : '?'}`,
    `Largest Contentful Paint (LCP): ${lcpMs != null ? sec(lcpMs) + (lcp && lcp.element ? ' — ' + (lcp.element.tagName || '').toLowerCase() : '') : 'not measured yet'}`,
    `DOM ready: ${nav.domContentLoadedEventEnd ? sec(nav.domContentLoadedEventEnd) : '?'}`,
    `Full load: ${nav.loadEventEnd ? sec(nav.loadEventEnd) : '?'}`,
    `Layout shift (CLS): ${clsVal.toFixed(3)} ${clsVal > 0.1 ? '(page jumps around — over 0.1 is bad)' : '(good, under 0.1)'}`,
    `Long JS tasks: ${longTasks.length} task(s), ${Math.round(longTotal)}ms total — these freeze the page`,
  ].join('\n');
  if (score >= 70) fOk('Speed score: ' + score + '/100  •  Grade ' + grade, timeline, '');
  else if (score >= 50) fWarn('Speed score: ' + score + '/100  •  Grade ' + grade, timeline, 'See "What is causing the slowness" below — fix the top 1-2 causes first.');
  else fFail('Speed score: ' + score + '/100  •  Grade ' + grade, timeline, 'See "What is causing the slowness" below — fix the top 1-2 causes first. This is a rough score (not Google Lighthouse), use it to rank causes, not as an official number.');

  // Causes — specific, named
  const causes = [];
  if (lcpMs != null && lcpMs > 2500) causes.push(`• LCP is slow (${sec(lcpMs)}). The biggest thing on screen loads late — usually a large hero / product image, or a slow script before it.`);
  if (slowest.length && slowest[0].duration > 2000) causes.push(`• Slowest file: ${baseName(slowest[0].name)} — ${sec(slowest[0].duration)} from ${hostOf(slowest[0].name)}. This one file alone delays the page.`);
  if (slowScripts.length && slowScripts[0].duration > 1500) causes.push(`• Slowest script: ${baseName(slowScripts[0].name)} — ${sec(slowScripts[0].duration)} from ${hostOf(slowScripts[0].name)}. Check if this app / script is needed on this page.`);
  if (largest.length && (largest[0].transferSize || 0) > 500 * 1024) causes.push(`• Largest file: ${baseName(largest[0].name)} — ${kb(largest[0].transferSize)} (${largest[0].initiatorType}). Compress / resize it.`);
  const imgTotal = byType.img ? byType.img.size : 0;
  if (imgTotal > 2 * 1048576) causes.push(`• Images are heavy: ${kb(imgTotal)} total for ${byType.img.n} images. Compress images / use WebP, smaller sizes.`);
  const jsTotal = byType.script ? byType.script.size : 0;
  if (jsTotal > 1048576) causes.push(`• JavaScript is heavy: ${kb(jsTotal)} total for ${byType.script.n} scripts. Too many apps / scripts on one page.`);
  if (thirdPartyShare > 50) causes.push(`• Third-party files are ${thirdPartyShare}% of all data — apps / pixels / chat widgets from other companies are doing most of the loading.`);
  if (resources.length > 100) causes.push(`• Too many requests: ${resources.length} files. Each file adds a wait — combine / remove unused apps.`);
  if (longTotal > 500) causes.push(`• JavaScript freezes the page for ${Math.round(longTotal)}ms in long tasks — a heavy script is blocking clicks / typing.`);
  const blockingScripts = [...document.querySelectorAll('head script[src]:not([async]):not([defer])')].slice(0, 5);
  if (blockingScripts.length) causes.push(`• Render-blocking scripts in <head> (${blockingScripts.length} shown): ${blockingScripts.map(s => baseName(s.src)).join(', ')} — these stop the page showing until they load. They should be async / defer, or moved down.`);
  if (!causes.length) causes.push('• No single big cause found — the page is reasonably fast. If the merchant still feels it is slow, check on their device / connection (mobile data is slower than your office Wi-Fi).');
  if (causes.length > 1 || (lcpMs != null && lcpMs > 2500) || (nav.loadEventEnd && nav.loadEventEnd > 5000)) fWarn('What is causing the slowness', causes.join('\n\n'), 'Fix in this order: 1) slowest / largest file, 2) third-party app causing it, 3) render-blocking script. Re-run after each fix to see the score move.');
  else fOk('What is causing the slowness', causes.join('\n\n'), '');

  fOk('Breakdown by type', Object.entries(byType).sort((a, b) => b[1].size - a[1].size).map(([k, v]) => `${k}: ${v.n} file(s), ${kb(v.size)}`).join('\n'), '');
  fOk('Slowest scripts (top 5)', slowScripts.length ? slowScripts.map(r => `${sec(r.duration)} — ${baseName(r.name)} (${hostOf(r.name)})`).join('\n') : 'No slow scripts found.', 'A script over 2s is the first suspect. Copy its name and check which app it belongs to.');
  fOk('Largest files (top 5)', largest.map(r => `${kb(r.transferSize || 0)} — ${baseName(r.name)} (${r.initiatorType}, ${hostOf(r.name)})`).join('\n'), '');
  const topDomains = Object.entries(byDomain).sort((a, b) => b[1].size - a[1].size).slice(0, 5);
  fOk('Who is loading the most? (by company / domain)', topDomains.map(([h, v]) => `${h}: ${v.n} file(s), ${kb(v.size)}`).join('\n'), 'If one non-Shopify domain is at the top and the page is slow, that app / pixel is the cause.');

  // ---- 4) STORE & ERRORS -------------------------------------------------------
  const allItems = [];
  const ok = (t, d, f) => allItems.push({ s: 'ok', t, d, f: f || '' });
  const warn = (t, d, f) => allItems.push({ s: 'warn', t, d, f: f || '' });
  const fail = (t, d, f) => allItems.push({ s: 'fail', t, d, f: f || '' });
  if (S.shop) ok('Shopify store', 'Store: ' + storeName, ''); else fail('Shopify store', 'Shopify info not found.', 'Check the URL. Try Incognito.');
  if (S.theme) ok('Theme', themeName, ''); else warn('Theme', 'Theme name not found.', 'Ask merchant for theme name. Test on Dawn.');
  ok('Page type', pageType + ' — ' + location.pathname, '');
  const failedRes = resources.filter(r => r.responseStatus >= 400).map(r => r.responseStatus + ' — ' + baseName(r.name));
  if (!failedRes.length) ok('Broken files', 'No 404 / 500 files found.', ''); else fail('Broken files', failedRes.slice(0, 5).join('\n'), 'Network tab > click the red file. 404 = missing file. 500 = server error.');
  const uniqErrors = [...new Map(errors.filter(e => !/ResizeObserver|Script error/i.test(e.msg)).map(e => [e.msg + '|' + e.file, e])).values()];
  if (!uniqErrors.length && !fetchFails.length) ok('Page errors', 'No JS errors in the last 5 seconds.', '');
  else fail('Page errors found (' + (uniqErrors.length + fetchFails.length) + ')', [...uniqErrors.slice(0, 4).map(e => e.msg + (e.file ? '\nFile: ' + e.file + (e.line ? '  line ' + e.line : '') : '')), ...fetchFails.slice(0, 3).map(f => 'Fetch failed: ' + f.status + ' — ' + f.url)].join('\n\n'), 'Copy this row. If the file is your app = app bug. If theme file = theme problem. If a fetch URL failed = that server / API is down or blocked.');
  const uniqWarns = [...new Set(warnings.map(w => w.text))].filter(t => t && !/ResizeObserver/i.test(t));
  if (uniqWarns.length) warn('Warnings (' + uniqWarns.length + ')', uniqWarns.slice(0, 5).join('\n'), 'Warnings usually do not break the store, but a PPLR warning here is worth reading.');
  else ok('Warnings', 'No console warnings captured in the last 5 seconds.', '');
  const hasAdd = !!document.querySelector('form[action*="/cart/add"], [name="add"], button[type="submit"]');
  if (hasAdd) ok('Add to Cart button', 'Found on this page.', ''); else warn('Add to Cart button', 'Not found on this page.', 'Normal on homepage. Check on a product page.');
  if (cartInfo) { const total = (cartInfo.total_price / 100).toLocaleString(); if (cartInfo.item_count > 50) warn('Cart is working', cartInfo.item_count + ' items — total ' + total + ' ' + (cartInfo.currency || '') + '. Count looks unusually high.', 'May be a test cart. Check the cart page manually.'); else ok('Cart is working', cartInfo.item_count + ' item(s) — total ' + total + ' ' + (cartInfo.currency || '') + '.', ''); }

  // ---- Render ------------------------------------------------------------------
  const allRows = [...prodItems, ...pplrItems, ...perfItems, ...allItems];
  const fails = allRows.filter(i => i.s === 'fail').length;
  const warns = allRows.filter(i => i.s === 'warn').length;
  const pplrFails = pplrItems.filter(i => i.s === 'fail').length;
  const verdict = fails === 0 && warns === 0 ? { icon: '✅', text: `Healthy • Speed ${score}/100 (Grade ${grade})`, color: '#059669', bg: '#ecfdf5' }
    : pplrFails > 0 ? { icon: '❌', text: `PPLR problem — Speed ${score}/100 (Grade ${grade})`, color: '#dc2626', bg: '#fef2f2' }
    : fails > 0 ? { icon: '❌', text: `${fails} problem(s) • Speed ${score}/100 (Grade ${grade})`, color: '#dc2626', bg: '#fef2f2' }
    : { icon: '⚠️', text: `${warns} warning(s) • Speed ${score}/100 (Grade ${grade})`, color: '#b45309', bg: '#fffbeb' };
  const verdictEl = panel.querySelector('#sc-verdict');
  verdictEl.textContent = verdict.icon + ' ' + verdict.text; verdictEl.style.background = verdict.bg; verdictEl.style.color = verdict.color;
  const iconFor = (s) => s === 'ok' ? '✅' : s === 'fail' ? '❌' : '⚠️';
  const borderFor = (s) => s === 'ok' ? '#bbf7d0' : s === 'fail' ? '#fecaca' : '#fde68a';
  const bgFor = (s) => s === 'ok' ? '#f0fdf4' : s === 'fail' ? '#fef2f2' : '#fffbeb';
  const rowHtml = (it, idx, prefix) => `
    <div style="border:1px solid ${borderFor(it.s)};background:${bgFor(it.s)};border-radius:12px;padding:10px 12px;margin:8px 0">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
        <div style="font-weight:700">${iconFor(it.s)} ${esc(it.t)}</div>
        <button data-copy-row="${prefix}:${idx}" title="Copy this row" style="flex:none;border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:3px 8px;cursor:pointer;font-size:12px">📋 Copy</button>
      </div>
      <div style="white-space:pre-wrap;word-break:break-word;color:#111827;margin-top:4px;font-size:14px;line-height:1.6">${esc(it.d)}</div>
      ${it.f ? `<div style="color:#111;margin-top:6px"><b>What to do:</b> ${esc(it.f)}</div>` : ''}
    </div>`;
  const thirdParty = scripts.filter(s => !/shopifycdn|shopify\.com|google|gstatic|facebook\.net/.test(s));
  const pplrReport = `ZEPTO PPLR CHECK — ${location.href}\n${new Date().toLocaleString()}\nStore: ${storeName}\nTheme: ${themeName}\nProduct: ${productInfo || 'No product on this page'}\n` + pplrItems.map(i => `${iconFor(i.s)} ${i.t}: ${i.d}${i.f ? ' | What to do: ' + i.f : ''}`).join('\n');
  const perfReport = `SPEED CHECK — ${location.href}\nScore: ${score}/100 (Grade ${grade}) — rough Lighthouse-style score, not Google's official number\n${timeline}\n\nWhat is causing it:\n${causes.join('\n')}\n\nSlowest files:\n${slowest.map(r => `${sec(r.duration)} — ${r.name}`).join('\n')}\n\nLargest files:\n${largest.map(r => `${kb(r.transferSize || 0)} — ${r.name}`).join('\n')}\n\nBy type:\n${Object.entries(byType).map(([k, v]) => `${k}: ${v.n} files, ${kb(v.size)}`).join('\n')}`;
  const fullReport = `SHOPIFY CHECK v5 — ${location.href}\n${new Date().toLocaleString()}\nStore: ${storeName}\nTheme: ${themeName}\nPage: ${pageType}\nProduct: ${productInfo || '—'}\n${verdict.icon} ${verdict.text}\n\n--- PRODUCT ---\n${prodItems.map(i => `${iconFor(i.s)} ${i.t}: ${i.d}`).join('\n')}\n\n--- ZEPTO PPLR ---\n${pplrItems.map(i => `${iconFor(i.s)} ${i.t}: ${i.d}${i.f ? ' | What to do: ' + i.f : ''}`).join('\n')}\n\n--- SPEED ---\n${perfReport}\n\n--- STORE / ERRORS ---\n${allItems.map(i => `${iconFor(i.s)} ${i.t}: ${i.d}${i.f ? ' | What to do: ' + i.f : ''}`).join('\n')}\n\nAll third-party scripts:\n${thirdParty.join('\n') || '(none)'}`;

  // ---- Readable product card (replaces the old wall-of-text Product row) ----
  // Big title, one labelled row per fact, big price, tags as chips.
  const kv = (label, value) => `<div style="display:flex;gap:10px;padding:7px 0;border-top:1px solid #e5e7eb"><div style="flex:none;width:92px;font-size:11px;font-weight:700;letter-spacing:.04em;color:#6b7280;text-transform:uppercase;padding-top:2px">${label}</div><div style="flex:1;font-size:14px;line-height:1.5;color:#111827;word-break:break-word">${value}</div></div>`;
  const tagChip = (t) => `<span style="display:inline-block;background:#fff;border:1px solid #d1d5db;border-radius:999px;padding:4px 10px;margin:0 6px 6px 0;font-size:13px;color:#111827">${esc(t)}</span>`;
  const productCardHtml = productData ? `
    <div style="border:1px solid #bbf7d0;background:#fff;border-radius:12px;padding:12px 14px;margin:8px 0">
      <div style="font-size:17px;font-weight:800;line-height:1.35;color:#111827">${esc(productData.title)}</div>
      <div style="margin-top:10px;font-size:18px;font-weight:800;color:#111827">${esc(productData.price)} ${esc(productData.currency)}${productData.compare ? ` <span style="font-size:14px;font-weight:400;color:#6b7280;text-decoration:line-through;margin-left:8px">${esc(productData.compare)} ${esc(productData.currency)}</span>` : ''}</div>
      <div style="margin-top:2px;font-size:13px;color:${productData.available ? '#059669' : '#dc2626'};font-weight:700">${productData.available ? '✅ Available' : '❌ Not available'} &nbsp;•&nbsp; ${productData.variants} variant(s) &nbsp;•&nbsp; ${productData.images} image(s)</div>
      <div style="margin-top:6px">
        ${kv('ID', esc(productData.id))}
        ${kv('Handle', esc(productData.handle))}
        ${kv('Vendor', esc(productData.vendor))}
        ${kv('Type', esc(productData.type))}
      </div>
      ${productData.tags.length ? `<div style="margin-top:10px"><div style="font-size:11px;font-weight:700;letter-spacing:.04em;color:#6b7280;text-transform:uppercase;margin-bottom:6px">Tags (${productData.tags.length})</div><div>${productData.tags.slice(0, 8).map(tagChip).join('')}</div>${productData.tags.length > 8 ? `<details style="margin-top:2px"><summary style="cursor:pointer;font-size:13px;font-weight:700;color:#4f46e5">Show all ${productData.tags.length} tags</summary><div style="margin-top:8px">${productData.tags.slice(8).map(tagChip).join('')}</div></details>` : ''}</div>` : ''}
    </div>` : '';
  const prodRowsHtml = prodItems.map((it, i) => it.t === 'Product' ? '' : rowHtml(it, i, 'prod')).join('');

  const body = panel.querySelector('#sc-body');
  body.innerHTML = `
    <div style="margin-top:10px">
      <div style="font-weight:700;font-size:12px;color:#6b7280;letter-spacing:.04em">QUICK COPY — for your ticket</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
        <button data-quick="store" style="border:1px solid #d1d5db;background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:12px">📋 Store</button>
        <button data-quick="theme" style="border:1px solid #d1d5db;background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:12px">📋 Theme + ID</button>
        <button data-quick="product" style="border:1px solid #d1d5db;background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:12px">📋 Product</button>
        <button data-quick="url" style="border:1px solid #d1d5db;background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:12px">📋 Page URL</button>
        <button data-quick="error" style="border:1px solid #d1d5db;background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:12px">📋 Error</button>
      </div>
      <div id="sc-quick-msg" style="font-size:12px;color:#059669;margin-top:6px;min-height:16px"></div>
    </div>

    <div style="margin-top:6px;border:2px solid #86efac;background:#f0fdf4;border-radius:14px;padding:12px">
      <div style="font-weight:800;font-size:15px;color:#166534">🛍️ Product details</div>
      <div style="color:#15803d;font-size:12px;margin-top:2px">Top section — this is the product the merchant is asking about.</div>
      ${productCardHtml}
      ${prodRowsHtml}
    </div>

    <div style="margin-top:12px;border:2px solid #c7d2fe;background:#eef2ff;border-radius:14px;padding:12px">
      <div style="font-weight:800;font-size:15px;color:#3730a3">💜 Zepto Product Personalizer (PPLR)</div>
      ${pplrItems.map((it, i) => rowHtml(it, i, 'pplr')).join('')}
      <button id="sc-recheck-cart" style="width:100%;background:#4f46e5;color:#fff;border:0;border-radius:10px;padding:10px;cursor:pointer;font-weight:700;margin-top:4px">🛒 Re-check cart properties — use after Add to Cart</button>
      <div id="sc-cart-refresh" style="font-size:12px;color:#374151;margin-top:6px;white-space:pre-wrap"></div>
    </div>

    <div style="margin-top:12px;border:2px solid #7dd3fc;background:#f0f9ff;border-radius:14px;padding:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="font-weight:800;font-size:15px;color:#0c4a6e">⚡ Loading time — Lighthouse-type</div>
        <div style="font-weight:800;font-size:22px;color:${gradeColor}">${score}<span style="font-size:13px;color:#64748b">/100 • ${grade}</span></div>
      </div>
      <div style="color:#075985;font-size:12px;margin-top:2px">Rough score to rank causes — not Google's official Lighthouse number. Run on the same page twice, the score can move a little.</div>
      ${perfItems.map((it, i) => rowHtml(it, i, 'perf')).join('')}
      <details style="margin:8px 0;border:1px solid #e5e7eb;border-radius:12px;padding:10px 12px;background:#fff">
        <summary style="cursor:pointer;font-weight:700">🐢 Slowest 8 files — click to open</summary>
        <div style="white-space:pre-wrap;word-break:break-word;color:#374151;margin-top:6px">${esc(slowest.map(r => `${sec(r.duration)} — ${r.name}`).join('\n') || 'No data')}</div>
      </details>
    </div>

    <div style="margin-top:14px;font-weight:800;font-size:15px">🛍️ Store &amp; Errors</div>
    ${allItems.map((it, i) => rowHtml(it, i, 'all')).join('')}
    <details style="margin:8px 0;border:1px solid #e5e7eb;border-radius:12px;padding:10px 12px">
      <summary style="cursor:pointer;font-weight:700">📜 All third-party scripts (${thirdParty.length}) — click to open</summary>
      <div style="white-space:pre-wrap;word-break:break-word;color:#374151;margin-top:6px;font-size:12px">${esc(thirdParty.join('\n') || 'None')}</div>
    </details>`;

  const flash = (btn, msg) => { const m = panel.querySelector('#sc-quick-msg'); if (m) m.textContent = msg; if (btn) { const old = btn.textContent; btn.textContent = '✅ Copied'; setTimeout(() => btn.textContent = old, 1500); } };
  const copyText = async (text, btn, msg) => { try { await navigator.clipboard.writeText(text); flash(btn, msg || 'Copied to clipboard.'); } catch (e) { flash(btn, 'Copy blocked — allow clipboard for this site.'); } };
  const getRow = (pre, idx) => pre === 'prod' ? prodItems[+idx] : pre === 'pplr' ? pplrItems[+idx] : pre === 'perf' ? perfItems[+idx] : allItems[+idx];
  body.querySelectorAll('[data-copy-row]').forEach(btn => { btn.onclick = () => { const [pre, idx] = btn.dataset.copyRow.split(':'); const it = getRow(pre, idx); copyText(`${iconFor(it.s)} ${it.t}: ${it.d}${it.f ? ' | What to do: ' + it.f : ''}`, btn, 'Row copied.'); }; });
  body.querySelectorAll('[data-quick]').forEach(btn => {
    btn.onclick = () => {
      const k = btn.dataset.quick;
      if (k === 'store') copyText(storeName, btn, 'Store copied: ' + storeName);
      if (k === 'theme') copyText(themeIdOnly ? `${S.theme.name} — ID ${themeIdOnly}` : themeName, btn, 'Theme copied.');
      if (k === 'product') copyText(productInfo || productHandle || 'No product on this page.', btn, 'Product copied.');
      if (k === 'url') copyText(location.href, btn, 'Page URL copied.');
      if (k === 'error') copyText(uniqErrors.length ? uniqErrors.map(e => e.msg + (e.file ? ' | File: ' + e.file : '')).join('\n') : 'No page error found in this check.', btn, uniqErrors.length ? 'Error copied.' : 'No error to copy.');
    };
  });
  body.querySelector('#sc-recheck-cart').onclick = async () => {
    const out = body.querySelector('#sc-cart-refresh'); out.textContent = 'Checking cart…';
    try { const cart = await (await fetch('/cart.js')).json(); const withProps = (cart.items || []).filter(it => it.properties && Object.keys(it.properties).length); out.textContent = withProps.length ? `✅ ${withProps.length} item(s) have personalization:\n` + Object.entries(withProps[0].properties).slice(0, 8).map(([k, v]) => `${k}: ${v}`).join('\n') : `⚠️ Cart has ${(cart.items || []).length} item(s), none have PPLR properties. Fill a PPLR option, Add to Cart, then click again.`; } catch (e) { out.textContent = '❌ Cart check failed: ' + e.message; }
  };
  panel.querySelector('#sc-close').onclick = () => panel.remove();
  panel.querySelector('#sc-copy').onclick = async (ev) => { await copyText(fullReport, ev.target, 'Full report copied — paste it in the ticket.'); };
  panel.querySelector('#sc-copy-pplr').onclick = async (ev) => { await copyText(pplrReport, ev.target, 'PPLR report copied.'); };
  panel.querySelector('#sc-copy-perf').onclick = async (ev) => { await copyText(perfReport, ev.target, 'Speed report copied.'); };
  panel.querySelector('#sc-download').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([fullReport], { type: 'text/plain' })); a.download = 'shopify-check-' + storeName.replace(/[^a-z0-9.-]/gi, '_') + '.txt'; a.click(); };
  console.log('%c' + verdict.icon + ' ' + verdict.text, 'font-weight:bold;font-size:14px');
  window._lastShopifyReport = fullReport; window._lastPplrReport = pplrReport; window._lastPerfReport = perfReport;
  return { product: prodItems, pplr: pplrItems, perf: perfItems, store: allItems, score };
})();
