/* Adapted from GameHub's design-taste-frontend. MIT license follows.
MIT License

Copyright (c) 2026 Leonxlnx

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
'use strict';
(() => {
if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
const rq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const reduced = () => !!(rq && rq.matches);

const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function scrub(el, fn, { mode = 'hold', margin = '25% 0px' } = {}) {
  // on from the start, with the scroll listener: an observer that never reports (a dead stub, a page it cannot reach) leaves the
  // moment following the scroll instead of frozen at its first state; the observer turns it off when the target is far away
  let on = true, raf = 0, last = -1;
  const tick = () => {
    raf = 0;
    if (!on) return;
    const r = el.getBoundingClientRect(), vh = innerHeight;
    let p = mode === 'view' ? (vh - r.top) / (vh + r.height) : -r.top / Math.max(1, r.height - vh);
    p = clamp(p);
    if (p !== last) { last = p; fn(p, r); }
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(es => {
    on = es[es.length - 1].isIntersecting;
    removeEventListener('scroll', req); removeEventListener('resize', req);
    if (on) { addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); req(); }
  }, { rootMargin: margin });
  io.observe(el);
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); req();
  return {
    update: () => { last = -1; req(); },
    destroy() { io.disconnect(); removeEventListener('scroll', req); removeEventListener('resize', req); if (raf) cancelAnimationFrame(raf); },
  };
}

// Wait for a real slice of the photo, even if its top edge sits above the fold.
function once(el, fn, { threshold = 0, margin = '0px' } = {}) {
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting && e.intersectionRatio >= threshold)) {
      io.disconnect();
      fn();
    }
  }, { threshold, rootMargin: margin });
  io.observe(el);
  return { destroy: () => io.disconnect() };
}

function split(el, unit = 'words') {
  // Keep the actual text in the accessibility tree, including the quoted question.
  const inners = [];
  const wrap = (text, cls) => {
    const s = document.createElement('span');
    s.className = cls;
    const i = document.createElement('span');
    i.className = 'mo-i';
    i.textContent = text;
    s.append(i);
    inners.push(i);
    return s;
  };
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          if (unit === 'chars') {
            const w = document.createElement('span');
            w.className = 'mo-w';
            for (const ch of part) w.append(wrap(ch, 'mo-c'));
            frag.append(w);
          } else frag.append(wrap(part, 'mo-w'));
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('mo-w')) {
        // a link or button inside keeps its name: its words are hidden with the rest, so it is named first
        if (n.matches('a[href], button') && !n.getAttribute('aria-label') && n.textContent.trim()) n.setAttribute('aria-label', n.textContent.replace(/\s+/g, ' ').trim());
        walk(n);
      }
    });
  };
  walk(el);

  return inners;
}


const fontsReady = (ms = 900) => Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, ms))]);
function lines(words) {
  const out = [];
  let top = null;
  for (const w of words) {
    const t = w.offsetTop;
    if (top === null || Math.abs(t - top) > 2) { out.push([]); top = t; }
    out[out.length - 1].push(w);
  }
  return out;
}

const lib = { reduced, clamp, once, scrub, split, fontsReady, coarse, lines, lerp: (a,b,t) => a+(b-a)*t };

function linesRise(root, opts, lib) {
  const heading = root.querySelector(opts.heading || 'h2, h1, h3');
  if (!heading || lib.reduced() || document.documentElement.classList.contains('mo-safe')) { root.classList.add('is-done'); return {}; }
  const inners = lib.split(heading, 'words');
  const words = inners.map(i => i.parentElement);
  const follow = [...root.querySelectorAll(opts.follow || '.section-head > :not(h1):not(h2):not(h3), .mo-lr__follow')].filter(el => el !== heading && !el.contains(heading));
  // .is-live (the masks) is set only once the section nears the screen (see arm below): a section no observer reports keeps its heading
  const EXPO = 'cubic-bezier(.16, 1, .3, 1)';
  const anims = [];
  let done = false, seen = null, arm = null;
  const finish = () => { if (done) return; done = true; root.classList.add('is-done'); root.classList.remove('is-live'); anims.forEach(a => { try { a.cancel(); } catch { /* finished */ } }); };
  lib.fontsReady().then(() => {
    if (done) return;
    const groups = lib.lines(words);
    const lineOf = new Map();
    groups.forEach((g, li) => g.forEach(w => lineOf.set(w, li)));
    arm = lib.once(root, () => { if (!done) root.classList.add('is-live'); }, { threshold: 0, margin: '0px 0px 25% 0px' });
    seen = lib.once(root, () => {
      root.classList.add('is-live');
      words.forEach(w => anims.push(w.querySelector('.mo-i').animate([{ transform: 'translateY(106%)' }, { transform: 'none' }], { duration: 1000, delay: lineOf.get(w) * 90, easing: EXPO, fill: 'both' })));
      const after = groups.length * 90 + 160;
      follow.forEach((el, k) => anims.push(el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: after + k * 100, easing: EXPO, fill: 'both' })));
      Promise.all(anims.map(a => a.finished)).then(finish, finish);
    }, { threshold: Math.min(opts.threshold ?? 0.3, 0.6 * innerHeight / Math.max(1, root.getBoundingClientRect().height)) });
  }).catch(finish);
  return { destroy() { arm?.destroy(); seen?.destroy(); finish(); } };
}

function giantTypePass(root, opts, lib) {
  const type = root.querySelector('.mo-gt__type') || root.querySelector('h1, h2');
  if (!type) return {};
  const src = opts.image || type.dataset.image;
  if (!src) return {};
  type.style.setProperty('--mo-img', `url("${src}")`);
  type.style.setProperty('--mo-x', `${lib.clamp(+(opts.focus ?? 50), 0, 100)}%`);
  const fy = lib.clamp(+(opts.focusY ?? 62), 0, 100);
  type.style.setProperty('--mo-y', `${fy}%`);
  root.classList.add('is-live');
  if (lib.reduced()) return {};
  const travel = Math.max(0, Math.min(100, +opts.travel || 60));
  const lo = lib.clamp(fy - travel / 2, 0, 100), hi = lib.clamp(fy + travel / 2, 0, 100);
  const s = lib.scrub(root, p => { type.style.setProperty('--mo-y', `${lib.lerp(hi, lo, p).toFixed(2)}%`); }, { mode: 'view' });
  return { destroy() { s.destroy(); root.classList.remove('is-live'); type.style.removeProperty('--mo-y'); } };
}

// word-highlight
function wordHighlight(root, opts, lib) {
  const text = root.matches('p, h2, h3, blockquote') ? root : (root.querySelector('.mo-wh__text') || [...root.querySelectorAll('p, h2, h3, blockquote')].find(p => !p.matches('.t-label, .t-small, .muted')));
  if (!text) return {};
  root.classList.add('mo-wh');
  const words = lib.split(text, 'words').map(i => i.parentElement);
  if (lib.reduced()) { words.forEach(w => w.classList.add('is-on')); root.classList.add('is-done'); return {}; }
  const from = opts.from ?? 0.85, to = opts.to ?? 0.45;
  let n = -1;
  const s = lib.scrub(text, (p, r) => {
    const vh = innerHeight, start = vh * from, end = vh * to;
    const t = lib.clamp((start - r.top) / Math.max(1, (start - end) + r.height));
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;   // page bottom: it can climb no further, the statement stands in full ink
    const k = atEnd ? words.length : Math.round(t * words.length);
    if (k === n) return;
    n = k;
    words.forEach((w, i) => w.classList.toggle('is-on', i < k));
  }, { mode: 'view' });
  return { destroy: s.destroy };
}

// window-parallax
function windowParallax(root, opts, lib) {
  const img = root.querySelector('img');
  if (!img) return {};
  root.classList.add('mo-wp');
  if (lib.reduced()) return {};
  const travel = lib.clamp(+opts.travel || 12, 4, 20);
  root.style.setProperty('--mo-travel', `${travel}%`);
  root.classList.add('is-live');
  const s = lib.scrub(root, (p, r) => { img.style.transform = `translateY(${((0.5 - p) * 2 * (travel / 100) * r.height).toFixed(1)}px)`; }, { mode: 'view' });
  return { destroy() { s.destroy(); img.style.transform = ''; root.classList.remove('is-live'); } };
}


// GameHub halftone-screen, with its dot-area calculation ported to Canvas 2D.
// The shaded arc responds to cursor-spotlight's eased pointer, then rests.
function printField(root) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.ResizeObserver) return {};
  const rest = [.22, .78];
  let width, height, cells;
  const set = (x, y) => {
    const radius = Math.min(width, height) * .57;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#61051e';
    ctx.beginPath();
    for (const [u,v,size] of cells) {
      const d = Math.hypot(u - x * width, v - y * height) / radius;
      const amount = Math.max(0, 1 - Math.abs(d - .57) * 1.85);
      const r = size * Math.sqrt((.6 * amount ** 2 + .12 * Math.max(0, 1-d)) / Math.PI);
      if (r < .45) continue;
      ctx.moveTo(u + r, v);
      ctx.arc(u, v, r, 0, Math.PI * 2);
    }
    ctx.fill();
  };
  const resize = () => {
    width = root.clientWidth;
    height = root.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    const cell = Math.max(8, Math.sqrt(width * height / 3600));
    cells = [];
    for (let i = 0; i <= height / cell + 1; i++) {
      for (let j = 0; j <= width / cell + 1; j++) {
        cells.push([(j - (i % 2) / 2) * cell, i * cell, cell]);
      }
    }
    set(...rest);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  if (coarse()) {
    const drift = scrub(root, p => set(.08 + p * .35, .8 - p * .6), { mode: 'view' });
    return { destroy() { drift.destroy(); observer.disconnect(); } };
  }
  let tx = rest[0], ty = rest[1], cx = tx, cy = ty, raf = 0;
  const tick = () => {
    raf = 0;
    cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
    set(cx, cy);
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(tick); else { cx = tx; cy = ty; set(tx, ty); }
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const move = e => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; req(); };
  const leave = () => { tx = rest[0]; ty = rest[1]; req(); };
  root.addEventListener('pointermove', move, { passive: true });
  root.addEventListener('pointerleave', leave);
  return { destroy() { observer.disconnect(); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); if (raf) cancelAnimationFrame(raf); } };
}




// GameHub liquid-hover, only mounted around the opt-in film poster.
const VERT = 'attribute vec2 a_pos; varying vec2 v_uv; void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }';
// the flow map: a 2-channel vector field stored around 0.5 in 8 bits; each frame it diffuses, decays,
// loses a dead zone of 1.5 levels (so a stored value within a level of the centre drains to zero) and
// takes the pointer's velocity under a gaussian brush
const FLOW = `precision mediump float; varying vec2 v_uv;
uniform sampler2D u_prev; uniform vec2 u_pointer; uniform vec2 u_vel; uniform float u_decay; uniform float u_drain; uniform float u_radius; uniform vec2 u_texel; uniform float u_aspect;
void main() {
  vec4 c = texture2D(u_prev, v_uv);
  vec4 n = texture2D(u_prev, v_uv + vec2(u_texel.x, 0.0)) + texture2D(u_prev, v_uv - vec2(u_texel.x, 0.0)) + texture2D(u_prev, v_uv + vec2(0.0, u_texel.y)) + texture2D(u_prev, v_uv - vec2(0.0, u_texel.y));
  vec2 enc = mix(c.xy, n.xy * 0.25, 0.42);
  vec2 fl = (enc - 0.5) * 2.0 * u_decay;
  fl = sign(fl) * max(abs(fl) - vec2(u_drain), vec2(0.0));
  vec2 d = (v_uv - u_pointer) * vec2(u_aspect, 1.0);
  float g = exp(-dot(d, d) / (u_radius * u_radius));
  fl += u_vel * g;
  fl = clamp(fl, -1.0, 1.0);
  gl_FragColor = vec4(fl * 0.5 + 0.5, 0.0, 1.0);
}`;
// the picture, displaced by the flow (the same dead zone, so a resting map draws the plain picture),
// with a hair of colour split along the push and a wet shine: the slope of the flow's strength is
// lit from the upper left, so a ripple has a bright crest and a shaded trough like water does
const DRAW = `precision mediump float; varying vec2 v_uv;
uniform sampler2D u_img; uniform sampler2D u_flow; uniform vec2 u_cover; uniform float u_amp; uniform vec2 u_ftex;
vec2 flow(vec2 p) { vec2 f = (texture2D(u_flow, p).xy - 0.5) * 2.0; return sign(f) * max(abs(f) - vec2(1.5 / 255.0), vec2(0.0)); }
void main() {
  vec2 fl = flow(v_uv);
  float m = length(fl);
  float sx = length(flow(v_uv + vec2(u_ftex.x, 0.0))) - length(flow(v_uv - vec2(u_ftex.x, 0.0)));
  float sy = length(flow(v_uv + vec2(0.0, u_ftex.y))) - length(flow(v_uv - vec2(0.0, u_ftex.y)));
  float shine = clamp((sy - sx) * 2.5, -0.12, 0.28);
  vec2 uv = (v_uv - 0.5) * u_cover + 0.5;
  vec2 o = fl * u_amp;
  vec3 col;
  col.r = texture2D(u_img, uv - o * 1.01).r;
  col.g = texture2D(u_img, uv - o).g;
  col.b = texture2D(u_img, uv - o * 0.99).b;
  col += shine + smoothstep(0.03, 0.5, m) * 0.06;
  gl_FragColor = vec4(col, 1.0);
}`;
const FS = 128;

function liquidHover(root, opts, lib) {
  const img = root.querySelector('img');
  if (!img) return {};
  root.classList.add('mo-lq');
  if (lib.reduced() || lib.coarse() || root.dataset.momentOff != null) return {};
  const amp = 0.2 * lib.clamp(+opts.strength || 0.7, 0.1, 1);
  const radius = lib.clamp(+opts.radius || 0.14, 0.05, 0.3);
  const decay = lib.clamp(+opts.decay || 0.985, 0.9, 0.995);
  let canvas = null, gl = null, progFlow = null, progDraw = null, tex = null, fbo = [], raf = 0, near = false, dead = false, energy = 0, ping = 0, freeTimer = 0, lastT = 0;
  const pt = { x: 0.5, y: 0.5, vx: 0, vy: 0, has: false };
  // the page's one count of live WebGL contexts (window.__tpGl, at most __tpGlMax or 4): refused, the photograph stays as it is
  const tpMax = () => window.__tpGlMax || 4;
  let held = false;
  const take = () => { const n = window.__tpGl || 0; if (n >= tpMax()) return false; window.__tpGl = n + 1; held = true; return true; };
  const give = () => { if (held) { window.__tpGl = Math.max(0, (window.__tpGl || 0) - 1); held = false; } };
  const fail = why => { give(); if (canvas) { try { gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* gone */ } canvas.remove(); } canvas = gl = null; fbo = []; root.dataset.momentFallback = why; dead = true; };

  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
  const program = frag => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag)); gl.bindAttribLocation(p, 0, 'a_pos'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link'); return p; };
  const target = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FS, FS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f };
  };
  // both flow buffers to the centre value: no flow anywhere
  const clear = () => {
    if (!gl) return;
    gl.clearColor(0.5, 0.5, 0, 1);
    for (const { f } of fbo) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  const size = () => {
    const w = root.clientWidth, h = root.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const cap = Math.sqrt(1.2e6 / Math.max(1, w * h));          // about 1.2 megapixels at most
    const s = Math.min(dpr, cap);
    canvas.width = Math.max(2, Math.round(w * s)); canvas.height = Math.max(2, Math.round(h * s));
  };
  const mount = () => {
    if (dead || canvas || !img.naturalWidth) return;
    if (!take()) return;
    canvas = document.createElement('canvas');
    canvas.className = 'mo-lq__gl';
    canvas.setAttribute('aria-hidden', 'true');
    const attrs = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
    gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    if (!gl) return fail('no-webgl');
    try {
      progFlow = program(FLOW); progDraw = program(DRAW);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (gl.getError() !== gl.NO_ERROR) throw new Error('texture');
      fbo = [target(), target()];
      clear();
    } catch (e) { console.warn('liquid-hover:', e.message); return fail('shader-error'); }
    size();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); free(); }, { once: true });
    root.append(canvas);
    draw();
  };
  const free = () => { give(); if (!canvas) return; try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* gone */ } canvas.remove(); canvas = gl = null; fbo = []; if (raf) cancelAnimationFrame(raf); raf = 0; energy = 0; };
  const u = (p, n) => gl.getUniformLocation(p, n);
  const draw = () => {
    if (!gl) return;
    const ca = canvas.width / canvas.height, ia = img.naturalWidth / img.naturalHeight;
    // the decay and the drain are per 16.7 ms of wall time, not per frame, so a ripple lives about a
    // second on a slow machine too (a dropped frame decays as the frames it stood for, 6 at most)
    const now = performance.now(), frames = lastT ? Math.min(6, Math.max(0.25, (now - lastT) / 16.67)) : 1;
    lastT = now;
    const decayF = Math.pow(decay, frames), drain = Math.min(0.04, 1 / 255 * frames);
    // the flow step
    gl.useProgram(progFlow);
    gl.viewport(0, 0, FS, FS);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[1 - ping].f);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fbo[ping].t);
    gl.uniform1i(u(progFlow, 'u_prev'), 0);
    gl.uniform2f(u(progFlow, 'u_pointer'), pt.x, pt.y);
    gl.uniform2f(u(progFlow, 'u_vel'), pt.vx, pt.vy);
    gl.uniform1f(u(progFlow, 'u_decay'), decayF);
    gl.uniform1f(u(progFlow, 'u_drain'), drain);
    gl.uniform1f(u(progFlow, 'u_radius'), radius);
    gl.uniform2f(u(progFlow, 'u_texel'), 1 / FS, 1 / FS);
    gl.uniform1f(u(progFlow, 'u_aspect'), ca);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ping = 1 - ping;
    // the picture
    gl.useProgram(progDraw);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fbo[ping].t);
    gl.uniform1i(u(progDraw, 'u_img'), 0);
    gl.uniform1i(u(progDraw, 'u_flow'), 1);
    gl.uniform2f(u(progDraw, 'u_cover'), ia > ca ? ca / ia : 1, ia > ca ? 1 : ia / ca);
    gl.uniform1f(u(progDraw, 'u_amp'), amp);
    gl.uniform2f(u(progDraw, 'u_ftex'), 1 / FS, 1 / FS);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the strongest flow the map can still hold: what this frame injected plus what was there, decayed
    // and drained exactly as the shader does it (diffusion only lowers it further), so the loop stops
    // only once the map is really empty. The pointer's push is spent over a few frames whatever the
    // frame rate, so a slow machine injects the same push in fewer, larger steps.
    energy = Math.min(1, Math.max(0, energy * decayF - drain) + Math.hypot(pt.vx, pt.vy));
    pt.vx *= 0.55; pt.vy *= 0.55;
  };
  const loop = () => {
    raf = 0;
    if (!gl || !near || document.hidden) return;
    draw();
    if (energy > 0) raf = requestAnimationFrame(loop);
    else { pt.vx = pt.vy = 0; clear(); draw(); energy = 0; lastT = 0; }   // the ripple spent: no flow, the plain picture
  };
  const wake = () => { if (!raf && gl && near) { if (!energy) lastT = 0; raf = requestAnimationFrame(loop); } };
  const move = e => {
    const r = root.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    if (pt.has) { pt.vx = lib.clamp(pt.vx + (x - pt.x) * 4.0, -1, 1); pt.vy = lib.clamp(pt.vy + (y - pt.y) * 4.0, -1, 1); }
    pt.x = x; pt.y = y; pt.has = true;
    wake();
  };
  const leave = () => { pt.has = false; };
  const io = new IntersectionObserver(es => {
    near = es[es.length - 1].isIntersecting;
    clearTimeout(freeTimer);
    if (near) { if (img.complete && img.naturalWidth) mount(); else img.addEventListener('load', mount, { once: true }); wake(); }
    else freeTimer = setTimeout(free, 4000);
  }, { rootMargin: '20% 0px' });
  io.observe(root);
  const ro = new ResizeObserver(() => { if (canvas) { size(); draw(); } });
  ro.observe(root);
  root.addEventListener('pointermove', move, { passive: true });
  root.addEventListener('pointerleave', leave);
  const vis = () => { if (!document.hidden) wake(); };
  document.addEventListener('visibilitychange', vis);
  return { destroy() { near = false; img.removeEventListener('load', mount); io.disconnect(); ro.disconnect(); clearTimeout(freeTimer); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', vis); free(); } };
}


// GameHub photo-chapters. Keep each photograph, example and inquiry topic together.
// Buttons move to the same scroll positions as a wheel or touch gesture.
function photoChapters(root) {
  const stage = root.querySelector('.hero-stage');
  const pics = [...stage.querySelectorAll('.chapter')];
  const controls = stage.querySelector('.audience-choices');
  const choices = [...controls.querySelectorAll('button')];
  const copy = stage.querySelector('.scene-copy');
  const [heading, intro, link] = copy.children;
  const messages = [
    [heading.textContent, intro.textContent, link.textContent],
    ['Help first-year students find their people.', 'Walk through a student’s first weeks on campus and find the moments when a personal invitation could make a difference.', 'Explore campus advising'],
    ['What do you say after a student falls short?', 'Bring a conversation you’ve been putting off. Practice giving honest feedback while keeping the student engaged.', 'Explore educator workshops']
  ];
  link.addEventListener('click', () => {
    const service = document.querySelector(link.hash);
    service.open = true;
    requestAnimationFrame(() => service.querySelector('summary').focus({preventScroll:true}));
  });
  let current = -1, frame = 0, travel = 0, head = 0, releaseTimer = 0;
  function show(k) {
    if (k === current) return;
    current = k;
    pics.forEach((img,i) => {
      img.setAttribute('aria-hidden', String(i !== k));
      choices[i].setAttribute('aria-pressed',String(i === k));
    });
    [heading.textContent, intro.textContent, link.textContent] = messages[k];
    link.hash = choices[k].dataset.service;
    if (!reduced()) copy.animate([{opacity:.3,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:400,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  function draw(p) {
    const seg = 1 / pics.length;
    let k = 0;
    pics.forEach((pic,i) => {
      const u = i === 0 ? 1 : clamp((p - (i - .25) * seg) / (.45 * seg));
      const e = 1 - (1 - u) ** 3;
      pic.style.setProperty('--cut', ((1-e)*100).toFixed(2) + '%');
      pic.style.setProperty('--zoom', (1 + .055 * (1-e)).toFixed(4));
      if (u >= .5) k = i;
    });
    show(k);
  }
  const tick = () => {
    frame = 0;
    if (!travel || releaseTimer) return;
    draw(clamp((head - root.getBoundingClientRect().top) / travel));
  };
  const request = () => { if (!frame && travel) frame = requestAnimationFrame(tick); };
  function size() {
    head = document.querySelector('.header').getBoundingClientRect().height;
    const height = stage.offsetHeight;
    const fits = !reduced() && height + head <= innerHeight + 2 && innerHeight >= 600;
    travel = fits ? Math.round(height * 1.18) : 0;
    root.style.setProperty('--travel',travel + 'px');
    root.classList.toggle('held',fits);
    if (fits) tick();
    else draw(Math.max(0,current) / (pics.length-1));
  }
  controls.hidden = false;
  function release() {
    clearTimeout(releaseTimer);
    releaseTimer = 0;
    request();
  }
  function waitForScroll() {
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(release, 140);
  }
  addEventListener('scroll', () => { if (releaseTimer) waitForScroll(); }, {passive:true});
  choices.forEach((button, index) => button.addEventListener('click', () => {
    const start = scrollY + root.getBoundingClientRect().top - head;
    const progress = index / (choices.length - 1);
    // Selecting a destination skips intermediate chapters. Wheel and touch still scrub.
    if (travel) {
      waitForScroll();
      scrollTo({top:start + travel * progress, behavior:'smooth'});
    } else {
      root.scrollIntoView({block:'start', behavior:reduced() ? 'instant' : 'smooth'});
    }
    if (current !== index && !reduced()) {
      stage.querySelector('.chapter-photos').animate(
        [{opacity:.4, transform:'scale(1.045)'},{opacity:1, transform:'scale(1)'}],
        {duration:550, easing:'cubic-bezier(.2,.8,.2,1)'});
    }
    draw(progress);
  }));
  addEventListener('scroll', request, {passive:true});
  addEventListener('resize',size);
  rq.addEventListener('change',size);
  if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
  size();
}

// Iris reveals the biography gallery as it enters the viewport.
// Keep the entire surface available if a visitor tabs into it.
function irisOpens(root) {
  const inner = root.querySelector('.audience-inner');
  const s = scrub(root, (p,r) => {
    const u = clamp((innerHeight*.98 - r.top) / (innerHeight*.64));
    const t = 1 - (1-u)**2;
    const radius = Math.hypot(r.width * .5, r.height * .75) + 2;
    inner.style.setProperty('--radius', (radius * t).toFixed(1)+'px');
  }, {mode:'view'});
  return {destroy() { s.destroy(); inner.style.removeProperty('--radius'); }};
}

const target = name => document.querySelector('[data-moment="' + name + '"]');
const hero = target('lines-rise');
const question = target('word-highlight');
const original = [hero.querySelector('h1'),question].map(el => [el,el.cloneNode(true)]);
let running = [];
function syncMotion() {
  for (const effect of running) effect.destroy?.();
  running = [];
  for (const [el, copy] of original) {
    if (el.querySelector('.mo-w')) el.replaceChildren(...copy.cloneNode(true).childNodes);
  }
  hero.classList.remove('is-done');
  if (reduced()) return;
  running.push(linesRise(hero, { threshold:.12 }, lib));
  running.push(irisOpens(target('iris-opens')));
  running.push(giantTypePass(target('giant-type-pass'), { travel:94, focusY:50 }, lib));
  running.push(wordHighlight(question, {from:.88, to:.65}, lib));
  running.push(windowParallax(target('window-parallax'), { travel:10 }, lib));
  running.push(printField(target('halftone-screen')));
  if (window.ResizeObserver) running.push(liquidHover(target('liquid-hover'), {strength:.42, radius:.12}, lib));
}
photoChapters(target('photo-chapters'));
rq.addEventListener('change', syncMotion);
syncMotion();
})();
