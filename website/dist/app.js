// Progressive enhancement only. Without this file every section, all four
// phases, the download and the college contact link still work.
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

  // ---- 15-week pathway: tabs following the WAI-ARIA tabs pattern ----
  const semester = $('#semester');
  if (semester) {
    const tabs = $$('[role="tab"]', semester);
    const panels = tabs.map((tab) => $(`#${tab.getAttribute('aria-controls')}`));
    const weeks = $$('.weeks li', semester);
    const status = $('.semester__status', semester);
    const [previous, next] = $$('[data-phase-step]', semester);
    const spans = [[0, 3], [3, 6], [9, 3], [12, 3]];
    let current = 0;

    const select = (index, { focus = false, announce = true } = {}) => {
      current = Math.max(0, Math.min(tabs.length - 1, index));
      tabs.forEach((tab, i) => {
        const selected = i === current;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
        panels[i].classList.toggle('is-entering', selected && announce);
      });
      weeks.forEach((week) => week.classList.toggle('is-active', Number(week.dataset.weekPhase) === current));
      semester.dataset.phase = String(current);
      semester.style.setProperty('--start', String(spans[current][0]));
      semester.style.setProperty('--span', String(spans[current][1]));
      previous.disabled = current === 0;
      next.disabled = current === tabs.length - 1;
      if (announce) status.textContent = `Phase ${current + 1} of ${tabs.length}`;
      if (focus) tabs[current].focus();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (event) => {
        const moves = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(event.key in moves)) return;
        event.preventDefault();
        select((moves[event.key] + tabs.length) % tabs.length, { focus: true });
      });
    });
    weeks.forEach((week) => week.addEventListener('click', () => select(Number(week.dataset.weekPhase))));
    previous.addEventListener('click', () => select(current - 1));
    next.addEventListener('click', () => select(current + 1));
    select(0, { announce: false });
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
