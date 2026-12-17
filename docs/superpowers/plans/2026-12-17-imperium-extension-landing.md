# Imperium OS lightweight landing implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Imperium Web landing as a fast, animated, Spanish-first product page for the Chrome extension with a clear FREE/PRO offer and preserved Desktop archive.

**Architecture:** Keep the site as static HTML, CSS and JavaScript on GitHub Pages. `index.html` holds the semantic Spanish-first markup with `data-i18n` keys, `style.css` holds a lightweight design system using only inexpensive gradients and transform/opacity animation, `site-i18n.js` holds ES/EN copy, `site.js` handles interactions, and `tests/site_check.mjs` validates structure, links, translation keys and performance constraints in Node.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript (ES5-compatible syntax if browser floor requires), Node.js for static checks, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-17-imperium-extension-landing-design.md`

## Global Constraints

- Landing opens in Spanish (`<html lang="es">`); selector switches to English without reload.
- Keep static HTML/CSS/JS; no frameworks, no backend, no analytics.
- Palette: cyan `#22e6ff` and orange `#ff9d2e` on dark `#04070c`.
- Forbidden in `style.css`: `filter: blur(`, `backdrop-filter`, animations of `background-position`, 3D pointer tilt, canvas, continuous JS loops.
- Performance budget from spec: `site.js` under 8 KB, `style.css` under 20 KB uncompressed, no image over 120 KB above the fold.
- Desktop stays preserved in `desktop.html`; no Desktop links or download text in `index.html`.
- PRO checkout stays behind `CHECKOUT_URL` in `site.js`; while empty, buttons open an informative modal and never pretend to charge.
- Do not promise unverified Chrome Sync recovery, activation limits, refund automation or support times on the public page.
- No secrets, tokens, private keys or paid-provider credentials in any site file.
- No automated Chrome/Playwright/manual browser blocking for verification; validate with Node and user visual review.

---

### Task 1: Preserve Desktop as `desktop.html`

**Files:**
- Create: `desktop.html` (archived Desktop markup + minimal self-contained styling)
- Test: `tests/site_check.mjs` (created in Task 2, extended here conceptually)

**Interfaces:**
- Consumes: Git commit `bce51c7` containing the old Desktop tab markup and `screenshots/*.png` assets.
- Produces: `desktop.html`, a standalone preserved page with heading `DESKTOP`, download section and no link from the new landing.

- [ ] **Step 1: Extract the old Desktop section**

Run from `Imperium Web`:
```powershell
git show bce51c7:index.html > $env:TEMP\imperium-old-index.html
```
Copy the `<div class="tab-panel active" id="tab-desktop">...</div>` block into a complete `desktop.html` with `<html lang="en">`, the existing `<title>Imperium OS — Desktop (archived)</title>`, a link to `screenshots/`, and minimal inline CSS for the old cards/download. Keep the original download URLs and copy intact so nothing is lost.

- [ ] **Step 2: Verify preservation**

Run:
```powershell
Select-String -Path desktop.html -Pattern 'id="tab-desktop"','DOWNLOAD FOR WINDOWS','tab-desktop'
```
Expected: all three patterns match. Confirm `index.html` does not link to `desktop.html`.

- [ ] **Step 3: Commit**

```powershell
git add desktop.html
git commit -m "web: preserve desktop page as archived desktop.html"
```

---

### Task 2: Add static site checks

**Files:**
- Create: `tests/site_check.mjs`
- Test: `tests/site_check.mjs`

**Interfaces:**
- Consumes: `index.html`, `style.css`, `site.js`, `site-i18n.js`, `desktop.html`.
- Produces: `node tests/site_check.mjs` exit code 0/1 and pass/fail counts covering structure, links, translations and performance constraints.

- [ ] **Step 1: Write the failing check script**

```js
// tests/site_check.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
const fails = [];
const ok = (name, cond, detail = '') => { if (cond) pass++; else { fail++; fails.push(name + (detail ? ' :: ' + detail : '')); } };

const index = read('index.html');
const css = read('style.css');
const js = read('site.js');
const i18nSrc = read('site-i18n.js');
const desktop = read('desktop.html');

ok('index abre en español', /<html[^>]+lang="es"/i.test(index));
for (const id of ['inicio', 'funciones', 'como-funciona', 'pro', 'faq', 'checkout-modal']) {
  ok('sección presente: ' + id, new RegExp(`id=["']${id}["']`).test(index));
}
ok('sin Desktop en landing', !/DESKTOP|DOWNLOAD FOR WINDOWS|ImperiumOS_Setup/i.test(index));
ok('enlace Chrome Web Store', /chromewebstore\.google\.com/.test(index));
ok('sin blur CSS', !/filter\s*:\s*blur\s*\(/i.test(css));
ok('sin backdrop-filter', !/backdrop-filter\s*:/i.test(css));
ok('sin animar background-position', !/background-position[^;}]*animation|animation[^;}]*background-position/i.test(css));
ok('CSS bajo 20 KB', Buffer.byteLength(css, 'utf8') < 20000, String(Buffer.byteLength(css, 'utf8')));
ok('site.js bajo 8 KB', Buffer.byteLength(js, 'utf8') < 8192, String(Buffer.byteLength(js, 'utf8')));
ok('sin bucle requestAnimationFrame', !/requestAnimationFrame\s*\(/.test(js));
ok('sitio sin canvas', !/<canvas/i.test(index));

const localRefs = [...index.matchAll(/(?:href|src)="([^"#][^"]*)"/g)]
  .map((m) => m[1])
  .filter((u) => !/^https?:|^mailto:|^data:/.test(u));
for (const ref of [...new Set(localRefs)]) {
  ok('archivo enlazado existe: ' + ref, fs.existsSync(path.join(root, ref.replace(/\?.*$/, ''))));
}

const keys = [...new Set([...index.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]))];
ok('hay claves i18n en HTML', keys.length >= 20, String(keys.length));
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(i18nSrc, ctx);
const I = ctx.window.IMPERIUM_I18N || {};
for (const lang of ['es', 'en']) {
  ok('diccionario ' + lang, !!(I[lang] && Object.keys(I[lang]).length >= keys.length));
  for (const k of keys) ok(`${lang}.${k} existe`, typeof (I[lang] || {})[k] === 'string' && I[lang][k].trim().length > 0);
}
ok('desktop.html preservado', /id="tab-desktop"/.test(desktop) && /DOWNLOAD FOR WINDOWS/i.test(desktop));
ok('sin token/ghp en archivos web', !/ghp_|x-access-token|BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY/.test(index + css + js + i18nSrc));

console.log(`SITE CHECK: ${pass} pass / ${fail} fail`);
for (const f of fails) console.log('  FAIL ' + f);
process.exit(fail ? 1 : 0);
```

- [ ] **Step 2: Run and confirm failure**

Run: `node tests/site_check.mjs`
Expected: FAIL because `site-i18n.js` and/or new sections are missing.

- [ ] **Step 3: Commit**

```powershell
git add tests/site_check.mjs
git commit -m "test(web): add static checks for landing structure and performance budget"
```

---

### Task 3: Build Spanish-first semantic `index.html`

**Files:**
- Modify: `index.html` (full rewrite)
- Test: `tests/site_check.mjs`

**Interfaces:**
- Consumes: existing `icon512.png`, `imperium-lightning.jpeg` (or a CSS/SVG mark), links to `docs.html`, `privacy.html`, and the existing Chrome Web Store URL `https://chromewebstore.google.com/detail/ajilohlkmkjipipjagpnokhinhbjfkfb`.
- Produces: `index.html` with sections `#inicio`, `#funciones`, `#como-funciona`, `#pro`, `#faq`, `#checkout-modal`; every translatable text has `data-i18n`.

- [ ] **Step 1: Write the complete landing markup**

Use this exact section order and IDs:

1. `header.nav` with brand, `nav` links (Funciones, Cómo funciona, PRO, Docs, Privacidad), language buttons `[data-lang="es"]` / `[data-lang="en"]`, CWS button `Añadir a Chrome`, mobile menu button `#menu-toggle` and `#mobile-menu`.
2. `main`:
   - `section#inicio.hero` — `data-i18n` eyebrow, `h1` with “TU NAVEGADOR, BAJO CONTROL.” (highlight PRO/control in gradient span), subtitle, buttons `Añadir a Chrome — Gratis` (CWS) and `Ver PRO` (`href="#pro"`), trust list (pago único, licencia de por vida, actualizaciones incluidas, reembolso 7 días), and `.app-window` interactive mockup with `.mock-tab` buttons `data-mock="whitelist|apostles|blacklist"` and `.mock-panel` panels.
   - `section#funciones` — 6 feature cards: White List, Black List, Apóstoles, Filtro antidopamina (PRO), Límite de pestañas (PRO), Candado de desinstalación / control total (PRO), each with `data-i18n` title/body and a FREE/PRO label.
   - `section#como-funciona` — 3 steps (instala, configura, bloquea).
   - `section#pro` — two cards: FREE (0 USD) and PRO (9.99 USD pago único); PRO includes the approved limits: 10 Apóstoles, Black List ilimitada hasta 30 días, sello YouTube hasta 30 días, filtro + candado, límite de pestañas, importar backup, claves API propias, candado de desinstalación; note “Pago único · Licencia de por vida · Actualizaciones incluidas · Reembolso total 7 días”; buttons `data-checkout`.
   - `section#faq` — 6 `.faq-item` rows with `.faq-q` buttons and `.faq-a` answers: es gratis, no es suscripción, cómo activar, reinstalar/cambiar de equipo (sin prometer Chrome Sync automático), privacidad, reembolso 7 días.
   - `section#cta-final` — final CTA to Chrome and PRO.
3. `footer` with links Funciones, PRO, Docs, Privacidad, Chrome Web Store, back to top.
4. `#checkout-modal.modal[hidden]` with `#modal-close`, title “El checkout se está conectando.”, explanatory copy, CWS button and `#modal-dismiss`; no fake payment form.
5. Script tags at end: `<script src="site-i18n.js"></script><script src="site.js"></script>`.

Keep markup compact and semantic; no `style="..."` inline attributes except existing external link attributes if needed. Include `aria-label`, `aria-expanded="false"` on toggles, `role="dialog" aria-modal="true"` on modal.

- [ ] **Step 2: Verify**

Run: `node tests/site_check.mjs`
Expected: structural checks pass once Task 4 and 5 files exist; at this point failures limited to missing `site-i18n.js`/CSS checks.

- [ ] **Step 3: Commit**

```powershell
git add index.html
git commit -m "web: rebuild landing markup in Spanish-first semantic HTML"
```

---

### Task 4: Write lightweight `style.css`

**Files:**
- Modify: `style.css` (full rewrite)
- Test: `tests/site_check.mjs`

**Interfaces:**
- Consumes: class names and IDs defined in Task 3 (`hero`, `app-window`, `mock-tab`, `mock-panel`, `feature-card`, `price-card`, `faq-item`, `modal`, `reveal`).
- Produces: styles under 20 KB with CSS custom properties `--bg`, `--cyan`, `--orange`, `--text`, `--muted`, `--line`.

- [ ] **Step 1: Implement design tokens and layout**

Include:
- `:root` tokens;
- system font stack for body (`font-family: system-ui, -apple-system, "Segoe UI", sans-serif`) and `Barlow Condensed` only for display headings with weights 700/900 and `display=swap` link in HTML; limit Google Fonts to one family;
- fixed background composed of two `radial-gradient` layers and a static `linear-gradient` grid on `.bg-effects`, no blur filter and no animated background;
- `.reveal { opacity:0; transform:translateY(18px); transition:opacity .6s ease, transform .6s ease; } .reveal.in-view { opacity:1; transform:none; }`;
- buttons with gradient fills, border radius, hover only color/border/transform;
- responsive grid breakpoints at 1080px, 920px, 680px, 430px;
- `@media (prefers-reduced-motion: reduce)` disables transitions and sets `.reveal` visible;
- no `backdrop-filter`, no `filter: blur`, no `background-position` animation, no `perspective`/3D tilt, no keyframes running infinitely on background.

Keep file under 20,000 bytes; avoid duplicate legacy selectors (`tab-bar`, `vtl`, `download-panel` old names) unless still referenced by `desktop.html` (desktop has inline styles).

- [ ] **Step 2: Verify**

Run: `node tests/site_check.mjs`
Expected: CSS checks pass (blur, backdrop-filter, size, background-position); missing JS checks may remain.

- [ ] **Step 3: Commit**

```powershell
git add style.css
git commit -m "web: add lightweight cyan-orange design system"
```

---

### Task 5: Add bilingual copy (`site-i18n.js`) and interactions (`site.js`)

**Files:**
- Create: `site-i18n.js`
- Modify: `site.js`
- Test: `tests/site_check.mjs`

**Interfaces:**
- Consumes: `data-i18n` keys from `index.html`; element IDs from Task 3.
- Produces globally `window.IMPERIUM_I18N = { es: {...}, en: {...} }`; `site.js` applies translations, persists choice with `localStorage` key `imp_site_lang`, and keeps `CHECKOUT_URL = ''` at top.

- [ ] **Step 1: Write `site-i18n.js`**

Define:
```js
(function () {
  window.IMPERIUM_I18N = {
    es: { /* every key used in index.html, Spanish copy */ },
    en: { /* same keys, English copy */ }
  };
})();
```
Include at minimum keys for nav, hero, trust row, mockup tabs/list labels, 6 feature cards, 3 steps, both pricing cards, pricing note, 6 FAQ questions/answers, CTA, footer, modal and mobile labels. Do not include unverified claims.

- [ ] **Step 2: Write `site.js` interactions**

Implement as an IIFE:
- `CHECKOUT_URL = ''`, `[data-checkout]` click opens `CHECKOUT_URL` with `window.open(..., '_blank', 'noopener')` when set, otherwise opens `#checkout-modal`; close on backdrop, `#modal-close`, `#modal-dismiss`, Escape; restore focus.
- Language: `applyLang(lang)` reads `window.IMPERIUM_I18N[lang]`, sets `textContent` for `[data-i18n]`, updates `document.documentElement.lang`, toggles active state on `[data-lang]`, saves `localStorage.setItem('imp_site_lang', lang)`; default `'es'`; clicking `[data-lang]` applies language.
- `#menu-toggle` toggles `#mobile-menu` hidden/class and `aria-expanded`; clicking a mobile link closes it.
- `.faq-q` toggles closest `.faq-item` class `open` and `aria-expanded`; close siblings.
- `.mock-tab` switches `.active` and panels `[data-panel]`.
- `.reveal` elements observed with `IntersectionObserver`; if unsupported or `prefers-reduced-motion`, add `in-view` immediately.
- Nav `.scrolled` class on scroll > 24px using passive listener.
- No `requestAnimationFrame`, no counters, no tilt, no timers other than none.
- `window.__IMPERIUM_SITE__ = { applyLang, CHECKOUT_URL }` for static tests.

- [ ] **Step 3: Verify**

Run:
```powershell
node --check site.js
node --check site-i18n.js
node tests/site_check.mjs
```
Expected: `SITE CHECK` 0 fails; `node --check` exits 0.

- [ ] **Step 4: Commit**

```powershell
git add site-i18n.js site.js
git commit -m "web: add Spanish/English copy and lightweight landing interactions"
```

---

### Task 6: Final verification and publish

**Files:**
- Verify: `index.html`, `style.css`, `site.js`, `site-i18n.js`, `desktop.html`, `tests/site_check.mjs`
- Optional modify: `README.md` only if it still describes old layout.

**Interfaces:**
- Consumes: all previous tasks.
- Produces: clean commit on `main` ready for GitHub Pages; live site serving Spanish landing without Desktop.

- [ ] **Step 1: Run static checks and size inspection**

Run from `Imperium Web`:
```powershell
node tests/site_check.mjs
node --check site.js
node --check site-i18n.js
Get-Item style.css, site.js, site-i18n.js | Select-Object Name, Length
Select-String -Path index.html -Pattern 'DESKTOP|DOWNLOAD FOR WINDOWS|tab-desktop'
```
Expected: checks 0 fail, syntax OK, `Select-String` returns no matches in `index.html`.

- [ ] **Step 2: Manual review checklist (user or local file open; no automated Chrome)**

Open `index.html` in a browser manually and confirm:
- Spanish initial text and ES/EN switch both complete.
- Background moves subtly and scrolling is smooth.
- On narrow width (<680px) nav menu, hero mockup, pricing cards and FAQ stack without horizontal scroll.
- Enable OS reduced motion and confirm background effects stop.
- Clicking any PRO purchase button opens the informative modal, not a broken link or fake checkout.
- `desktop.html` still contains the archived Desktop content.

- [ ] **Step 3: Commit final fixes and push**

```powershell
git add index.html style.css site.js site-i18n.js desktop.html tests/site_check.mjs README.md
git commit -m "web: publish lightweight Imperium OS landing"
git push origin main
```
Expected: push succeeds; GitHub Pages serves new `index.html`.

- [ ] **Step 4: Verify live raw content**

```powershell
$raw = (Invoke-WebRequest 'https://raw.githubusercontent.com/sebastiangarciamamani0902-cmyk/Imperium-OS/main/index.html' -UseBasicParsing).Content
$raw -match 'TU NAVEGADOR'  # true
$raw -match 'DESKTOP'       # false
```

---

## Self-review notes

- Spec coverage: visual identity, Spanish/English, Desktop archive, FREE/PRO accuracy, checkout-safe modal, accessibility, performance constraints and static architecture are each mapped to Tasks 1-6.
- Placeholder scan: all task deliverables name exact files, IDs, classes, commands and check semantics; copy content is explicitly required for all `data-i18n` keys.
- Type consistency: `IMPERIUM_I18N`, `imp_site_lang`, `CHECKOUT_URL`, section IDs and data attributes match across Tasks 2-6.
- Residual risk: real checkout URL and current extension screenshots remain unconfigured; site must keep the informative modal and avoid unverified claims until those are provided.
