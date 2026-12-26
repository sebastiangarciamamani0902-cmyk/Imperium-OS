// Static checks for the Imperium OS public site (no browser automation).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0; const fails = [];
const ok = (name, cond, detail = '') => { if (cond) pass++; else fails.push(name + (detail ? ' :: ' + detail : '')); };

const PAGES = ['index.html', 'funciones.html', 'capturas.html', 'como-funciona.html', 'pro.html', 'docs.html', 'privacy.html', '404.html'];
const NAV = ['funciones.html', 'capturas.html', 'como-funciona.html', 'pro.html', 'docs.html', 'privacy.html'];
const html = Object.fromEntries(PAGES.map((p) => [p, read(p)]));
const index = html['index.html'];
const css = read('style.css');
const js = read('site.js');
const i18nSrc = read('site-i18n.js');
const desktop = read('desktop.html');
const scriptPage = read('script.html');

const titles = new Set(); const descs = new Set(); const h1s = new Set();
for (const p of PAGES) {
  const h = html[p];
  const label = '[' + p + '] ';
  ok(label + 'doctype', /^<!doctype html>/i.test(h));
  ok(label + 'opens in Spanish', /<html[^>]+lang="es"/i.test(h));
  ok(label + 'charset + viewport', /<meta charset="utf-8">/i.test(h) && /name="viewport"/.test(h));
  ok(label + 'one background particle canvas', (h.match(/<canvas/gi) || []).length === 1 && /<canvas[^>]+id="bg-canvas"/.test(h) && /<canvas[^>]+aria-hidden="true"/.test(h));
  ok(label + 'full background layers (bg, grid, 3 glows)', /<div class="bg" aria-hidden="true">/.test(h) && /<div class="bg-grid"><\/div>/.test(h) && (h.match(/class="bg-glow /g) || []).length === 3);
  ok(label + 'skip link + main', /class="skip"/.test(h) && /<main id="main">/.test(h));

  const title = (h.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const desc = (h.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || '';
  const h1 = ((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
  ok(label + 'title present + i18n', title.trim().length > 5 && /<title data-i18n="[^"]+">/.test(h));
  ok(label + 'meta description present + i18n', desc.trim().length > 30 && /data-i18n-content="[^"]+"/.test(h));
  ok(label + 'exactly one h1', (h.match(/<h1[\s>]/gi) || []).length === 1 && h1.length > 0);
  ok(label + 'unique title', !titles.has(title.trim()) && titles.add(title.trim()), title);
  ok(label + 'unique description', !descs.has(desc.trim()) && descs.add(desc.trim()));
  ok(label + 'unique h1', !h1s.has(h1.toLowerCase()) && h1s.add(h1.toLowerCase()), h1);

  for (const n of NAV) {
    ok(label + 'nav link ' + n, new RegExp(`class="nav-links"[\\s\\S]*?href="${n.replace('.', '\\.')}"`).test(h) || h.includes(`href="${n}"`));
  }
  ok(label + 'brand links home', /class="brand" href="index\.html"/.test(h));
  ok(label + 'footer present', /class="footer"/.test(h) && /translate_hint/.test(h));
  ok(label + 'language switch ES/EN', /data-lang="es"/.test(h) && /data-lang="en"/.test(h));
  ok(label + 'Chrome Web Store link', /chromewebstore\.google\.com\/detail\//.test(h));
  ok(label + 'no desktop-only content', !/DESKTOP|DOWNLOAD FOR WINDOWS|ImperiumOS_Setup|tab-desktop/i.test(h));
  ok(label + 'no Google Fonts', !/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(h));

  for (const m of h.matchAll(/<(?:link|script)[^>]+(?:href|src)="(style\.css|site-i18n\.js|site\.js)\?v=([^"]+)"/g)) {
    ok(label + 'cache-bust ' + m[1], /^20261225[a-z]$/.test(m[2]), m[2]);
  }
  ok(label + 'css + scripts loaded', /href="style\.css\?v=[^"]+"/.test(h) && /src="site-i18n\.js\?v=[^"]+"/.test(h) && /src="site\.js\?v=[^"]+"/.test(h));

  const refs = [...h.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((m) => m[1])
    .filter((u) => !/^https?:|^mailto:|^data:|^\/Imperium-OS\//.test(u));
  for (const ref of [...new Set(refs)]) {
    ok(label + 'local file exists: ' + ref, fs.existsSync(path.join(root, ref.replace(/[?#].*$/, ''))));
  }
  for (const m of h.matchAll(/screenshots\/[^"?]+\.webp(\?v=[^"]+)?/g)) {
    ok(label + 'screenshot cache-busted: ' + m[0], /^screenshots\/[^"?]+\.webp\?v=20261225[a-z]$/.test(m[0]), m[0]);
  }
}

ok('index sections present', ['inicio', 'capturas', 'como-funciona', 'pro', 'faq', 'checkout-modal'].every((id) => new RegExp(`id=["']${id}["']`).test(index)));
ok('index checkout buttons', /data-checkout/.test(index));
for (const p of ['funciones.html', 'capturas.html', 'como-funciona.html', 'docs.html', 'privacy.html']) {
  ok('[' + p + '] no checkout modal', !/id="checkout-modal"/.test(html[p]) && !/data-checkout/.test(html[p]));
  ok('[' + p + '] CTA points to pro.html', /href="pro\.html"/.test(html[p]));
}
ok('[pro.html] checkout modal + buttons', /id="checkout-modal"/.test(html['pro.html']) && /data-checkout/.test(html['pro.html']));
ok('[pro.html] pricing + comparison + FAQ', ['price-card', 'class="compare"', 'compare_r11_n', 'pfaq6_a'].every((s) => html['pro.html'].includes(s)));
ok('[funciones.html] 9 feature cards', (html['funciones.html'].match(/<article class="card reveal">/g) || []).length >= 9);
ok('[funciones.html] cards show real screenshots instead of line icons', (html['funciones.html'].match(/class="card-shot/g) || []).length === 12 && !/card-icon/.test(html['funciones.html']) && /screenshots\/real-whitelist\.webp\?v=20261225[a-z]/.test(html['funciones.html']) && /data-i18n-alt="shot2_alt"/.test(html['funciones.html']));
ok('feature cards use screenshot previews', /\.card-shot\{[^}]*aspect-ratio:16\/9/.test(css) && /\.card-shot img\{[^}]*object-fit:cover/.test(css) && /\.card-shot\.wide img\{object-fit:contain\}/.test(css) && /@media\(max-width:660px\)\{[^@]*\.card-shot\{margin:-20px -20px 18px\}/.test(css));
ok('capturas gallery lets background show through', /\.shot\{[^}]*#0e1c2c66/.test(css) && /\.shot a\{[^}]*padding:10px/.test(css) && /\.shot img\{[^}]*border-radius:10px/.test(css));
ok('[capturas.html] 17 screenshots', (html['capturas.html'].match(/<figure class="shot /g) || []).length === 17);
ok('[capturas.html] lightbox present', /id="lightbox"/.test(html['capturas.html']) && /id="lightbox-img"/.test(html['capturas.html']));
ok('index preview shows 6 screenshots', (index.match(/<figure class="shot /g) || []).length === 6);
ok('[docs.html] uninstall script + copy button', /<pre id="uninstallCode" translate="no">/.test(html['docs.html']) && /data-copy="uninstallCode"/.test(html['docs.html']));
const pre = (html['docs.html'].match(/<pre id="uninstallCode"[^>]*>([\s\S]*?)<\/pre>/) || [])[1] || '';
ok('[docs.html] uninstall script intact', pre.length > 20000 && pre.includes('ErrorActionPreference') && !/[<>&]/.test(pre), String(pre.length));
ok('[docs.html] uninstall copy hint', /copy-row/.test(html['docs.html']) && /data-i18n="doc_un_copy"/.test(html['docs.html']));
ok('[404.html] base href for GitHub Pages', /<base href="\/Imperium-OS\/">/.test(html['404.html']));
ok('shared subpage styles present', ['.page-head{', '.section-head h1{', '.doc-grid{', '.doc-content{', '.table-wrap{', '.compare{', '.ticks{', '.tag.pro{', 'pre{'].every((s) => css.includes(s)));

ok('no CSS blur filter', !/filter\s*:\s*blur\s*\(/i.test(css));
ok('no backdrop-filter', !/backdrop-filter\s*:/i.test(css));
ok('no animated background-position', !/background-position[^;}]*animation|animation[^;}]*background-position/i.test(css));
ok('no CSS shorthand background-position animation', !/animation[^;}]*\bbackground\b/.test(css) || !/background-position/.test(css));
ok('CSS under 30 KB', Buffer.byteLength(css, 'utf8') < 30720, String(Buffer.byteLength(css, 'utf8')));
ok('site.js under 15 KB', Buffer.byteLength(js, 'utf8') < 15360, String(Buffer.byteLength(js, 'utf8')));
ok('site.js syntax clean', (() => { try { new vm.Script(js); return true; } catch (e) { return false; } })());
ok('particle animation uses rAF', /requestAnimationFrame\s*\(/.test(js));
ok('particles pause when tab hidden', /visibilitychange/.test(js) && /document\.hidden/.test(js));
ok('particles respect reduced motion', /reduceMotion/.test(js) && /prefers-reduced-motion/.test(css) && /if \(reduceMotion\) \{ frame\(performance\.now\(\), true\); return; \}/.test(js) && /frame\(performance\.now\(\), true\)/.test(js));
ok('particles capped at 30 fps', /1000\s*\/\s*30/.test(js));
ok('particle canvas layer styled', /\.bg-canvas\{/.test(css));
ok('background grid covers full viewport', /\.bg-grid\{[^}]*position:absolute;inset:0/.test(css) && !/\.bg-grid\{[^}]*mask-image/.test(css) && !/\.bg-grid::after/.test(css));
ok('background fixed with blue left glow + orange bottom-left glow', /\.bg\{[^}]*position:fixed/.test(css) && /\.bg-glow\.g1\{[^}]*left:-?\d+px[^}]*#2b8cff/.test(css) && /\.bg-glow\.g2\{[^}]*bottom:-?\d+px;left:-?\d+px[^}]*#ff9d00/.test(css));
ok('particles clearly visible', /opacity:\.95/.test(css) && /r: tier === 2 \? rnd\(2\.2, 3\.2\)/.test(js) && /rnd\(0\.3, 0\.48\)/.test(js) && /shadowBlur = p\.bright \? 18/.test(js));
ok('particles are glowing circles with motion', /ctx\.arc\(p\.x, p\.y, p\.r, 0, Math\.PI \* 2\)/.test(js) && /globalCompositeOperation = 'lighter'/.test(js) && /p\.y -= p\.v \* dt \* 60/.test(js) && !/fillText/.test(js));
ok('glows fade smoothly inside their circle', /\.bg-glow\.g1\{[^}]*radial-gradient\(closest-side,[^)]*transparent 100%\)/.test(css) && /\.bg-glow\.g2\{[^}]*radial-gradient\(closest-side,[^)]*transparent 100%\)/.test(css) && /\.bg-glow\.g3\{[^}]*radial-gradient\(closest-side,[^)]*transparent 100%\)/.test(css));
ok('glow circles are brighter and pulse', /\.bg-glow\.g1\{[^}]*#2b8cfff2[^}]*pulse 7s/.test(css) && /@keyframes pulse\{from\{opacity:\.82\}to\{opacity:1\}\}/.test(css) && /\.bg-glow\{[^}]*opacity:\.95/.test(css));
ok('particles use blue and orange palette', /amber \? rnd\(22, 40\) :/.test(js) && /rnd\(196, 222\)/.test(js) && /p\.hue < 60/.test(js));
ok('no external Google Fonts anywhere', !/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(PAGES.map((p) => html[p]).join('\n') + css + scriptPage));
ok('checkout URL central', /var CHECKOUT_URL\s*=\s*['"]/.test(js));

ok('auto language detection', /navigator\.language/.test(js) && /navigator\.languages/.test(js) && /\/\^es\\b\/i\.test\(String\(browserLang\)\)\s*\?\s*'es'\s*:\s*'en'/.test(js));
ok('manual toggle persisted, autodetect not saved', /applyLang\(startLang,\s*false\)/.test(js) && /applyLang\(nextLang,\s*true\)/.test(js) && /if \(save !== false\)/.test(js));
ok('browser-translator hint for other languages', /data-i18n="translate_hint"/.test(index) && /translate_hint/.test(i18nSrc));
ok('meta description translation support', /data-i18n-content/.test(js) && /'data-i18n-content', 'content'/.test(js));
ok('current page active in nav', /aria-current/.test(js) && /location\.pathname/.test(js));
ok('copy handler in site.js', /data-copy/.test(js) && /navigator\.clipboard/.test(js) && /execCommand\('copy'\)/.test(js));

const keys = new Set();
for (const p of PAGES) {
  for (const m of html[p].matchAll(/data-i18n(?:-alt|-content)?="([^"]+)"/g)) keys.add(m[1]);
}
ok('enough i18n keys', keys.size >= 200, String(keys.size));
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(i18nSrc, ctx);
const I = ctx.window.IMPERIUM_I18N || {};
for (const lang of ['es', 'en']) {
  ok('dictionary ' + lang, !!(I[lang] && Object.keys(I[lang]).length >= keys.size));
  for (const k of keys) ok(`${lang}.${k} exists`, typeof (I[lang] || {})[k] === 'string' && I[lang][k].trim().length > 0);
  for (const k of ['copy_done', 'copy_fail', 'menu_open', 'menu_close']) ok(`${lang}.${k} runtime key`, typeof (I[lang] || {})[k] === 'string' && I[lang][k].trim().length > 0);
}
ok('ES and EN share keys', Object.keys(I.es || {}).sort().join(',') === Object.keys(I.en || {}).sort().join(','));

ok('desktop.html preserved', /id="tab-desktop"/.test(desktop) && /DOWNLOAD FOR WINDOWS/i.test(desktop));
ok('script.html preserved without external fonts', /<title>Imperium OS \/\/ Install<\/title>/.test(scriptPage) && /var PS1='/.test(scriptPage) && /id="code"/.test(scriptPage) && !/fonts\.googleapis|fonts\.gstatic/.test(scriptPage));
ok('no token/secret in site files', !/ghp_|x-access-token|BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY/.test(PAGES.map((p) => html[p]).join('\n') + css + js + i18nSrc));

console.log(`SITE CHECK: ${pass} pass / ${fails.length} fail`);
for (const f of fails) console.log('  FAIL ' + f);
process.exit(fails.length ? 1 : 0);
