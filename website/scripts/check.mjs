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
const js = (await readFile(new URL('app.js',root),'utf8')) + (await readFile(new URL('boot.js',root),'utf8'));
if (/localStorage|sessionStorage|fetch\(/.test(js)) problems.push('Unexpected data persistence or submission');
// Protect accessible media and the performance budget as content evolves.
for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
  // Repeat appearances of a photo already described elsewhere are marked decorative.
  if (!/\balt="[^"]+"/.test(img) && !/\balt="" data-decorative\b/.test(img)) problems.push('Image needs descriptive alternative text or an explicit decorative marker');
  if (!/\bwidth="\d+"/.test(img) || !/\bheight="\d+"/.test(img)) problems.push('Image needs intrinsic dimensions');
}
if (/<iframe\b/.test(html)) problems.push('Video must remain opt-in rather than loading an iframe on first view');
const options = [...html.matchAll(/<option>([^<]+)<\/option>/g)].map(m => m[1]);
for (const [,interest] of html.matchAll(/data-interest="([^"]+)"/g)) {
  if (!options.includes(interest)) problems.push(`Engagement has no inquiry option: ${interest}`);
}
// The pathway must stay readable without JavaScript: four phase cards, none hidden.
const cards = [...html.matchAll(/<li class="phase" id="(phase-[a-z]+)"/g)];
if (cards.length !== 4) problems.push('Expected four pathway phase cards');
if (/<li class="phase"[^>]*\bhidden\b/.test(html)) problems.push('Phases must be visible without JavaScript');
// The logo is a made-up mark and must stay decorative next to the real name.
if (!/<svg class="mark mark--header"[^>]*aria-hidden="true"/.test(html)) problems.push('Logo mark should be decorative');
if (!html.includes('It has not been sent.')) problems.push('Prepared inquiry must state that it has not been sent');
if (/[\u2014\u2013]/.test(html)) problems.push('Visible copy should not use em or en dashes');
let assetBytes = 0;
for (const entry of await readdir(new URL('assets/',root))) {
  assetBytes += (await stat(new URL(`assets/${entry}`,root))).size;
}
if (assetBytes > 1_200_000) problems.push('Local media exceeds the 1.2 MB budget');
let codeGzipBytes = 0;
for (const name of ['index.html','styles.css','app.js','boot.js']) {
  codeGzipBytes += gzipSync(await readFile(new URL(name,root))).length;
}
if (codeGzipBytes > 32_000) problems.push('Compressed HTML/CSS/JS exceeds the 32 KB budget');
console.log(`Media: ${assetBytes} bytes; HTML/CSS/JS gzip: ${codeGzipBytes} bytes.`);
if (problems.length) { console.error(problems.join('\n')); process.exitCode=1; }
else console.log(`Passed: unique IDs, one h1, internal links, local assets, safe no-JS inquiry, no persistence, image descriptions/dimensions, engagement routing, pathway cards, decorative logo, not-sent notice, opt-in video, size budgets, and link-sharing indexing policy (${resolve(fileURLToPath(root))}).`);
