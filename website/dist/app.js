// Progressive enhancement only. Without this file every section, all four
// phases, every caption, the download and the college contact link still work.
// boot.js has already added .js, and .motion when reduced motion is not requested.
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const motion = root.classList.contains('motion');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const wide = window.matchMedia('(min-width: 64rem) and (min-height: 40rem)');
  const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
  const ROMAN = ['I', 'II', 'III', 'IV'];

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // ---- Navigation disclosure (small screens) ----
  const header = $('.site-header');
  const menuButton = $('.menu-button');
  const nav = $('#site-nav');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    $('.menu-button__label', menuButton).textContent = open ? 'Close' : 'Menu';
    if (open) header.classList.remove('is-hidden');
  };
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { setMenu(false); menuButton.focus(); }
    });
    window.matchMedia('(min-width: 68rem)').addEventListener('change', () => setMenu(false));
  }
  // The header steps aside while reading down and returns when scrolling up or tabbing into it.
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  // ---- Current section in the navigation ----
  const navLinks = $$('.site-nav a[href^="#"]');
  const sections = navLinks.map((link) => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of navLinks) {
          if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        }
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((section) => spy.observe(section));
  }

  // ---- Reveal on scroll ----
  const revealItems = $$('[data-reveal]');
  if ('IntersectionObserver' in window && motion) {
    const reveal = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealItems.forEach((item) => reveal.observe(item));
  } else revealItems.forEach((item) => item.classList.add('is-visible'));

  // ---- Manifesto words (split once; screen readers still read one sentence) ----
  const manifesto = $('#manifesto');
  let words = [];
  if (manifesto && motion) {
    const text = manifesto.textContent.trim();
    manifesto.setAttribute('aria-label', text);
    manifesto.replaceChildren(...text.split(/\s+/).flatMap((word, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = word;
      return i ? [document.createTextNode(' '), span] : [span];
    }));
    words = $$('.w', manifesto);
  }

  // ---- Practice cycle ----
  const cycle = $('#cycle');
  const cyclePin = $('#cycle-pin');
  const cycleNodes = $$('.cycle__node', cycle || document);
  const cycleWord = $('#cycle-word');
  const cycleStep = $('#cycle-step');
  const STEPS = ['Notice', 'Name', 'Reflect', 'Practice', 'Return'];
  let shownStep = -2;
  const showStep = (step) => {
    if (step === shownStep) return;
    shownStep = step;
    cycleNodes.forEach((node, i) => node.classList.toggle('is-on', i <= step));
    const label = step < 0 ? ['Five steps', 'then begin again'] : step >= STEPS.length ? ['Then', 'begin again'] : [`Step ${step + 1} of 5`, STEPS[step]];
    cycleWord.classList.add('is-swapping');
    setTimeout(() => { cycleStep.textContent = label[0]; cycleWord.textContent = label[1]; cycleWord.classList.remove('is-swapping'); }, 180);
  };
  if (cycle && !motion) cycle.classList.add('is-drawn');

  // ---- Horizontal tracks: a pinned stage whose list travels sideways with the scroll ----
  const makeTrack = (pin, list) => {
    if (!pin || !list) return null;
    const t = { pin, list, distance: 0 };
    t.size = () => {
      if (motion && wide.matches) {
        t.distance = Math.max(0, list.scrollWidth - window.innerWidth);
        pin.style.height = `${t.distance + window.innerHeight}px`;
      } else {
        t.distance = 0;
        pin.style.height = '';
        list.style.removeProperty('--x');
      }
    };
    t.progress = () => clamp(-pin.getBoundingClientRect().top / Math.max(t.distance, 1));
    return t;
  };
  const phaseTrack = makeTrack($('#track-pin'), $('#phases'));
  const engageTrack = makeTrack($('#engage-pin'), $('#engagement-list'));
  const tracks = [phaseTrack, engageTrack].filter(Boolean);
  const sizeTracks = () => tracks.forEach((t) => t.size());
  const phases = $$('.phase');
  const weekNow = $('#week-now');
  const ruler = $('.ruler');
  const pages = $$('[data-page]');
  const engageNow = $('#engage-now');
  const segs = $$('.htrack__progress i');
  // Keyboard: a focused page is brought into view by scrolling the page, not the hidden stage.
  if (engageTrack) {
    const stage = engageTrack.pin.firstElementChild;
    stage.addEventListener('scroll', () => { stage.scrollLeft = 0; });
    pages.forEach((page, i) => page.addEventListener('focusin', () => {
      if (!engageTrack.distance) return;
      requestAnimationFrame(() => {
        stage.scrollLeft = 0;
        const top = engageTrack.pin.getBoundingClientRect().top + window.scrollY;
        const target = top + (engageTrack.distance * i) / Math.max(pages.length - 1, 1);
        if (Math.abs(window.scrollY - target) > 4) window.scrollTo({ top: target, behavior: 'instant' });
      });
    }));
  }

  // ---- One scroll loop for every scroll-linked effect ----
  const aboutPhoto = $('#about-photo');
  const filmStage = $('#film-stage');
  const hero = $('.hero');
  const seal = $('.seal');
  const progress = (el, start, end) => {
    const rect = el.getBoundingClientRect();
    return clamp((start - rect.top) / (start - end));
  };
  let lastY = window.scrollY;
  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const docH = document.documentElement.scrollHeight - vh;
    header.style.setProperty('--read', (docH > 0 ? y / docH : 0).toFixed(4));
    if (!nav.classList.contains('is-open') && !header.contains(document.activeElement)) {
      header.classList.toggle('is-hidden', y > lastY && y > vh * 0.6);
    }
    lastY = y;
    if (!motion) return;

    if (hero && y < vh * 1.3) { hero.style.setProperty('--hy', y.toFixed(1)); hero.style.setProperty('--hs', clamp(y / vh).toFixed(3)); }
    if (aboutPhoto) aboutPhoto.style.setProperty('--par', progress(aboutPhoto, vh, -aboutPhoto.offsetHeight).toFixed(4));
    if (words.length) {
      const p = progress(manifesto, vh * 0.85, vh * 0.3);
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    }
    if (cycle && cyclePin) {
      if (wide.matches) {
        const rect = cyclePin.getBoundingClientRect();
        const p = clamp(-rect.top / Math.max(cyclePin.offsetHeight - vh, 1));
        cycle.style.setProperty('--c', Math.min(1, p * 1.12).toFixed(4));
        cycle.classList.toggle('is-drawn', p > 0.02);
        showStep(p < 0.02 ? -1 : Math.min(STEPS.length, Math.floor(p * 1.12 * STEPS.length)));
      } else {
        const p = progress(cycle, vh * 0.85, vh * 0.25);
        cycle.style.setProperty('--c', p.toFixed(4));
        cycle.classList.toggle('is-drawn', p > 0.05);
        showStep(p < 0.05 ? -1 : Math.min(STEPS.length, Math.floor(p * STEPS.length)));
      }
    }
    if (phaseTrack && phaseTrack.distance) {
      const p = phaseTrack.progress();
      phaseTrack.list.style.setProperty('--x', (p * phaseTrack.distance).toFixed(1));
      ruler.style.setProperty('--weeks', p.toFixed(4));
      const week = Math.max(1, Math.ceil(p * 15));
      weekNow.textContent = String(week);
      const current = week <= 3 ? 0 : week <= 9 ? 1 : week <= 12 ? 2 : 3;
      phases.forEach((phase, i) => phase.classList.toggle('is-current', i === current));
    }
    if (engageTrack && engageTrack.distance) {
      const p = engageTrack.progress();
      engageTrack.list.style.setProperty('--x', (p * engageTrack.distance).toFixed(1));
      const n = pages.length;
      const current = Math.min(n - 1, Math.round(p * (n - 1)));
      pages.forEach((page, i) => page.classList.toggle('is-current', i === current));
      if (engageNow) engageNow.textContent = ROMAN[current];
      segs.forEach((seg, i) => seg.style.setProperty('--seg', clamp(p * (n - 1) + 1 - i).toFixed(3)));
    }
    if (filmStage) filmStage.style.setProperty('--f', progress(filmStage, vh, vh * 0.35).toFixed(4));
    if (seal) seal.style.setProperty('--turn', `${(y * 0.08).toFixed(1)}deg`);
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', () => { sizeTracks(); request(); });
  wide.addEventListener('change', () => { sizeTracks(); request(); });
  window.addEventListener('load', () => { sizeTracks(); request(); });
  sizeTracks();
  frame();

  // ---- Marquee: drifts steadily and speeds up with scrolling ----
  const marquee = $('.marquee__track');
  if (marquee && motion && 'IntersectionObserver' in window) {
    let x = 0, visible = false, prevY = window.scrollY, raf = 0;
    const loop = () => {
      const dy = Math.abs(window.scrollY - prevY);
      prevY = window.scrollY;
      x -= 0.6 + Math.min(dy, 60) * 0.25;
      const half = marquee.scrollWidth / 2;
      if (-x >= half) x += half;
      marquee.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }).observe(marquee);
  }

  // ---- Footer name rises in ----
  const giant = $('.site-footer__giant');
  if (giant && motion && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry], observer) => {
      if (entry.isIntersecting) { giant.classList.add('is-in'); observer.disconnect(); }
    }, { threshold: 0.3 }).observe(giant);
  }

  // ---- Magnetic buttons and film play disc (mouse only) ----
  if (motion) {
    // Hero depth: each layer moves by its own amount with the pointer.
    if (hero) {
      let raf = 0, px = 0, py = 0;
      hero.addEventListener('pointermove', (event) => {
        if (!finePointer.matches) return;
        px = (event.clientX / window.innerWidth) * 2 - 1;
        py = (event.clientY / window.innerHeight) * 2 - 1;
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; hero.style.setProperty('--px', px.toFixed(3)); hero.style.setProperty('--py', py.toFixed(3)); });
      });
      hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', '0'); hero.style.setProperty('--py', '0'); });
    }
    const magnet = (el, target, strength) => {
      el.addEventListener('pointermove', (event) => {
        if (!finePointer.matches) return;
        const rect = el.getBoundingClientRect();
        target.style.setProperty('--mx', ((event.clientX - rect.left - rect.width / 2) * strength).toFixed(1));
        target.style.setProperty('--my', ((event.clientY - rect.top - rect.height / 2) * strength).toFixed(1));
      });
      el.addEventListener('pointerleave', () => { target.style.setProperty('--mx', '0'); target.style.setProperty('--my', '0'); });
    };
    $$('[data-magnetic]').forEach((el) => magnet(el, el, 0.25));
    const film = $('.film');
    if (film) magnet(film, $('.film__play', film), 0.08);
  }

  // ---- Engagement and pathway links preselect the inquiry topic ----
  const interest = $('#interest');
  $$('[data-interest]').forEach((link) => {
    link.addEventListener('click', () => { if (interest) interest.value = link.dataset.interest; });
  });

  // ---- Film: Vimeo loads only after the visitor asks for it ----
  const videoDialog = $('#video-dialog');
  const videoFrame = $('#video-frame');
  const VIDEO_URL = 'https://player.vimeo.com/video/1021017823?h=33bc082e94&autoplay=1&dnt=1';
  if (videoDialog && typeof videoDialog.showModal === 'function') {
    let opener = null;
    $$('[data-video-open]').forEach((button) => {
      button.addEventListener('click', () => {
        opener = button;
        const player = document.createElement('iframe');
        player.src = VIDEO_URL;
        player.title = 'Freedom Fellows, official film from Benedictine College';
        player.allow = 'autoplay; fullscreen; picture-in-picture';
        player.allowFullscreen = true;
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        videoFrame.replaceChildren(player);
        videoDialog.showModal();
      });
    });
    $('[data-video-close]', videoDialog).addEventListener('click', () => videoDialog.close());
    videoDialog.addEventListener('click', (event) => { if (event.target === videoDialog) videoDialog.close(); });
    // Removing the player on close stops playback and sound.
    videoDialog.addEventListener('close', () => { videoFrame.replaceChildren(); if (opener) opener.focus(); });
  } else {
    $$('[data-video-open]').forEach((button) => button.addEventListener('click', () => {
      window.open('https://www.benedictine.edu/academics/programs-distinction/freedom', '_blank', 'noopener');
    }));
  }

  // ---- Inquiry: prepares text locally. It never sends or stores anything. ----
  const form = $('#inquiry-form');
  const fields = $('#inquiry-fields');
  const prepared = $('#prepared');
  if (form && fields && prepared) {
    fields.disabled = false;
    const output = $('#prepared-text');
    const copyStatus = $('#copy-status');
    const required = ['name', 'institution', 'message'].map((id) => $(`#${id}`));
    const setError = (input, invalid) => {
      $(`#${input.id}-error`).hidden = !invalid;
      if (invalid) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    };
    required.forEach((input) => input.addEventListener('input', () => {
      if (input.hasAttribute('aria-invalid') && input.value.trim()) setError(input, false);
    }));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const invalid = required.filter((input) => { const empty = !input.value.trim(); setError(input, empty); return empty; });
      if (invalid.length) { invalid[0].focus(); return; }
      const value = (id) => $(`#${id}`).value.trim();
      output.value = [
        'Dear Dr. Shephard,', '',
        `My name is ${value('name')}, and I am writing from ${value('institution')}.`,
        `I would like to discuss: ${value('interest')}.`, '',
        value('message'), '',
        'Thank you,', value('name'),
      ].join('\n');
      copyStatus.textContent = '';
      form.hidden = true;
      prepared.hidden = false;
      $('#prepared-title').focus();
    });
    $('#edit-message').addEventListener('click', () => { prepared.hidden = true; form.hidden = false; $('#message').focus(); });
    $('#copy-message').addEventListener('click', async () => {
      let copied = false;
      try { await navigator.clipboard.writeText(output.value); copied = true; }
      catch {
        output.focus(); output.select();
        try { copied = document.execCommand('copy'); } catch { copied = false; }
      }
      copyStatus.textContent = copied
        ? 'Copied. Now open the contact form and paste it there. It has not been sent yet.'
        : 'Copying was blocked. The message is selected: press Ctrl or Command and C, then open the contact form.';
    });
  }
})();
