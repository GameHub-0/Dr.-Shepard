// Progressive enhancement only. Without this file every section, all four
// phases, every photo caption, the download and the college contact link still work.
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // ---- Navigation disclosure (small screens) ----
  const menuButton = $('.menu-button');
  const nav = $('#site-nav');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    $('.menu-button__label', menuButton).textContent = open ? 'Close' : 'Menu';
  };
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
      }
    });
    window.matchMedia('(min-width: 68rem)').addEventListener('change', () => setMenu(false));
  }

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
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealItems.forEach((item) => reveal.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // ---- Scroll-linked effects: only with motion allowed ----
  const motionOK = !reducedMotion.matches;
  if (motionOK) root.classList.add('motion');
  const clamp = (n) => Math.max(0, Math.min(1, n));

  const shrink = $('#shrink');
  const cards = $$('#stack .card');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    if (shrink) {
      const rect = shrink.getBoundingClientRect();
      const travel = shrink.offsetHeight - (window.innerHeight - 64);
      shrink.style.setProperty('--p', clamp(-rect.top / Math.max(travel, 1)).toFixed(3));
    }
    // Each phase card recedes slightly as the next one slides over it.
    cards.forEach((card, i) => {
      const nextCard = cards[i + 1];
      if (!nextCard) return;
      const gap = nextCard.getBoundingClientRect().top - card.getBoundingClientRect().top;
      card.style.setProperty('--cover', clamp(1 - gap / card.offsetHeight).toFixed(3));
    });
  };
  if (motionOK) {
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    onScroll();
  }

  // ---- Engagement rows: a photo follows the pointer on hover ----
  const cursorPhoto = $('.cursor-photo');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (cursorPhoto && motionOK) {
    const img = $('img', cursorPhoto);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const follow = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      cursorPhoto.style.setProperty('--x', `${x}px`);
      cursorPhoto.style.setProperty('--y', `${y}px`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    $$('.engagement[data-photo]').forEach((row) => {
      row.addEventListener('pointerenter', (event) => {
        if (!finePointer.matches) return;
        img.src = row.dataset.photo;
        tx = x = event.clientX + 32; ty = y = event.clientY - 140;
        follow();
        cursorPhoto.classList.add('is-on');
      });
      row.addEventListener('pointermove', (event) => {
        tx = event.clientX + 32; ty = event.clientY - 140;
        if (!raf) raf = requestAnimationFrame(follow);
      });
      row.addEventListener('pointerleave', () => cursorPhoto.classList.remove('is-on'));
    });
  }

  // ---- Practice cycle draws itself once it is in view ----
  const cycle = $('#cycle');
  if (cycle) {
    if ('IntersectionObserver' in window && motionOK) {
      new IntersectionObserver((entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          cycle.classList.add('is-drawn');
          observer.disconnect();
        }
      }, { threshold: 0.4 }).observe(cycle);
    } else cycle.classList.add('is-drawn');
  }

  // ---- Photo strip: one panel open at a time ----
  const strip = $('#strip');
  if (strip) {
    const panels = $$('.strip__panel', strip);
    const open = (panel) => panels.forEach((p) => {
      const isOpen = p === panel;
      p.classList.toggle('is-open', isOpen);
      $('.strip__toggle', p).setAttribute('aria-expanded', String(isOpen));
    });
    panels.forEach((panel) => {
      const toggle = $('.strip__toggle', panel);
      toggle.addEventListener('click', () => open(panel));
      toggle.addEventListener('focus', () => open(panel));
      panel.addEventListener('pointerenter', () => { if (finePointer.matches) open(panel); });
    });
  }

  // ---- Engagement links preselect the inquiry topic ----
  const interest = $('#interest');
  $$('[data-interest]').forEach((link) => {
    link.addEventListener('click', () => {
      if (interest) interest.value = link.dataset.interest;
    });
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
        const frame = document.createElement('iframe');
        frame.src = VIDEO_URL;
        frame.title = 'Freedom Fellows, official film from Benedictine College';
        frame.allow = 'autoplay; fullscreen; picture-in-picture';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        videoFrame.replaceChildren(frame);
        videoDialog.showModal();
      });
    });
    $('[data-video-close]', videoDialog).addEventListener('click', () => videoDialog.close());
    videoDialog.addEventListener('click', (event) => { if (event.target === videoDialog) videoDialog.close(); });
    // Removing the player on close stops playback and sound.
    videoDialog.addEventListener('close', () => {
      videoFrame.replaceChildren();
      if (opener) opener.focus();
    });
  } else {
    $$('[data-video-open]').forEach((button) => {
      button.addEventListener('click', () => {
        window.open('https://www.benedictine.edu/academics/programs-distinction/freedom', '_blank', 'noopener');
      });
    });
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
      const invalid = required.filter((input) => {
        const empty = !input.value.trim();
        setError(input, empty);
        return empty;
      });
      if (invalid.length) { invalid[0].focus(); return; }
      const value = (id) => $(`#${id}`).value.trim();
      output.value = [
        'Dear Dr. Shephard,',
        '',
        `My name is ${value('name')}, and I am writing from ${value('institution')}.`,
        `I would like to discuss: ${value('interest')}.`,
        '',
        value('message'),
        '',
        'Thank you,',
        value('name'),
      ].join('\n');
      copyStatus.textContent = '';
      form.hidden = true;
      prepared.hidden = false;
      $('#prepared-title').focus();
    });

    $('#edit-message').addEventListener('click', () => {
      prepared.hidden = true;
      form.hidden = false;
      $('#message').focus();
    });

    $('#copy-message').addEventListener('click', async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(output.value);
        copied = true;
      } catch {
        output.focus();
        output.select();
        try { copied = document.execCommand('copy'); } catch { copied = false; }
      }
      copyStatus.textContent = copied
        ? 'Copied. Now open the contact form and paste it there. It has not been sent yet.'
        : 'Copying was blocked. The message is selected: press Ctrl or Command and C, then open the contact form.';
    });
  }
})();
