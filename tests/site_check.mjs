// Static checks for the Imperium OS landing (no browser automation).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0; const fails = [];
const ok = (name, cond, detail = '') => { if (cond) pass++; else fails.push(name + (detail ? ' :: ' + detail : '')); };

const index = read('index.html');
const css = read('style.css');
const js = read('site.js');
const i18nSrc = read('site-i18n.js');
const desktop = read('desktop.html');

ok('index opens in Spanish', /<html[^>]+lang="es"/i.test(index));
for (const id of ['inicio', 'capturas', 'como-funciona', 'pro', 'faq', 'checkout-modal']) {
  ok('section present: ' + id, new RegExp(`id=["']${id}["']`).test(index));
}
ok('no Desktop content in landing', !/DESKTOP|DOWNLOAD FOR WINDOWS|ImperiumOS_Setup|tab-desktop/i.test(index));
ok('Chrome Web Store link present', /chromewebstore\.google\.com\/detail\//.test(index));
ok('no CSS blur filter', !/filter\s*:\s*blur\s*\(/i.test(css));
ok('no backdrop-filter', !/backdrop-filter\s*:/i.test(css));
ok('no animated background-position', !/background-position[^;}]*animation|animation[^;}]*background-position/i.test(css));
ok('CSS under 24 KB', Buffer.byteLength(css, 'utf8') < 24576, String(Buffer.byteLength(css, 'utf8')));
ok('site.js under 12 KB', Buffer.byteLength(js, 'utf8') < 12288, String(Buffer.byteLength(js, 'utf8')));
ok('particle animation uses rAF', /requestAnimationFrame\s*\(/.test(js));
ok('one background particle canvas', (index.match(/<canvas/gi) || []).length === 1 && /<canvas[^>]+id="bg-canvas"/.test(index) && /<canvas[^>]+aria-hidden="true"/.test(index));
ok('particles pause when tab hidden', /visibilitychange/.test(js) && /document\.hidden/.test(js));
ok('particles respect reduced motion', /reduceMotion/.test(js) && /prefers-reduced-motion/.test(css));
ok('particles capped at 30 fps', /1000\s*\/\s*30/.test(js));
ok('particle canvas layer styled', /\.bg-canvas\{/.test(css));
ok('no external Google Fonts', !/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(index + css));
ok('checkout URL central', /var CHECKOUT_URL\s*=\s*['"]/.test(js));

const refs = [...index.matchAll(/(?:href|src)="([^"#][^"]*)"/g)]
  .map((m) => m[1])
  .filter((u) => !/^https?:|^mailto:|^data:/.test(u));
for (const ref of [...new Set(refs)]) {
  ok('local file exists: ' + ref, fs.existsSync(path.join(root, ref.replace(/\?.*$/, ''))));
}

const keys = [...new Set([...index.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]))];
ok('enough i18n keys', keys.length >= 20, String(keys.length));
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(i18nSrc, ctx);
const I = ctx.window.IMPERIUM_I18N || {};
for (const lang of ['es', 'en']) {
  ok('dictionary ' + lang, !!(I[lang] && Object.keys(I[lang]).length >= keys.length));
  for (const k of keys) ok(`${lang}.${k} exists`, typeof (I[lang] || {})[k] === 'string' && I[lang][k].trim().length > 0);
}
ok('desktop.html preserved', /id="tab-desktop"/.test(desktop) && /DOWNLOAD FOR WINDOWS/i.test(desktop));
ok('no token/secret in site files', !/ghp_|x-access-token|BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY/.test(index + css + js + i18nSrc));

console.log(`SITE CHECK: ${pass} pass / ${fails.length} fail`);
for (const f of fails) console.log('  FAIL ' + f);
process.exit(fails.length ? 1 : 0);
