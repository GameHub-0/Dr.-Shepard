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
const lib = { reduced, clamp, once, scrub, split, fontsReady, coarse };

// headline-arrives
function headlineArrives(root, opts, lib) {
  const heading = root.matches('h1, h2') ? root : root.querySelector(opts.heading || 'h1, h2');
  if (!heading || lib.reduced() || document.documentElement.classList.contains('mo-safe')) { root.classList.add('is-done'); return {}; }
  const unit = opts.unit === 'chars' ? 'chars' : 'words';
  const inners = lib.split(heading, unit);
  const rest = root === heading ? [] : [...root.children].filter(c => c !== heading);
  root.classList.add('is-live');
  const dur = opts.duration || 900, delay = opts.delay ?? 120, step = opts.stagger ?? (unit === 'chars' ? 22 : 38);
  const EASE = 'cubic-bezier(.16, 1, .3, 1)';
  const anims = [];
  let done = false;
  const finish = () => { if (done) return; done = true; root.classList.add('is-done'); root.classList.remove('is-live'); anims.forEach(a => { try { a.cancel(); } catch { /* finished */ } }); };
  lib.fontsReady(500).then(() => {
    if (done) return;
    inners.forEach((i, k) => anims.push(i.animate([{ transform: 'translateY(108%)', opacity: 0.001 }, { transform: 'none', opacity: 1 }], { duration: dur, delay: delay + k * step, easing: EASE, fill: 'both' })));
    const after = delay + Math.min(inners.length, 14) * step + 160;
    rest.forEach((el, k) => anims.push(el.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: after + k * 110, easing: EASE, fill: 'both' })));
    Promise.all(anims.map(a => a.finished)).then(finish, finish);
  }).catch(finish);
  setTimeout(finish, 2800);   // failsafe: whatever stalled, show the heading even if font loading stalls
  return { destroy: finish };
}

// picture-develops (film variant only)
function film(root, img, opts, lib) {
  const dur = Math.max(1000, +opts.duration || 1600);
  let done = false, anim = null;
  root.classList.add('mo-pd--film');
  const finish = () => { if (done) return; done = true; anim?.cancel(); root.classList.remove('is-armed', 'is-live'); root.classList.add('is-done'); };
  const arm = () => { if (!done) root.classList.add('is-armed'); };
  const run = async () => {
    if (done) return;
    arm();
    try { if (!img.complete) await new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }); } catch { /* shows anyway */ }
    if (done) return;
    root.classList.add('is-live');
    // the darks come first (contrast), the colour last (saturation); the zoom settles over the whole run.
    // The change starts on the first frame and runs evenly to a soft landing: a print that sat still for
    // half a second would read as a picture still loading
    anim = img.animate([
      { filter: 'grayscale(1) contrast(.55) brightness(1.32)', transform: 'scale(1.06)' },
      { filter: 'grayscale(.8) contrast(.82) brightness(1.14)', offset: 0.3 },
      { filter: 'grayscale(.35) contrast(.95) brightness(1.04)', offset: 0.62 },
      { filter: 'grayscale(0) contrast(1) brightness(1)', transform: 'none' },
    ], { duration: dur, easing: 'cubic-bezier(.3, .2, .3, 1)', fill: 'both' });
    root.classList.remove('is-armed');
    anim.finished.then(finish, finish);
  };
  const r0 = root.getBoundingClientRect();
  if (r0.bottom > 0 && r0.top < innerHeight * 1.25) arm();
  const near = lib.once(root, arm, { threshold: 0, margin: '0px 0px 25% 0px' });
  // it develops once a quarter of it is on screen (less of a frame taller than half the screen), so the
  // faint print is seen only briefly before it starts to change
  const seen = lib.once(root, run, { threshold: Math.min(0.25, 0.4 * innerHeight / Math.max(1, r0.height)) });
  return { destroy() { near.destroy(); seen.destroy(); finish(); } };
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



// GameHub silk-folds. Retain the analytic surface derivatives and satin lighting.
// Map the lighting into our black-to-Benedictine-red range behind the photograph.
const satin = `
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float tick;
float fx_hash(vec2 p) {
  p = mod(floor(p), 1024.0);
  vec3 q = fract(vec3(p.x, p.y, p.x + p.y) * vec3(0.1031, 0.11369, 0.13787) + fract(37.0 * 0.00731));
  q += dot(q, q.yzx + 31.32);
  return fract((q.x + q.y) * q.z);
}

vec2 fx_grad(vec2 i) { float a = fx_hash(i) * 6.2831853; return vec2(cos(a),sin(a)); }
vec3 nd(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  vec2 ga = fx_grad(i), gb = fx_grad(i + vec2(1.0, 0.0)), gc = fx_grad(i + vec2(0.0, 1.0)), gd = fx_grad(i + vec2(1.0, 1.0));
  float va = dot(ga, f), vb = dot(gb, f - vec2(1.0, 0.0)), vc = dot(gc, f - vec2(0.0, 1.0)), vd = dot(gd, f - vec2(1.0, 1.0));
  float k4 = va - vb - vc + vd;
  float v = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k4;
  vec2 d = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) + du * (u.yx * k4 + vec2(vb, vc) - va);
  return vec3(v, d);
}


void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 p = (gl_FragCoord.xy - .5 * resolution) / resolution.y - pointer * .18;
  float t = tick * .32 + .6;
  // fold frame: a runs across the folds, b along them
  float ang = radians(-34.0);
  vec2 T = vec2(sin(ang), cos(ang));
  vec2 A = vec2(T.y, -T.x);
  float a = dot(p, A), b = dot(p, T);

  // calm area: flatter cloth, no sheen, a lightness the page text reads on
  float m = 0.0;
  float mm = smoothstep(0.0, 0.5, m);
  float depth = (0.12 + 0.32 * 0.92) * (1.0 - 0.8 * mm);

  // uneven spacing: the across coordinate is stretched and squeezed by slow noise
  vec3 wv = nd(vec2(a * 0.9 + 5.0, b * 0.35 - t * 0.6));
  float aw = a + 0.2 * wv.x;
  float dawA = 1.0 + 0.2 * 0.9 * wv.y, dawB = 0.2 * 0.35 * wv.z;

  // folds gather a little toward one end, like hanging cloth
  float fan = 1.0 + 0.36 * b;
  float af = aw * fan;
  vec2 dAF = vec2(fan * dawA, fan * dawB + 0.36 * aw);   // (d/da, d/db)

  // slow bends of each fold, from noise along the fold and time
  vec3 w1 = nd(vec2(b * 0.75 + 3.1, a * 0.3 + t * 2.0));
  vec3 w2 = nd(vec2(b * 1.1 - 7.3, a * 0.45 - t * 1.6 + 5.0));
  float ph1 = 2.1 * w1.x, ph2 = 2.4 * w2.x;
  vec2 dph1 = 2.1 * vec2(0.3 * w1.z, 0.75 * w1.y);
  vec2 dph2 = 2.4 * vec2(0.45 * w2.z, 1.1 * w2.y);

  float f1 = 7.4, f2 = 12.9, f3 = 3.9;
  float s1 = f1 * af + ph1 + t * 1.7;
  float s2 = f2 * af + ph2 - t * 1.2 + 1.3;
  float s3 = f3 * af + 0.8 * ph2 + 2.2;
  // the second fold set comes and goes along the cloth, so the folds are not a row of equal stripes
  float k2 = 0.22 + 0.3 * (0.5 + 0.5 * w1.x);
  float h = sin(s1) + k2 * sin(s2) + 0.6 * sin(s3);
  vec2 dh = cos(s1) * (f1 * dAF + dph1) + k2 * cos(s2) * (f2 * dAF + dph2) + 0.6 * cos(s3) * (f3 * dAF + 0.8 * dph2);
  float hs = h - 0.12 * h * h;
  dh *= 1.0 - 0.24 * h;

  vec2 g = (A * dh.x + T * dh.y) * depth / 4.6;
  vec3 n = normalize(vec3(-g, 1.0));

  // light from the upper left, the viewer straight ahead
  vec3 L = normalize(vec3(-0.5, 0.62, 0.6));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float diff = clamp((dot(n, L) + 0.25) / 1.25, 0.0, 1.0);
  diff = diff * diff * (3.0 - 2.0 * diff);

  // anisotropic sheen, broad: wider across the folds than a thin line, long along them
  vec3 X = normalize(vec3(A, 0.0) - n * dot(vec3(A, 0.0), n));
  vec3 Y = normalize(cross(n, X));
  float hx = dot(H, X), hy = dot(H, Y), hn = max(dot(H, n), 0.05);
  float spec = exp(-(hx * hx / 0.034 + hy * hy / 0.9) / (hn * hn));
  float broad = exp(-(hx * hx / 0.14 + hy * hy / 1.8) / (hn * hn));
  float sk = 0.94 * (1.0 - mm);

  float ao = 0.84 + 0.16 * smoothstep(-1.4, 0.8, hs);


  float value = clamp(diff * ao * .78 + .34 * broad + .4 * spec,0.,1.4);
  float weight = smoothstep(-.14,.74,uv.x + .13 * (1.0 - uv.y));
  vec3 base = vec3(.031,.030,.042);
  vec3 hue = vec3(.72,.017,.18) * value + vec3(.19,.034,.048)*spec;
  gl_FragColor = vec4(base + hue * weight,1.);
}`;

function silk(root) {
  const canvas = root.querySelector('canvas');
  const toggle = document.querySelector('.pause');
  const gl = canvas.getContext('webgl', {alpha:false, depth:false, antialias:false});
  let frame = 0, last = 0, elapsed = 0, visible = false;
  let x = 0, y = 0, aimX = 0, aimY = 0;
  const paused = () => toggle.dataset.paused === 'true';
  const canRun = () => !paused() && visible && !document.hidden;
  let render = () => {};
  let release = () => {};
  if (gl) {
    const program = gl.createProgram();
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    };
    compile(gl.VERTEX_SHADER, 'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}');
    compile(gl.FRAGMENT_SHADER, satin);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) gl.deleteProgram(program);
    else {
      gl.useProgram(program);
      const plane = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, plane);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
      release = () => {
        gl.deleteBuffer(plane);
        gl.useProgram(null);
        gl.deleteProgram(program);
      };
      const pos = gl.getAttribLocation(program,'pos');
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
      const uniforms = ['resolution','pointer','tick'].map(name => gl.getUniformLocation(program,name));
      render = () => {
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform2f(uniforms[0], canvas.width, canvas.height);
        gl.uniform2f(uniforms[1], x, y);
        gl.uniform1f(uniforms[2], elapsed);
        gl.drawArrays(gl.TRIANGLES,0,3);
      };
      root.classList.add('shaded');
    }
  }
  const resize = () => {
    const scale = Math.min(1, 1100 / root.clientWidth, 900 / root.clientHeight);
    canvas.width = Math.ceil(root.clientWidth * scale);
    canvas.height = Math.ceil(root.clientHeight * scale);
    render();
  };
  const draw = now => {
    if (!canRun()) return;
    if (now - last >= 32) {
      elapsed += Math.min(now - last, 64) / 1000;
      last = now;
      x += (aimX - x) * .12;
      y += (aimY - y) * .12;
      render();
    }
    frame = requestAnimationFrame(draw);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    root.classList.toggle('moving', canRun());
    if (canRun() && root.classList.contains('shaded')) frame = requestAnimationFrame(draw);
  };
  const play = () => {
    const stop = !paused();
    toggle.dataset.paused = String(stop);
    toggle.setAttribute('aria-label',stop ? 'Play background motion' : 'Pause background motion');
    sync();
  };
  const move = e => {
    aimX = e.clientX / innerWidth - .5;
    aimY = .5 - e.clientY / innerHeight;
  };
  const io = new IntersectionObserver(entries => { visible = entries.at(-1).isIntersecting; sync(); });
  io.observe(root);
  resize();
  toggle.hidden = false;
  toggle.addEventListener('click', play);
  addEventListener('resize', resize);
  addEventListener('pointermove', move, {passive:true});
  document.addEventListener('visibilitychange', sync);
  return { destroy() {
    io.disconnect();
    cancelAnimationFrame(frame);
    release();
    toggle.hidden = true;
    toggle.removeEventListener('click',play);
    removeEventListener('resize',resize);
    removeEventListener('pointermove',move);
    document.removeEventListener('visibilitychange',sync);
    root.classList.remove('moving','shaded');
  }};
}

const target = name => document.querySelector('[data-moment="' + name + '"]');
const hero = target('headline-arrives');
const question = target('word-highlight');
const original = [hero.querySelector('h1'), question, document.querySelector('.statement')].map(el => [el, el.cloneNode(true)]);
let running = [];
function syncMotion() {
  for (const effect of running) effect.destroy?.();
  running = [];
  for (const [el, copy] of original) {
    if (el.querySelector('.mo-w')) el.replaceChildren(...copy.cloneNode(true).childNodes);
  }
  hero.classList.remove('is-done');
  if (reduced()) return;
  const photo = target('picture-develops');
  photo.classList.remove('is-done');
  running.push(headlineArrives(hero, { stagger: 88, delay: 55, duration: 940 }, lib));
  running.push(film(photo, photo.querySelector('img'), { duration: 1550 }, lib));
  running.push(wordHighlight(question, { from: .88, to: .65 }, lib));
  running.push(windowParallax(target('window-parallax'), { travel: 10 }, lib));
  running.push(wordHighlight(document.querySelector('.statement'), { from: .95, to: .67 }, lib));
  running.push(silk(target('silk-folds')));
  running.push(printField(target('halftone-screen')));
}
rq.addEventListener('change', syncMotion);
syncMotion();
})();
