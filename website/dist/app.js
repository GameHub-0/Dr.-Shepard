'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const menu = $('.menu-toggle');
const nav = $('#nav');
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); });
$$('a', nav).forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });

document.documentElement.classList.add('has-menu');
nav.addEventListener('focusout', event => {
  if (event.relatedTarget && !event.relatedTarget.closest('.header')) closeMenu();
});

let dialogTrigger;
function openDialog(dialog, trigger) { dialogTrigger = trigger; dialog.showModal(); document.body.style.overflow = 'hidden'; }
$$('dialog').forEach(dialog => {
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; if (dialog.id === 'video-dialog') $('#video-container').replaceChildren(); dialogTrigger?.focus(); });
});
$$('[data-video-open]').forEach(button => button.addEventListener('click', () => {
  const iframe = document.createElement('iframe');
  iframe.src = 'https://player.vimeo.com/video/1021017823?h=33bc082e94&autoplay=1&dnt=1';
  iframe.title = 'The Freedom Fellows, official Benedictine College film';
  iframe.allow = 'autoplay; fullscreen; picture-in-picture';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  $('#video-container').replaceChildren(iframe);
  openDialog($('#video-dialog'), button);
}));

$$('[data-interest]').forEach(link => link.addEventListener('click', () => { $('#interest').value = link.dataset.interest; }));
$('#inquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  $('#inquiry-output').value = `Hello Dr. Shephard,\n\nMy name is ${String(data.get('name')).trim()} and I am reaching out from ${String(data.get('institution')).trim()}.\n\nI would like to discuss: ${data.get('interest')}.\n\n${String(data.get('message')).trim()}\n\nCould we schedule a time to talk?\n\nThank you,\n${String(data.get('name')).trim()}`;
  $('#copy-status').textContent = '';
  openDialog($('#inquiry-dialog'), $('button[type="submit"]', form));
});
$('#inquiry-fields').disabled = false;
$('#copy-inquiry').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#inquiry-output').value); $('#copy-status').textContent = 'Copied. Open Tyler’s contact form and paste your inquiry.'; }
  catch { $('#inquiry-output').focus(); $('#inquiry-output').select(); $('#copy-status').textContent = 'Please copy the selected text, then paste it into Tyler’s contact form.'; }
});
const info = {
  privacy: {title:'Your privacy.', content:'<p>The inquiry tool prepares text locally in your browser. This website does not send, save, or retain the information you enter. No analytics or marketing cookies are added by this site.</p><p>The video player loads only after you choose to watch. Vimeo and the hosting provider may process technical information under their own policies. Contacting Tyler takes you to Benedictine College’s Formstack form, where that service’s privacy terms apply.</p><p>Clear the form or close the tab to discard your draft.</p>'},
  credits: {title:'Sources & media credits.', content:'<p>Professional biography and academic roles are based on Benedictine College’s official publications. The consulting formats are proposed areas for discussion, not confirmed commercial offerings or promises of results.</p><div class="info-links"><a href="https://www.benedictine.edu/person/tyler-shephard" target="_blank" rel="noopener noreferrer">Official biography and portrait · Benedictine College</a><a href="https://www.benedictine.edu/academics/centers/human-flourishing" target="_blank" rel="noopener noreferrer">Center for Human Flourishing</a><a href="https://media.benedictine.edu/benedictine-college-announces-new-center-for-human-flourishing" target="_blank" rel="noopener noreferrer">Center announcement · October 27, 2026</a><a href="https://www.benedictine.edu/academics/programs-distinction/freedom" target="_blank" rel="noopener noreferrer">Freedom Fellows · program photograph and official video</a><a href="https://www.linkedin.com/feed/update/urn:li:activity:7083505115667562497/" target="_blank" rel="noopener noreferrer">Tyler speaking at Saint Louis University’s Upward Bound program · LinkedIn photograph</a></div><p>The Meet Tyler classroom photograph was supplied by the site owner. The 15-week pathway is adapted from the supplied Center for Human Flourishing: Character Beyond Competition presentation. College media remains attributed to its source; this site does not imply an institutional endorsement.</p>'}
};
$$('[data-info]').forEach(button => button.addEventListener('click', () => { const entry = info[button.dataset.info]; $('#info-title').textContent = entry.title; $('#info-content').innerHTML = entry.content; openDialog($('#info-dialog'), button); }));
$('#year').textContent = new Date().getFullYear();

// Keep the navigation and formation guide in step with normal document scrolling.
const sections = [...document.querySelectorAll('main > section[id]')];
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const stageLinks = [...document.querySelectorAll('[data-timeline-link]')];
const stages = [...document.querySelectorAll('.timeline-stage')];
// Pinned chapters retain real article anchors. The fixed guide shows the
// active range and the weeks that have already passed in this 15-week example.
const weeks = Array.from({length:15}, () => {
  const bar = document.createElement('span');
  $('[data-moment="pinned-chapters"] .week-strip').append(bar);
  return bar;
});
const weekEnds = [3,9,12,15];
function showPhase(active) {
  const index = stages.indexOf(active);
  if (index < 0 || active.classList.contains('is-current')) return;
  markCurrent(stageLinks, active.id);
  stages.forEach(stage => stage.classList.toggle('is-current',stage===active));
  const start = weekEnds[index-1] || 0;
  weeks.forEach((bar,i) => {
    bar.classList.toggle('passed', i < start);
    bar.classList.toggle('current', i >= start && i < weekEnds[index]);
  });
}
function markCurrent(links, id) {
  for (const link of links) {
    const current = link.hash === '#' + id;
    if (current === link.hasAttribute('aria-current')) continue;
    if (current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let scrollPending = false;
function updateReadingPosition() {
  scrollPending = false;
  const boundary = Math.min(innerHeight * .42, 300);
  const current = sections.filter(section => section.getBoundingClientRect().top <= boundary).at(-1);
  markCurrent(navLinks, current?.id);
  const phaseBoundary = Math.max(195,innerHeight*.5);
  const active = stages.filter(stage => stage.getBoundingClientRect().top <= phaseBoundary).at(-1) || stages[0];
  showPhase(active);
  document.querySelector('.header').classList.toggle('is-scrolled', scrollY > 20);
}
function requestReadingUpdate() { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateReadingPosition); } }
addEventListener('scroll', requestReadingUpdate, {passive:true});
addEventListener('resize', requestReadingUpdate);
document.addEventListener('toggle', requestReadingUpdate, true);
stageLinks.forEach(link => link.addEventListener('click', () => {
  const target = document.querySelector(link.hash);
  target?.focus({preventScroll:true});
}));
updateReadingPosition();

// Keep the expanded photograph until another one is selected.
const panels = $$('[data-panel]');
for (const panel of panels) {
  panel.addEventListener('click', () => {
    for (const item of panels) item.setAttribute('aria-pressed',String(item === panel));
  });
}

const audience = $('.audience');
const choices = $$('[data-service]',audience);
const audienceTitle = $('.audience-copy h2',audience);
const audienceLink = $('.audience-copy a',audience);
const audiencePicture = $('.audience-photo img',audience);
const messages = {
  'student-formation':[audienceTitle.textContent, audienceLink.textContent, 'mentoring'],
  advising:['Help first-year students find their people.', 'Explore campus advising', 'teaching'],
  development:['Turn hard moments into teachable ones.', 'Explore workshops', 'speaking']
};
let previousPicture;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
for (const choice of choices) {
  choice.addEventListener('click', () => {
    if (choice.getAttribute('aria-pressed') === 'true') return;
    const id = choice.dataset.service;
    const [title,label,photo] = messages[id];
    const source = $('[data-panel="' + photo + '"] img');
    choices.forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
    audienceTitle.textContent = title;
    audienceLink.textContent = label;
    audienceLink.hash = id;
    previousPicture?.remove();
    const last = audiencePicture.cloneNode();
    last.alt = '';
    previousPicture = last;
    audiencePicture.src = source.src;
    audiencePicture.alt = source.alt;
    if (reduce.matches || !audiencePicture.animate) return;
    const ease = 'cubic-bezier(.2,.85,.25,1)';
    audienceTitle.animate([{transform:'translateY(14px)',opacity:.2},{transform:'none',opacity:1}],{duration:380,easing:ease});
    audiencePicture.before(last);
    const reveal = audiencePicture.animate([
      {clipPath:'inset(100% 0 0)',transform:'scale(1.07)'},
      {clipPath:'inset(0)',transform:'none'}
    ],{duration:680,easing:ease});
    reveal.finished.then(()=>last.remove(),()=>last.remove());
  });
}
$('.audience-choices').hidden = false;
audienceLink.addEventListener('click', () => {
  const service = $(audienceLink.hash);
  service.open = true;
  requestAnimationFrame(() => $('summary', service).focus({preventScroll:true}));
});
