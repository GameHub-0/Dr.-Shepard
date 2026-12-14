import {readFile,access,readdir,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
const root = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('index.html',root),'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const problems = [];
if (new Set(ids).size !== ids.length) problems.push('Duplicate HTML IDs');
if ((html.match(/<h1\b/g)||[]).length !== 1) problems.push('Expected one h1');
for (const [,attribute,url] of html.matchAll(/\b(src|href)="([^"]+)"/g)) {
  if (url.startsWith('#')) { if (!ids.includes(url.slice(1))) problems.push(`Missing anchor ${url}`); continue; }
  if (/^(https?:|mailto:|tel:)/.test(url)) continue;
  try { await access(new URL(url,root)); } catch { problems.push(`Missing ${attribute}: ${url}`); }
}
if (!html.includes('<fieldset id="inquiry-fields" disabled>')) problems.push('Inquiry must be safe without JavaScript');
if (!html.includes('noindex, nofollow')) problems.push('Link-sharing site should retain its indexing policy');
const js = await readFile(new URL('app.js',root),'utf8');
const effects = await readFile(new URL('effects.js',root),'utf8');
if (!effects.includes('prefers-reduced-motion') || !effects.includes('if (reduced()) return')) problems.push('Missing motion guard');
if (/localStorage|sessionStorage|fetch\(/.test(js + effects)) problems.push('Unexpected data persistence or submission');
// Protect accessible media and the performance budget as content evolves.
for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
  if (!/\balt="[^"]+"/.test(img)) problems.push('Image needs descriptive alternative text');
  if (!/\bwidth="\d+"/.test(img) || !/\bheight="\d+"/.test(img)) problems.push('Image needs intrinsic dimensions');
}
if (/<iframe\b/.test(html)) problems.push('Video must remain opt-in rather than loading an iframe on first view');
const options = [...html.matchAll(/<option>([^<]+)<\/option>/g)].map(m => m[1]);
for (const [,interest] of html.matchAll(/data-interest="([^"]+)"/g)) {
  if (!options.includes(interest)) problems.push(`Engagement has no inquiry option: ${interest}`);
}
// Keep the motion layer optional and include it in the same delivery budget.
for (const name of ['photo-chapters','lines-rise','giant-type-pass','iris-opens','pinned-chapters','liquid-hover','word-highlight']) {
  if (!html.includes('data-moment="' + name + '"')) problems.push('Missing effect target ' + name);
}
if (!html.includes('<script src="effects.js" defer></script>')) problems.push('Missing deferred effects');
if (!html.includes('href="assets/tyler-classroom.webp"') && !html.includes('class="chapter" src="assets/tyler-classroom.webp"')) problems.push('Classroom must lead the photo chapters');
if (!html.includes('href="assets/portrait.jpg" as="image"') || html.includes('silk-folds')) problems.push('Preload the opening portrait');
for (const [,id] of html.matchAll(/data-service="([^"]+)"/g)) {
  if (!html.includes('<details class="service" id="' + id + '"')) problems.push('Unmatched audience service ' + id);
}
for (const item of ['data-service=', 'data-panel=', 'class="chapter"']) {
  if (html.split(item).length !== 4) problems.push('Expected three choices for ' + item);
}
let assetBytes = 0;
for (const entry of await readdir(new URL('assets/',root))) {
  assetBytes += (await stat(new URL(`assets/${entry}`,root))).size;
}
if (assetBytes > 1_200_000) problems.push('Local media exceeds the 1.2 MB budget');
let codeGzipBytes = 0;
for (const name of ['index.html','styles.css','app.js','effects.js']) {
  codeGzipBytes += gzipSync(await readFile(new URL(name,root))).length;
}
if (codeGzipBytes > 32_000) problems.push('Compressed HTML/CSS/JS exceeds the 32 KB budget');
console.log(`Media: ${assetBytes} bytes; HTML/CSS/JS gzip: ${codeGzipBytes} bytes.`);
if (problems.length) { console.error(problems.join('\n')); process.exitCode=1; }
else console.log(`Passed: unique IDs, one h1, internal links, local assets, safe no-JS inquiry, no persistence, image descriptions/dimensions, engagement routing, opt-in video, size budgets, and link-sharing indexing policy (${resolve(fileURLToPath(root))}).`);
